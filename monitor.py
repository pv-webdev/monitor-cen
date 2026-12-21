"""Price monitor: scrapes product prices, keeps the history in SQLite and exports an Excel report.

    python monitor.py scrape --categories travel_2 mystery_3
    python monitor.py report --out raport.xlsx --lang pl
    python monitor.py demo --out raport-przyklad.xlsx      # scrape + 30 days of sample history + report

The demo target is books.toscrape.com, a sandbox shop built for scraping practice.
"""
from __future__ import annotations

import argparse
import datetime as dt
import random
import re
import sqlite3
import sys
import time
import zlib
from pathlib import Path
from urllib import robotparser
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from openpyxl import Workbook
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.chart import LineChart, Reference
from openpyxl.chart.axis import DateAxis
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

BASE = "https://books.toscrape.com/"
USER_AGENT = "price-monitor-demo/1.0 (portfolio project)"
DEFAULT_CATEGORIES = ["travel_2", "mystery_3", "historical-fiction_4", "classics_6", "poetry_23"]
RATING = {"One": 1, "Two": 2, "Three": 3, "Four": 4, "Five": 5}
CURRENCY = {"£": "GBP", "$": "USD", "€": "EUR", "zł": "PLN", "pln": "PLN", "gbp": "GBP", "usd": "USD", "eur": "EUR"}
SYMBOL = {"GBP": "£", "USD": "$", "EUR": "€", "PLN": "zł"}

# ---------------------------------------------------------------- parsing

def parse_number(raw: str) -> float | None:
    """'1 299,00' / '1.299,00' / '1,299.00' / '49.90' -> float. Same rules as the CSV → Excel tool."""
    s = re.sub(r"[\s  ]", "", str(raw))
    s = re.sub(r"[^\d,.\-]", "", s)
    if not re.search(r"\d", s):
        return None
    lc, ld = s.rfind(","), s.rfind(".")
    if lc > -1 and ld > -1:
        s = s.replace(".", "").replace(",", ".") if lc > ld else s.replace(",", "")
    elif lc > -1:
        s = s.replace(",", "") if re.fullmatch(r"-?\d{1,3}(,\d{3}){2,}", s) else s.replace(",", ".")
    elif ld > -1 and re.fullmatch(r"-?\d{1,3}(\.\d{3}){2,}", s):
        s = s.replace(".", "")
    try:
        return float(s)
    except ValueError:
        return None


def parse_price(text: str) -> tuple[float | None, str]:
    t = text.strip()
    cur = next((code for sym, code in CURRENCY.items() if sym in t.lower() or sym in t), "")
    return parse_number(t), cur


def same_site(url: str, page_url: str) -> bool:
    """Scraped pages are untrusted: only follow/keep http(s) links on the page's own host."""
    u, p = urlparse(url), urlparse(page_url)
    return u.scheme in ("http", "https") and u.netloc == p.netloc


def parse_category(html: str, page_url: str) -> tuple[list[dict], str | None, str]:
    soup = BeautifulSoup(html, "html.parser")
    header = soup.select_one(".page-header h1")
    category = ILLEGAL_CHARACTERS_RE.sub("", header.get_text(strip=True)) if header else ""
    products = []
    for pod in soup.select("article.product_pod"):
        link = pod.select_one("h3 a")
        if not link:
            continue
        url = urljoin(page_url, link["href"])
        if not same_site(url, page_url):
            continue
        price, currency = parse_price(pod.select_one(".price_color").get_text() if pod.select_one(".price_color") else "")
        if price is None:
            continue
        stock_el = pod.select_one(".availability")
        stars = pod.select_one(".star-rating")
        rating = next((RATING[c] for c in (stars["class"] if stars else []) if c in RATING), None)
        products.append({
            "sku": urlparse(url).path.rstrip("/").split("/")[-2],
            # control characters from a broken page would make openpyxl refuse the whole report
            "title": ILLEGAL_CHARACTERS_RE.sub("", link.get("title") or link.get_text(strip=True)),
            "category": category,
            "price": price,
            "currency": currency,
            "in_stock": bool(stock_el and "in stock" in stock_el.get_text(" ", strip=True).lower()),
            "rating": rating,
            "url": url,
        })
    nxt = soup.select_one("li.next a")
    nxt_url = urljoin(page_url, nxt["href"]) if nxt else None
    return products, (nxt_url if nxt_url and same_site(nxt_url, page_url) else None), category

