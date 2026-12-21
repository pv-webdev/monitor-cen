"""Offline tests: saved pages from the sandbox shop, a fake HTTP session, a temporary database."""
from pathlib import Path

import openpyxl
import pytest
import requests

import monitor as m

FIX = Path(__file__).parent / "fixtures"
PAGE1 = "https://books.toscrape.com/catalogue/category/books/mystery_3/index.html"


@pytest.mark.parametrize("raw,want", [
    ("£45.17", 45.17), ("1 299,00 zł", 1299.0), ("1.299,00", 1299.0), ("1,299.00", 1299.0),
    ("49,9", 49.9), ("PLN 12", 12.0), ("brak", None),
])
def test_parse_number(raw, want):
    assert m.parse_number(raw) == want


def test_parse_price_currency():
    assert m.parse_price("£45.17") == (45.17, "GBP")
    assert m.parse_price("49,90 zł") == (49.9, "PLN")


def test_parse_category_page_and_pagination():
    items, nxt, cat = m.parse_category((FIX / "mystery_page1.html").read_text(encoding="utf-8"), PAGE1)
    assert cat == "Mystery"
    assert len(items) == 20
    assert nxt.endswith("/mystery_3/page-2.html")
    first = items[0]
    assert first["currency"] == "GBP" and first["price"] > 0
    assert first["url"].startswith("https://books.toscrape.com/catalogue/") and first["sku"]
    assert first["rating"] in range(1, 6) and isinstance(first["in_stock"], bool)
    items2, nxt2, _ = m.parse_category((FIX / "mystery_page2.html").read_text(encoding="utf-8"), nxt)
    assert nxt2 is None and len(items2) == 12
    assert not {i["sku"] for i in items} & {i["sku"] for i in items2}


HOSTILE = """<div class="page-header"><h1>=1+1</h1></div>
<article class="product_pod"><h3><a href="evil-book_9/index.html" title='=HYPERLINK("http://evil.test","click")'>x</a></h3><p class="price_color">£10.00</p></article>
<article class="product_pod"><h3><a href="file:///C:/Windows/win.ini" title="file link">x</a></h3><p class="price_color">£11.00</p></article>
<article class="product_pod"><h3><a href="https://evil.test/catalogue/a_1/index.html" title="other host">x</a></h3><p class="price_color">£12.00</p></article>
<ul class="pager"><li class="next"><a href="https://evil.test/next.html">next</a></li></ul>"""


def test_hostile_page_cannot_inject(tmp_path):
    """A competitor's page is untrusted: no off-site/file links, no next page on another host, no formulas in Excel."""
    items, nxt, cat = m.parse_category(HOSTILE, PAGE1)
    assert nxt is None
    assert [i["title"] for i in items] == ['=HYPERLINK("http://evil.test","click")']
    assert items[0]["url"].startswith("https://books.toscrape.com/")
    db = m.connect(tmp_path / "p.db")
    m.save_snapshot(db, "2026-12-15", items)
    m.seed_demo_history(db, "2026-12-15", days=3)
    out = m.build_report(m.analyse(db, 30), tmp_path / "r.xlsx", "pl")
    wb = openpyxl.load_workbook(out)
    cells = [c for ws in wb for row in ws.iter_rows() for c in row]
    assert not [c.coordinate for c in cells if c.data_type == "f"]
    assert any(c.value == items[0]["title"] for c in cells)


def test_control_characters_do_not_break_the_report(tmp_path):
    page = HOSTILE.replace('title="file link"', 'title="ok"').replace("=1+1", "Cat\x0begory").replace('=HYPERLINK("http://evil.test","click")', "Bad\x01 title")
    items, _, cat = m.parse_category(page, PAGE1)
    assert (items[0]["title"], cat) == ("Bad title", "Category")
    db = m.connect(tmp_path / "p.db")
    m.save_snapshot(db, "2026-12-15", items)
    assert m.build_report(m.analyse(db, 30), tmp_path / "r.xlsx", "pl").exists()


class FakeResponse:
    def __init__(self, text, status=200, ctype="text/html", url=PAGE1):
        self.text, self.status_code, self.headers, self.encoding, self.url = text, status, {"content-type": ctype}, None, url

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(str(self.status_code))