# ---------------------------------------------------------------- fetching

class Fetcher:
    """Polite HTTP: honours robots.txt, waits between requests, retries with backoff."""

    def __init__(self, delay: float = 1.0, session: requests.Session | None = None):
        self.session = session or requests.Session()
        self.session.headers["User-Agent"] = USER_AGENT
        self.delay, self._last, self._robots = delay, 0.0, {}

    def allowed(self, url: str) -> bool:
        root = "{0.scheme}://{0.netloc}".format(urlparse(url))
        if root not in self._robots:
            rp = robotparser.RobotFileParser()
            try:
                r = self.session.get(root + "/robots.txt", timeout=10)
                if r.status_code >= 500:  # RFC 9309: rules that can't be read mean "keep out"; a missing file means "no rules"
                    rp.disallow_all = True
                else:
                    rp.parse(r.text.splitlines() if r.status_code == 200 else [])
            except requests.RequestException:
                rp.disallow_all = True
            self._robots[root] = rp
        return self._robots[root].can_fetch(USER_AGENT, url)

    def get(self, url: str, tries: int = 3) -> str:
        if not self.allowed(url):
            raise PermissionError(f"robots.txt disallows {url}")
        for attempt in range(tries):
            wait = self.delay - (time.monotonic() - self._last)
            if wait > 0:
                time.sleep(wait)
            self._last = time.monotonic()
            try:
                r = self.session.get(url, timeout=15)
                if r.status_code in (429, 500, 502, 503, 504):
                    raise requests.HTTPError(f"HTTP {r.status_code}")
                r.raise_for_status()
                if not same_site(r.url, url):  # prices of another shop must not end up under this one
                    raise PermissionError(f"{url} redirected to another site: {r.url}")
                if "charset" not in r.headers.get("content-type", "").lower():
                    r.encoding = "utf-8"  # without a charset header requests assumes Latin-1 and breaks "£"
                return r.text
            except requests.RequestException:
                if attempt == tries - 1:
                    raise
                time.sleep(2 ** attempt)
        raise RuntimeError("unreachable")


def scrape(categories: list[str], fetcher: Fetcher, limit: int | None = None, log=print) -> list[dict]:
    found: dict[str, dict] = {}
    for slug in categories:
        url: str | None = urljoin(BASE, f"catalogue/category/books/{slug}/index.html")
        while url and (limit is None or len(found) < limit):
            products, url, category = parse_category(fetcher.get(url), url)
            for p in products:
                found.setdefault(p["sku"], p)
            log(f"  {category or slug}: {len(products)} products")
    items = list(found.values())
    return items[:limit] if limit else items

# ---------------------------------------------------------------- storage

SCHEMA = """CREATE TABLE IF NOT EXISTS prices(
  day TEXT NOT NULL, sku TEXT NOT NULL, title TEXT, category TEXT, price REAL, currency TEXT,
  in_stock INTEGER, rating INTEGER, url TEXT, source TEXT NOT NULL DEFAULT 'scrape',
  PRIMARY KEY (day, sku))"""


def connect(path: str | Path) -> sqlite3.Connection:
    db = sqlite3.connect(path)
    db.execute(SCHEMA)
    return db


def save_snapshot(db: sqlite3.Connection, day: str, products: list[dict], source: str = "scrape") -> None:
    db.executemany(
        "INSERT OR REPLACE INTO prices VALUES (?,?,?,?,?,?,?,?,?,?)",
        [(day, p["sku"], p["title"], p["category"], p["price"], p["currency"], int(p["in_stock"]), p["rating"], p["url"], source) for p in products],
    )
    db.commit()


def seed_demo_history(db: sqlite3.Connection, today: str, days: int = 30) -> int:
    """Sample history before the first real scan, walked backwards from today's real prices.
    Rows are stored with source='demo' and the report says so."""
    rows = db.execute("SELECT sku,title,category,price,currency,in_stock,rating,url FROM prices WHERE day=?", (today,)).fetchall()
    t0, out = dt.date.fromisoformat(today), []
    for sku, title, cat, price, cur, stock, rating, url in rows:
        rnd = random.Random(zlib.crc32(sku.encode()))
        base, promo, factor = price, 0, 1.0
        for back in range(1, days):
            if back == 1 and rnd.random() < 0.3:
                base = round(price * rnd.uniform(0.85, 1.18), 2)  # so some products changed since yesterday
            if promo:
                promo -= 1
            elif rnd.random() < 0.06:
                promo, factor = rnd.randint(2, 6), rnd.uniform(0.75, 0.9)  # a short sale somewhere in the past
            elif rnd.random() < 0.05:
                base = round(base * rnd.uniform(0.92, 1.08), 2)
            shown = round(base * factor, 2) if promo else base
            day = (t0 - dt.timedelta(days=back)).isoformat()
            out.append((day, sku, title, cat, shown, cur, stock if rnd.random() > 0.03 else 0, rating, url, "demo"))
    db.executemany("INSERT OR IGNORE INTO prices VALUES (?,?,?,?,?,?,?,?,?,?)", out)
    db.commit()
    return len(out)

# ---------------------------------------------------------------- report