class FakeSession:
    def __init__(self, pages, robots="", robots_status=None):
        self.pages, self.robots, self.calls, self.headers = pages, robots, [], {}
        self.robots_status = robots_status or (200 if robots else 404)

    def get(self, url, timeout=None):
        self.calls.append(url)
        if url.endswith("/robots.txt"):
            return FakeResponse(self.robots, self.robots_status)
        page = self.pages[url]
        return page.pop(0) if isinstance(page, list) else page


def test_fetcher_respects_robots():
    f = m.Fetcher(delay=0, session=FakeSession({}, robots=f"User-agent: *\nDisallow: /catalogue/"))
    with pytest.raises(PermissionError):
        f.get(PAGE1)


def test_unreadable_robots_means_keep_out():
    s = FakeSession({PAGE1: FakeResponse("ok")}, robots_status=503)
    with pytest.raises(PermissionError):
        m.Fetcher(delay=0, session=s).get(PAGE1)
    assert PAGE1 not in s.calls


def test_redirect_to_another_site_is_refused():
    s = FakeSession({PAGE1: FakeResponse("<html></html>", url="https://evil.test/index.html")})
    with pytest.raises(PermissionError):
        m.Fetcher(delay=0, session=s).get(PAGE1)


def test_fetcher_retries_on_server_error(monkeypatch):
    monkeypatch.setattr(m.time, "sleep", lambda s: None)
    s = FakeSession({PAGE1: [FakeResponse("", 503), FakeResponse("<html>ok</html>")]})
    assert m.Fetcher(delay=0, session=s).get(PAGE1) == "<html>ok</html>"
    assert s.calls.count(PAGE1) == 2


def test_scrape_follows_pages(monkeypatch):
    monkeypatch.setattr(m.time, "sleep", lambda s: None)
    page2 = PAGE1.replace("index.html", "page-2.html")
    s = FakeSession({PAGE1: FakeResponse((FIX / "mystery_page1.html").read_text(encoding="utf-8")),
                     page2: FakeResponse((FIX / "mystery_page2.html").read_text(encoding="utf-8"))})
    items = m.scrape(["mystery_3"], m.Fetcher(delay=0, session=s), log=lambda *_: None)
    assert len(items) == 32


def test_history_and_report(tmp_path):
    items, _, _ = m.parse_category((FIX / "mystery_page1.html").read_text(encoding="utf-8"), PAGE1)
    db = m.connect(tmp_path / "p.db")
    m.save_snapshot(db, "2026-12-15", items)
    added = m.seed_demo_history(db, "2026-12-15", days=30)
    assert added == 20 * 29
    # real prices are never overwritten by demo rows
    assert db.execute("SELECT COUNT(*) FROM prices WHERE day='2026-12-15' AND source='scrape'").fetchone()[0] == 20

    data = m.analyse(db, 30)
    assert data["last"] == "2026-12-15" and data["prev"] == "2026-12-14" and len(data["days"]) == 30
    changed = [r for r in data["rows"] if r["change"]]
    assert changed, "demo history should produce some changes since yesterday"
    for r in data["rows"]:
        assert r["min"] <= r["price"] <= r["max"]
        if r["before"]:
            assert abs(r["change_pct"] - (r["price"] / r["before"] - 1)) < 1e-9

    for lang in m.T:
        assert set(m.T[lang]) == set(m.T["pl"]), lang
        for key in ("s_sum", "s_today", "s_hist", "s_chart"):
            name = m.T[lang][key]
            assert name.lower() != "history" and len(name) <= 31 and not set(name) & set("[]:*?/\\"), (lang, name)
        out = m.build_report(data, tmp_path / f"r-{lang}.xlsx", lang)
        wb = openpyxl.load_workbook(out)
        t = m.T[lang]
        assert wb.sheetnames == [t["s_sum"], t["s_today"], t["s_hist"], t["s_chart"]]
        today = wb[t["s_today"]]
        assert today.max_row == 21 and today["A2"].hyperlink is not None
        assert wb[t["s_hist"]].max_row == 20 * 30 + 1
        assert len(wb[t["s_chart"]]._charts) == 1
        assert t["demo"].split("{d}")[0] in str(wb[t["s_sum"]]["A4"].value)