T = {
    "pl": {"title": "Monitoring cen", "last": "Ostatni skan: {d}", "prev": "Porównanie z: {d}", "demo": "Historia sprzed {d} to dane przykładowe (tryb demo).",
           "kpi": "Podsumowanie", "tracked": "Śledzone produkty", "cheaper": "Taniej niż poprzednio", "dearer": "Drożej niż poprzednio",
           "low": "Najniższa cena od {n} dni", "oos": "Niedostępne", "drops": "Największe obniżki", "rises": "Największe podwyżki",
           "s_today": "Ceny dziś", "s_hist": "Historia", "s_chart": "Wykres", "s_sum": "Podsumowanie",
           "product": "Produkt", "category": "Kategoria", "now": "Cena dziś", "before": "Cena poprzednio", "change": "Zmiana", "change_pct": "Zmiana %",
           "min": "Min {n} dni", "max": "Max {n} dni", "lowflag": "Najniższa od {n} dni", "stock": "Dostępność", "rating": "Ocena", "link": "Link",
           "date": "Data", "price": "Cena", "source": "Źródło", "yes": "tak", "in": "dostępny", "out": "brak", "scan": "skan", "demo_src": "demo",
           "chart": "Ceny produktów z największymi zmianami", "open": "otwórz"},
    # en sheet name is "Price history": Excel reserves "History"
    "en": {"title": "Price monitoring", "last": "Last scan: {d}", "prev": "Compared with: {d}", "demo": "History before {d} is sample data (demo mode).",
           "kpi": "Summary", "tracked": "Products tracked", "cheaper": "Cheaper than before", "dearer": "More expensive than before",
           "low": "Lowest price in {n} days", "oos": "Out of stock", "drops": "Biggest price drops", "rises": "Biggest price rises",
           "s_today": "Prices today", "s_hist": "Price history", "s_chart": "Chart", "s_sum": "Summary",
           "product": "Product", "category": "Category", "now": "Price today", "before": "Previous price", "change": "Change", "change_pct": "Change %",
           "min": "Min {n} days", "max": "Max {n} days", "lowflag": "Lowest in {n} days", "stock": "Availability", "rating": "Rating", "link": "Link",
           "date": "Date", "price": "Price", "source": "Source", "yes": "yes", "in": "in stock", "out": "out of stock", "scan": "scan", "demo_src": "demo",
           "chart": "Prices of the biggest movers", "open": "open"},
    "uk": {"title": "Моніторинг цін", "last": "Останнє сканування: {d}", "prev": "Порівняння з: {d}", "demo": "Історія до {d} є прикладом даних (демо-режим).",
           "kpi": "Підсумок", "tracked": "Товарів відстежується", "cheaper": "Дешевше, ніж раніше", "dearer": "Дорожче, ніж раніше",
           "low": "Найнижча ціна за {n} днів", "oos": "Немає в наявності", "drops": "Найбільші знижки", "rises": "Найбільші подорожчання",
           "s_today": "Ціни сьогодні", "s_hist": "Історія", "s_chart": "Графік", "s_sum": "Підсумок",
           "product": "Товар", "category": "Категорія", "now": "Ціна сьогодні", "before": "Попередня ціна", "change": "Зміна", "change_pct": "Зміна %",
           "min": "Мін. {n} днів", "max": "Макс. {n} днів", "lowflag": "Найнижча за {n} днів", "stock": "Наявність", "rating": "Оцінка", "link": "Посилання",
           "date": "Дата", "price": "Ціна", "source": "Джерело", "yes": "так", "in": "є", "out": "немає", "scan": "сканування", "demo_src": "демо",
           "chart": "Ціни товарів із найбільшими змінами", "open": "відкрити"},
    "ru": {"title": "Мониторинг цен", "last": "Последнее сканирование: {d}", "prev": "Сравнение с: {d}", "demo": "История до {d} является примером данных (демо-режим).",
           "kpi": "Итоги", "tracked": "Товаров отслеживается", "cheaper": "Дешевле, чем раньше", "dearer": "Дороже, чем раньше",
           "low": "Самая низкая цена за {n} дней", "oos": "Нет в наличии", "drops": "Самые большие скидки", "rises": "Самые большие подорожания",
           "s_today": "Цены сегодня", "s_hist": "История", "s_chart": "График", "s_sum": "Итоги",
           "product": "Товар", "category": "Категория", "now": "Цена сегодня", "before": "Предыдущая цена", "change": "Изменение", "change_pct": "Изменение %",
           "min": "Мин. {n} дней", "max": "Макс. {n} дней", "lowflag": "Минимум за {n} дней", "stock": "Наличие", "rating": "Оценка", "link": "Ссылка",
           "date": "Дата", "price": "Цена", "source": "Источник", "yes": "да", "in": "есть", "out": "нет", "scan": "сканирование", "demo_src": "демо",
           "chart": "Цены товаров с наибольшими изменениями", "open": "открыть"},
}

ACCENT, ACCENT_SOFT, INK, MUTED, LINE, BAD, LOW = "1D4ED8", "DBE6FD", "111418", "5A6170", "E1E4EA", "B42318", "FFF4D6"
HEAD_FILL = PatternFill("solid", fgColor=ACCENT)
HEAD_FONT = Font(bold=True, color="FFFFFF")
THIN = Border(bottom=Side(style="thin", color=LINE))


def analyse(db: sqlite3.Connection, window: int = 30) -> dict:
    days = [d for (d,) in db.execute("SELECT DISTINCT day FROM prices ORDER BY day")]
    if not days:
        raise SystemExit("No data yet. Run: python monitor.py scrape")
    last = days[-1]
    since = (dt.date.fromisoformat(last) - dt.timedelta(days=window - 1)).isoformat()
    in_window = [d for d in days if d >= since]
    prev = in_window[-2] if len(in_window) > 1 else None
    hist: dict[str, list[tuple[str, float]]] = {}
    for sku, day, price in db.execute("SELECT sku, day, price FROM prices WHERE day >= ? ORDER BY day", (since,)):
        hist.setdefault(sku, []).append((day, price))
    rows = []
    for sku, title, cat, price, cur, stock, rating, url in db.execute(
            "SELECT sku,title,category,price,currency,in_stock,rating,url FROM prices WHERE day=? ORDER BY category,title", (last,)):
        h = dict(hist.get(sku, []))
        before = h.get(prev) if prev else None
        prices = list(h.values())
        rows.append({
            "sku": sku, "title": title, "category": cat, "price": price, "currency": cur, "in_stock": bool(stock), "rating": rating, "url": url,
            "before": before,
            "change": round(price - before, 2) if before is not None else None,
            "change_pct": (price / before - 1) if before else None,
            "min": min(prices), "max": max(prices),
            "at_low": len(prices) > 1 and price <= min(prices) and price < max(prices),
            "swing": (max(prices) - min(prices)) / max(prices) if prices else 0,
        })
    first_real = db.execute("SELECT MIN(day) FROM prices WHERE source='scrape'").fetchone()[0]
    has_demo = db.execute("SELECT 1 FROM prices WHERE source='demo' LIMIT 1").fetchone() is not None
    history = db.execute(
        "SELECT day,title,category,price,currency,in_stock,source FROM prices WHERE day >= ? ORDER BY day,category,title", (since,)).fetchall()
    return {"last": last, "prev": prev, "days": in_window, "rows": rows, "hist": hist, "history": history,
            "window": window, "first_real": first_real, "has_demo": has_demo}


def money_fmt(currency: str) -> str:
    sym = SYMBOL.get(currency, currency)
    return f'#,##0.00 "{sym}"' if currency == "PLN" else f'"{sym}"#,##0.00'


def build_report(data: dict, out: str | Path, lang: str = "pl") -> Path:
    t = T[lang]
    n = data["window"]
    wb = Workbook()
    ws, wt, wh, wc = wb.active, wb.create_sheet(t["s_today"]), wb.create_sheet(t["s_hist"]), wb.create_sheet(t["s_chart"])
    ws.title = t["s_sum"]
    ws.sheet_view.showGridLines = False
    rows = data["rows"]

    def head(sheet, labels, row=1):
        for i, label in enumerate(labels, 1):
            c = sheet.cell(row=row, column=i, value=label)
            c.fill, c.font, c.alignment = HEAD_FILL, HEAD_FONT, Alignment(vertical="center")
        sheet.row_dimensions[row].height = 22

    # prices today
    head(wt, [t["product"], t["category"], t["now"], t["before"], t["change"], t["change_pct"], t["min"].format(n=n), t["max"].format(n=n),
              t["lowflag"].format(n=n), t["stock"], t["rating"]])
    for r, p in enumerate(rows, 2):
        fmt = money_fmt(p["currency"])
        vals = [p["title"], p["category"], p["price"], p["before"], p["change"], p["change_pct"], p["min"], p["max"],
                t["yes"] if p["at_low"] else "", t["in"] if p["in_stock"] else t["out"], p["rating"]]
        for col, v in enumerate(vals, 1):
            wt.cell(row=r, column=col, value=v)
        for col in (3, 4, 5, 7, 8):
            wt.cell(row=r, column=col).number_format = fmt
        wt.cell(row=r, column=6).number_format = "+0.0%;-0.0%;0.0%"
        link = wt.cell(row=r, column=1)
        link.hyperlink, link.font = p["url"], Font(color=ACCENT, underline="single")
    last_row = max(2, len(rows) + 1)
    widths = [46, 20, 13, 15, 11, 11, 13, 13, 18, 14, 9]
    for i, w in enumerate(widths, 1):
        wt.column_dimensions[chr(64 + i)].width = w
    wt.freeze_panes, wt.auto_filter.ref = "B2", f"A1:K{last_row}"
    wt.conditional_formatting.add(f"F2:F{last_row}", CellIsRule(operator="lessThan", formula=["0"], font=Font(color="0F7A55", bold=True)))
    wt.conditional_formatting.add(f"F2:F{last_row}", CellIsRule(operator="greaterThan", formula=["0"], font=Font(color=BAD, bold=True)))
    wt.conditional_formatting.add(f"A2:K{last_row}", FormulaRule(formula=[f'$I2="{t["yes"]}"'], fill=PatternFill("solid", bgColor=LOW)))
    wt.conditional_formatting.add(f"J2:J{last_row}", CellIsRule(operator="equal", formula=[f'"{t["out"]}"'], font=Font(color=BAD)))

    # history (long format, easy to pivot)
    head(wh, [t["date"], t["product"], t["category"], t["price"], t["stock"], t["source"]])
    for r, (day, title, cat, price, cur, stock, src) in enumerate(data["history"], 2):
        wh.append([dt.date.fromisoformat(day), title, cat, price, t["in"] if stock else t["out"], t["demo_src"] if src == "demo" else t["scan"]])
        wh.cell(row=r, column=1).number_format = "yyyy-mm-dd"
        wh.cell(row=r, column=4).number_format = money_fmt(cur)
    for col, w in zip("ABCDEF", (12, 46, 20, 12, 14, 12)):
        wh.column_dimensions[col].width = w
    wh.freeze_panes, wh.auto_filter.ref = "A2", f"A1:F{max(2, len(data['history']) + 1)}"

    # chart: 5 products with the biggest swing in the window
    movers = sorted(rows, key=lambda p: p["swing"], reverse=True)[:5]
    wc.cell(row=1, column=1, value=t["date"])
    for j, p in enumerate(movers, 2):
        wc.cell(row=1, column=j, value=p["title"][:40])
    for i, day in enumerate(data["days"], 2):
        wc.cell(row=i, column=1, value=dt.date.fromisoformat(day)).number_format = "yyyy-mm-dd"
        for j, p in enumerate(movers, 2):
            h = dict(data["hist"].get(p["sku"], []))
            if day in h:
                wc.cell(row=i, column=j, value=h[day]).number_format = money_fmt(p["currency"])
    head(wc, [wc.cell(row=1, column=c).value for c in range(1, len(movers) + 2)])
    wc.column_dimensions["A"].width = 12
    for j in range(2, len(movers) + 2):
        wc.column_dimensions[chr(64 + j)].width = 18
    if movers and len(data["days"]) > 1:
        chart = LineChart()
        chart.title, chart.height, chart.width = t["chart"], 9, 22
        chart.y_axis.title, chart.y_axis.numFmt = t["price"], money_fmt(movers[0]["currency"])
        chart.y_axis.majorGridlines = None
        chart.y_axis.crossAx = 500
        chart.x_axis = DateAxis(crossAx=100)
        chart.x_axis.delete = chart.y_axis.delete = False  # openpyxl 3.1 otherwise hides axis labels in current Excel
        chart.x_axis.number_format, chart.x_axis.majorTimeUnit = "dd.mm", "days"
        chart.add_data(Reference(wc, min_col=2, max_col=len(movers) + 1, min_row=1, max_row=len(data["days"]) + 1), titles_from_data=True)
        chart.set_categories(Reference(wc, min_col=1, min_row=2, max_row=len(data["days"]) + 1))
        wc.add_chart(chart, f"{chr(66 + len(movers))}2")

    # summary
    ws.column_dimensions["A"].width, ws.column_dimensions["B"].width, ws.column_dimensions["C"].width = 46, 14, 12
    ws["A1"], ws["A1"].font = t["title"], Font(bold=True, size=20, color=INK)
    ws.row_dimensions[1].height = 30
    ws["A2"] = t["last"].format(d=data["last"])
    ws["A3"] = t["prev"].format(d=data["prev"] or "-")
    line = 4
    if data["has_demo"]:
        ws.cell(row=4, column=1, value=t["demo"].format(d=data["first_real"])).font = Font(italic=True, color=BAD)
        line = 5
    for c in (ws["A2"], ws["A3"]):
        c.font = Font(color=MUTED)
    ws.cell(row=line + 1, column=1, value=t["kpi"]).font = Font(bold=True, size=13, color=ACCENT)
    kpis = [(t["tracked"], len(rows)), (t["cheaper"], sum(1 for p in rows if (p["change"] or 0) < 0)),
            (t["dearer"], sum(1 for p in rows if (p["change"] or 0) > 0)), (t["low"].format(n=n), sum(p["at_low"] for p in rows)),
            (t["oos"], sum(not p["in_stock"] for p in rows))]
    r = line + 2
    for label, value in kpis:
        ws.cell(row=r, column=1, value=label).border = THIN
        c = ws.cell(row=r, column=2, value=value)
        c.font, c.border, c.alignment = Font(bold=True, size=12), THIN, Alignment(horizontal="right")
        r += 1

    def movers_table(start, label, items):
        ws.cell(row=start, column=1, value=label).font = Font(bold=True, size=13, color=ACCENT)
        for i, h in enumerate([t["product"], t["now"], t["change_pct"]], 1):
            c = ws.cell(row=start + 1, column=i, value=h)
            c.fill, c.font = HEAD_FILL, HEAD_FONT
        for k, p in enumerate(items, start + 2):
            a = ws.cell(row=k, column=1, value=p["title"])
            a.hyperlink, a.font = p["url"], Font(color=ACCENT, underline="single")
            ws.cell(row=k, column=2, value=p["price"]).number_format = money_fmt(p["currency"])
            c = ws.cell(row=k, column=3, value=p["change_pct"])
            c.number_format, c.font = "+0.0%;-0.0%;0.0%", Font(bold=True, color="0F7A55" if p["change_pct"] < 0 else BAD)
        return start + 2 + len(items) + 1

    changed = [p for p in rows if p["change_pct"]]
    r = movers_table(r + 1, t["drops"], sorted([p for p in changed if p["change_pct"] < 0], key=lambda p: p["change_pct"])[:10])
    movers_table(r, t["rises"], sorted([p for p in changed if p["change_pct"] > 0], key=lambda p: -p["change_pct"])[:10])

    # The report writes no formulas itself; openpyxl turns any string starting with "=" into one,
    # so a scraped title like =HYPERLINK(...) must stay text.
    for sheet in wb:
        for row in sheet.iter_rows():
            for c in row:
                if c.data_type == "f":
                    c.data_type = "s"
    out = Path(out)
    wb.save(out)
    return out

# ---------------------------------------------------------------- CLI

def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Price monitor: scrape prices, keep history, export Excel.")
    ap.add_argument("--db", default="prices.db", help="SQLite file with the price history")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("scrape", help="scrape today's prices")
    s.add_argument("--categories", nargs="+", default=DEFAULT_CATEGORIES)
    s.add_argument("--limit", type=int)
    s.add_argument("--delay", type=float, default=1.0, help="seconds between requests")
    r = sub.add_parser("report", help="export the Excel report")
    r.add_argument("--out", default="raport-cen.xlsx")
    r.add_argument("--lang", choices=list(T), default="pl")
    r.add_argument("--window", type=int, default=30, help="days of history to compare")
    d = sub.add_parser("demo", help="scrape + 30 days of sample history + report")
    d.add_argument("--out", default="raport-przyklad.xlsx")
    d.add_argument("--lang", choices=list(T), default="pl")
    d.add_argument("--delay", type=float, default=1.0)
    args = ap.parse_args(argv)

    db = connect(args.db)
    today = dt.date.today().isoformat()
    if args.cmd in ("scrape", "demo"):
        print(f"Scraping {BASE} ...")
        items = scrape(args.categories if args.cmd == "scrape" else DEFAULT_CATEGORIES, Fetcher(args.delay), getattr(args, "limit", None))
        save_snapshot(db, today, items)
        print(f"Saved {len(items)} prices for {today} to {args.db}")
    if args.cmd == "demo":
        print(f"Added {seed_demo_history(db, today)} sample history rows (marked as demo)")
    if args.cmd in ("report", "demo"):
        path = build_report(analyse(db, getattr(args, "window", 30)), args.out, args.lang)
        print(f"Report: {path.resolve()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
