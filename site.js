"use strict";
const REPO_URL = "https://github.com/pv-webdev/monitor-cen";
const PORTFOLIO_URL = "../"; // the hub sits one level up, on GitHub Pages and with serve.py

const I18N = {
  pl: { skip: "Przejdź do treści",
    "meta.title": "Monitor cen: ceny konkurencji w Excelu codziennie", brand: "Monitor cen", "lang.label": "Język",
    "nav.report": "Raport", "nav.how": "Jak działa", "nav.code": "Kod",
    "hero.title": "Ceny konkurencji <em>w Excelu co rano</em>",
    "hero.sub": "Skrypt sprawdza ceny w sklepach, zapisuje historię i przygotowuje raport: co staniało, co podrożało i co jest najtaniej od miesiąca.",
    "hero.download": "Pobierz przykładowy raport", "hero.code": "Kod na GitHubie",
    "chart.title": "5 produktów z największymi wahaniami cen, 30 dni",
    "report.title": "Co jest w raporcie",
    "report.sub": "To prawdziwy plik wygenerowany przez skrypt, otwarty w przeglądarce. Kliknij komórkę, żeby zobaczyć wartość, albo pobierz go i otwórz w Excelu.",
    "note.demo": "Demo działa na books.toscrape.com, sklepie stworzonym do nauki scrapingu. Historia przed pierwszym skanem jest przykładowa i raport tak ją oznacza.",
    "how.title": "Jak to działa",
    "how.1.t": "Sprawdza ceny grzecznie", "how.1.p": "Czyta robots.txt, robi przerwy między zapytaniami i ponawia je przy błędach serwera. Nie obciąża sklepu.",
    "how.2.t": "Zapisuje historię", "how.2.p": "Każdy skan trafia do bazy SQLite, więc raport porównuje ceny z poprzednim skanem i z ostatnimi 30 dniami.",
    "how.3.t": "Działa sam", "how.3.p": "Uruchamiany co rano z Harmonogramu zadań Windows albo przez cron. Raport czeka w folderze.",
    "code.title": "Uruchomienie",
    "offer.title": "Chcesz śledzić ceny swojej konkurencji?",
    "offer.p": "Dostosuję skrypt do wybranych sklepów, hurtowni albo ofert na Allegro i ustawię codzienny raport.",
    "offer.cta": "Zobacz portfolio", footer: "Projekt portfolio. Dane demo pochodzą z books.toscrape.com.",
    "hero.eyebrow": "Codziennie o 07:00",
    "nav.morning": "Poranek",
    "ticker.label": "Największe zmiany cen z raportu",
    "mo.title": "Jeden poranek z monitorem",
    "mo.sub": "Komputer albo serwer uruchamia skrypt sam. Ty tylko otwierasz gotowy plik.",
    "mo.1.t": "Start według harmonogramu",
    "mo.1.p": "Skrypt sprawdza robots.txt i zaczyna od pierwszej kategorii.",
    "mo.2.t": "107 cen zebranych",
    "mo.2.p": "9 stron z przerwą między zapytaniami, bez obciążania sklepu.",
    "mo.3.t": "Historia i raport gotowe",
    "mo.3.p": "Ceny trafiają do bazy, a raport Excel do folderu.",
    "mo.4.t": "Kawa i decyzje",
    "mo.4.p": "Widzisz, kto obniżył ceny, i reagujesz, zanim zrobią to klienci.",
    "ml.live": "Odtworzenie poranka", "ml.replay": "Jeszcze raz", "ml.start": "start · robots.txt OK · harmonogram 07:00", "ml.page": "strona {i}/{n} ▸ {c} cen", "ml.done": "zebrano {n} cen, bez błędów", "ml.hist": "historia +{n} wierszy · {file} gotowy", "ml.coffee": "{a} taniej · {b} drożej · {c} najtaniej od 30 dni",
    loading: "Wczytuję raport…", error: "Nie udało się wczytać raportu.",
  },
  en: { skip: "Skip to content",
    "meta.title": "Price monitor: competitor prices in Excel every morning", brand: "Price monitor", "lang.label": "Language",
    "nav.report": "Report", "nav.how": "How it works", "nav.code": "Code",
    "hero.title": "Competitor prices <em>in Excel by 7 am</em>",
    "hero.sub": "A script checks prices in online shops, keeps the history and builds a report: what got cheaper, what got dearer and what's at a 30-day low.",
    "hero.download": "Download a sample report", "hero.code": "Code on GitHub",
    "chart.title": "5 products with the biggest price swings, 30 days",
    "report.title": "What's in the report",
    "report.sub": "This is a real file produced by the script, opened in the browser. Click a cell to see its value, or download it and open it in Excel.",
    "note.demo": "The demo runs on books.toscrape.com, a shop built for scraping practice. History before the first scan is sample data and the report marks it as such.",
    "how.title": "How it works",
    "how.1.t": "Checks prices politely", "how.1.p": "Reads robots.txt, pauses between requests and retries on server errors. It doesn't overload the shop.",
    "how.2.t": "Keeps the history", "how.2.p": "Every scan goes into a SQLite database, so the report compares prices with the previous scan and the last 30 days.",
    "how.3.t": "Runs on its own", "how.3.p": "Started every morning by Windows Task Scheduler or cron. The report is waiting in a folder.",
    "code.title": "Running it",
    "offer.title": "Want to track your competitors' prices?",
    "offer.p": "I'll adapt the script to the shops, wholesalers or Allegro listings you pick and set up a daily report.",
    "offer.cta": "See my portfolio", footer: "Portfolio project. Demo data comes from books.toscrape.com.",
    "hero.eyebrow": "Every day at 07:00",
    "nav.morning": "Morning",
    "ticker.label": "Biggest price moves from the report",
    "mo.title": "One morning with the monitor",
    "mo.sub": "A computer or server starts the script on its own. You just open the finished file.",
    "mo.1.t": "Scheduled start",
    "mo.1.p": "The script checks robots.txt and begins with the first category.",
    "mo.2.t": "107 prices collected",
    "mo.2.p": "9 pages with a pause between requests, so the shop isn't overloaded.",
    "mo.3.t": "History and report ready",
    "mo.3.p": "Prices go into the database and the Excel report into a folder.",
    "mo.4.t": "Coffee and decisions",
    "mo.4.p": "You see who cut prices and react before your customers notice.",
    "ml.live": "Morning replay", "ml.replay": "Play again", "ml.start": "start · robots.txt OK · schedule 07:00", "ml.page": "page {i}/{n} ▸ {c} prices", "ml.done": "{n} prices collected, no errors", "ml.hist": "history +{n} rows · {file} ready", "ml.coffee": "{a} cheaper · {b} pricier · {c} lowest in 30 days",
    loading: "Loading the report…", error: "Couldn't load the report.",
  },
  uk: { skip: "Перейти до вмісту",
    "meta.title": "Моніторинг цін: ціни конкурентів в Excel щоранку", brand: "Моніторинг цін", "lang.label": "Мова",
    "nav.report": "Звіт", "nav.how": "Як працює", "nav.code": "Код",
    "hero.title": "Ціни конкурентів <em>в Excel щоранку</em>",
    "hero.sub": "Скрипт перевіряє ціни в магазинах, зберігає історію та готує звіт: що подешевшало, що подорожчало і що зараз найдешевше за місяць.",
    "hero.download": "Завантажити приклад звіту", "hero.code": "Код на GitHub",
    "chart.title": "5 товарів із найбільшими коливаннями цін, 30 днів",
    "report.title": "Що є у звіті",
    "report.sub": "Це справжній файл, створений скриптом і відкритий у браузері. Натисніть на клітинку, щоб побачити значення, або завантажте файл і відкрийте в Excel.",
    "note.demo": "Демо працює на books.toscrape.com, магазині для навчання скрейпінгу. Історія до першого сканування є прикладом, і звіт це позначає.",
    "how.title": "Як це працює",
    "how.1.t": "Перевіряє ціни делікатно", "how.1.p": "Читає robots.txt, робить паузи між запитами й повторює їх при помилках сервера. Не навантажує магазин.",
    "how.2.t": "Зберігає історію", "how.2.p": "Кожне сканування потрапляє в базу SQLite, тож звіт порівнює ціни з попереднім скануванням і з останніми 30 днями.",
    "how.3.t": "Працює сам", "how.3.p": "Запускається щоранку через Планувальник завдань Windows або cron. Звіт чекає в папці.",
    "code.title": "Запуск",
    "offer.title": "Хочете стежити за цінами конкурентів?",
    "offer.p": "Налаштую скрипт під обрані магазини, гуртівні чи пропозиції на Allegro і запущу щоденний звіт.",
    "offer.cta": "Переглянути портфоліо", footer: "Проєкт для портфоліо. Демо-дані з books.toscrape.com.",
    "hero.eyebrow": "Щодня о 07:00",
    "nav.morning": "Ранок",
    "ticker.label": "Найбільші зміни цін зі звіту",
    "mo.title": "Один ранок із моніторингом",
    "mo.sub": "Комп'ютер чи сервер запускає скрипт сам. Ви лише відкриваєте готовий файл.",
    "mo.1.t": "Старт за розкладом",
    "mo.1.p": "Скрипт перевіряє robots.txt і починає з першої категорії.",
    "mo.2.t": "107 цін зібрано",
    "mo.2.p": "9 сторінок із паузою між запитами, без навантаження на магазин.",
    "mo.3.t": "Історія та звіт готові",
    "mo.3.p": "Ціни потрапляють у базу, а звіт Excel у папку.",
    "mo.4.t": "Кава й рішення",
    "mo.4.p": "Ви бачите, хто знизив ціни, і реагуєте раніше за клієнтів.",
    "ml.live": "Повтор ранку", "ml.replay": "Ще раз", "ml.start": "старт · robots.txt OK · розклад 07:00", "ml.page": "сторінка {i}/{n} ▸ {c} цін", "ml.done": "зібрано {n} цін, без помилок", "ml.hist": "історія +{n} рядків · {file} готовий", "ml.coffee": "{a} дешевше · {b} дорожче · {c} найдешевше за 30 днів",
    loading: "Завантажую звіт…", error: "Не вдалося завантажити звіт.",
  },
  ru: { skip: "Перейти к содержанию",
    "meta.title": "Мониторинг цен: цены конкурентов в Excel каждое утро", brand: "Мониторинг цен", "lang.label": "Язык",
    "nav.report": "Отчёт", "nav.how": "Как работает", "nav.code": "Код",
    "hero.title": "Цены конкурентов <em>в Excel по утрам</em>",
    "hero.sub": "Скрипт проверяет цены в магазинах, хранит историю и готовит отчёт: что подешевело, что подорожало и что сейчас дешевле всего за месяц.",
    "hero.download": "Скачать пример отчёта", "hero.code": "Код на GitHub",
    "chart.title": "5 товаров с самыми большими колебаниями цен, 30 дней",
    "report.title": "Что внутри отчёта",
    "report.sub": "Это настоящий файл, созданный скриптом и открытый в браузере. Нажмите на ячейку, чтобы увидеть значение, или скачайте файл и откройте в Excel.",
    "note.demo": "Демо работает на books.toscrape.com, магазине для обучения скрейпингу. История до первого сканирования является примером, и отчёт это помечает.",
    "how.title": "Как это работает",
    "how.1.t": "Проверяет цены аккуратно", "how.1.p": "Читает robots.txt, делает паузы между запросами и повторяет их при ошибках сервера. Не нагружает магазин.",
    "how.2.t": "Хранит историю", "how.2.p": "Каждое сканирование попадает в базу SQLite, поэтому отчёт сравнивает цены с прошлым сканированием и с последними 30 днями.",
    "how.3.t": "Работает сам", "how.3.p": "Запускается каждое утро через Планировщик заданий Windows или cron. Отчёт ждёт в папке.",
    "code.title": "Запуск",
    "offer.title": "Хотите следить за ценами конкурентов?",
    "offer.p": "Настрою скрипт под выбранные магазины, оптовиков или предложения на Allegro и запущу ежедневный отчёт.",
    "offer.cta": "Посмотреть портфолио", footer: "Проект для портфолио. Демо-данные с books.toscrape.com.",
    "hero.eyebrow": "Каждый день в 07:00",
    "nav.morning": "Утро",
    "ticker.label": "Самые большие изменения цен из отчёта",
    "mo.title": "Одно утро с мониторингом",
    "mo.sub": "Компьютер или сервер запускает скрипт сам. Вы только открываете готовый файл.",
    "mo.1.t": "Старт по расписанию",
    "mo.1.p": "Скрипт проверяет robots.txt и начинает с первой категории.",
    "mo.2.t": "107 цен собрано",
    "mo.2.p": "9 страниц с паузой между запросами, без нагрузки на магазин.",
    "mo.3.t": "История и отчёт готовы",
    "mo.3.p": "Цены попадают в базу, а отчёт Excel в папку.",
    "mo.4.t": "Кофе и решения",
    "mo.4.p": "Вы видите, кто снизил цены, и реагируете раньше клиентов.",
    "ml.live": "Повтор утра", "ml.replay": "Ещё раз", "ml.start": "старт · robots.txt OK · расписание 07:00", "ml.page": "страница {i}/{n} ▸ {c} цен", "ml.done": "собрано {n} цен, без ошибок", "ml.hist": "история +{n} строк · {file} готов", "ml.coffee": "{a} дешевле · {b} дороже · {c} дешевле всего за 30 дней",
    loading: "Загружаю отчёт…", error: "Не удалось загрузить отчёт.",
  },
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const LANGS = Object.keys(I18N);
let lang = (() => {
  try { const s = localStorage.getItem("monitor-lang"); if (LANGS.includes(s)) return s; } catch {}
  for (const l of navigator.languages || []) { const c = l.slice(0, 2).toLowerCase(); if (LANGS.includes(c)) return c; }
  return "pl";
})();
const t = k => I18N[lang][k] ?? I18N.pl[k] ?? k;
let wb = null, active = 0, loadSeq = 0;

const LOCALE = { pl: "pl-PL", en: "en-GB", uk: "uk-UA", ru: "ru-RU" };
const num2 = window.num2 = v => new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }).format(v);
const pct1 = v => new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v * 100) + "%";

/* cell value -> display text, using the cell's number format */
function show(cell) {
  let v = cell.value;
  if (v && typeof v === "object") {
    if ("formula" in v) v = v.result;
    else if ("hyperlink" in v) v = v.text;
    else if ("richText" in v) v = v.richText.map(r => r.text).join("");
  }
  if (v === null || v === undefined || v === "") return { text: "" };
  const fmt = cell.numFmt || "";
  if (v instanceof Date) return { text: v.toISOString().slice(0, 10), num: true };
  if (typeof v === "number") {
    const cur = (fmt.match(/"([^"0#,.]+)"/) || [])[1];
    if (fmt.includes("%")) return { text: (v > 0 ? "+" : "") + pct1(v), num: true, sign: Math.sign(v) };
    if (cur) {
      return { text: fmt.startsWith('"') ? `${cur}${num2(v)}` : `${num2(v)} ${cur}`, num: true };
    }
    return { text: String(v), num: true };
  }
  return { text: String(v) };
}

/* line chart of the 5 series as SVG; the hero card and the report's chart sheet share it */
const CH = { L: 44, R: 6, B: 24, T: 8 };
function lineSvg({ names, series, dates, cur }, colors, W, H, extra = "") {
  const { L, R, B, T } = CH;
  const all = series.flat().filter(v => v !== null);
  const lo = Math.min(...all), hi = Math.max(...all), padY = (hi - lo) * 0.08 || 1;
  const x = i => L + (i / Math.max(1, dates.length - 1)) * (W - L - R);
  const y = v => T + (1 - (v - (lo - padY)) / (hi - lo + 2 * padY)) * (H - T - B);
  let grid = "";
  for (let k = 0; k <= 4; k++) {
    const v = lo - padY + ((hi - lo + 2 * padY) * k) / 4;
    grid += `<line class="gl" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${cur}${Math.round(v)}</text>`;
  }
  const fmtD = d => `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  [0, Math.floor((dates.length - 1) / 2), dates.length - 1].forEach(i => { grid += `<text class="axis" x="${x(i)}" y="${H - 4}" text-anchor="middle">${fmtD(dates[i])}</text>`; });
  const paths = series.map((s, i) => {
    let d = "", pen = false;
    s.forEach((v, j) => { if (v === null) { pen = false; return; } d += `${pen ? "L" : "M"}${x(j).toFixed(1)},${y(v).toFixed(1)}`; pen = true; });
    return `<path d="${d}" stroke="${colors[i]}" style="animation-delay:${i * 120}ms"><title>${esc(names[i])}</title></path>`;
  }).reverse().join("");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("chart.title"))}">${grid}${paths}${extra}</svg>`;
}

function renderChart() {
  const ws = wb.worksheets[3];
  const names = [], series = [], dates = [];
  ws.getRow(1).eachCell((c, i) => { if (i > 1) { names.push(String(c.value)); series.push([]); } });
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r), d = row.getCell(1).value;
    if (!(d instanceof Date)) continue;
    dates.push(d);
    series.forEach((s, i) => s.push(typeof row.getCell(i + 2).value === "number" ? row.getCell(i + 2).value : null));
  }
  const cur = (ws.getRow(2).getCell(2).numFmt.match(/"([^"0#,.]+)"/) || [, ""])[1];
  // categorical palette for 5 series: hues that stay apart on the dark page
  const colors = ["#ffb547", "#5ee7ff", "#ff6f91", "#7cf2b0", "#b9a6ff"];
  // hand the same series to the 3D view (ribbons.js) and to the chart drawn on the report's "chart" sheet
  window.monitorSeries = { names, series, dates, cur, colors };
  dispatchEvent(new CustomEvent("monitor:series"));
  $("[data-chart]").innerHTML = lineSvg(window.monitorSeries, colors, 560, 280);
  $("[data-legend]").innerHTML = names.map((n, i) => {
    const last = [...series[i]].reverse().find(v => v !== null);
    return `<li><i style="background:${colors[i]}"></i><span>${esc(n)}</span><span class="mono">${last === undefined ? "" : cur + num2(last)}</span></li>`;
  }).join("");
}

function renderKpis() {
  const ws = wb.worksheets[0], out = [];
  ws.eachRow((row, r) => {
    const a = row.getCell(1).value, b = row.getCell(2).value;
    if (out.length < 4 && typeof a === "string" && typeof b === "number" && Number.isInteger(b)) out.push([a, b]);
  });
  $("[data-kpis]").innerHTML = out.map(([label, v]) => `<div class="kpi"><strong data-count="${v}">${v}</strong><span>${esc(label)}</span></div>`).join("");
  countUp();
}

/* counters run from 0 to the value once they scroll into view */
let countIO = null;
function countUp() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  countIO?.disconnect();
  const io = countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    el.textContent = "0"; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$("[data-count]").forEach(el => io.observe(el));
}

/* ticker: the biggest real price moves from the "prices today" sheet */
function renderTicker() {
  const ws = wb.worksheets[1], moves = [];
  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r), pct = row.getCell(6).value, title = row.getCell(1).value;
    if (typeof pct === "number" && pct !== 0) moves.push({ title: title?.text ?? title, price: show(row.getCell(3)).text, pct });
  }
  moves.sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));
  const html = moves.slice(0, 16).map(m => `<span class="tick"><b>${esc(m.title)}</b><span class="price">${esc(m.price)}</span><span class="${m.pct < 0 ? "down" : "up"}">${m.pct < 0 ? "▼" : "▲"} ${pct1(Math.abs(m.pct))}</span></span>`).join("");
  $("[data-ticker]").innerHTML = html + `<span aria-hidden="true" style="display:contents">${html}</span>`; // two copies make the loop seamless
}

function renderSheet(flip) {
  const sheets = wb.worksheets;
  $("[data-tabs]").innerHTML = sheets.map((s, i) => `<button type="button" role="tab" aria-selected="${i === active}" data-sheet="${i}">${esc(s.name)}</button>`).join("");
  const ws = sheets[active];
  const maxRow = Math.min(ws.rowCount, 60), maxCol = Math.min(ws.columnCount, 11);
  const letters = Array.from({ length: maxCol }, (_, i) => String.fromCharCode(65 + i));
  const lowCol = active === 1 ? 9 : 0;
  let html = `<table class="xls"><thead><tr><th><span class="sr-only">#</span></th>${letters.map(l => `<th>${l}</th>`).join("")}</tr></thead><tbody>`;
  for (let r = 1; r <= maxRow; r++) {
    const row = ws.getRow(r);
    const low = lowCol && r > 1 && String(row.getCell(lowCol).value || "") !== "";
    html += `<tr${low ? ' class="low"' : ""} style="--r:${Math.min(r, 32)}"><th>${r}</th>`;
    for (let c = 1; c <= maxCol; c++) {
      const cell = row.getCell(c), s = show(cell);
      const cls = [s.num && "n", cell.fill?.fgColor?.argb?.endsWith("1D4ED8") && "h", cell.font?.size >= 20 && "t", cell.font?.size === 13 && "s",
        cell.value?.hyperlink && "a", cell.font?.italic && "warn", s.sign > 0 && "pos", s.sign < 0 && "neg"].filter(Boolean).join(" ");
      html += `<td class="${cls}" data-addr="${letters[c - 1]}${r}" title="${esc(s.text)}">${esc(s.text)}</td>`;
    }
    html += "</tr>";
  }
  const gridEl = $("[data-grid]");
  gridEl.innerHTML = html + "</tbody></table>";
  $("[data-fx]").textContent = "";
  // rows fill in like a fresh file opening; a tab switch turns the page like a sheet
  const table = $("table.xls", gridEl);
  if (sheetSeen) table.classList.add("play");
  if (flip) { gridEl.classList.remove("flip"); void gridEl.offsetWidth; gridEl.classList.add("flip"); }
  // the report's native Excel chart sits on the chart sheet at G2, so the preview draws it there too
  if (active === wb.worksheets.length - 1 && window.monitorSeries) {
    const at = $('[data-addr="G2"]', gridEl) || $('[data-addr="F2"]', gridEl);
    const box = document.createElement("div");
    box.className = "xl-chart";
    box.style.left = `${at ? at.offsetLeft : 400}px`;
    box.style.top = `${at ? at.offsetTop : 30}px`;
    box.innerHTML = `<b>${esc(t("chart.title"))}</b>${lineSvg(window.monitorSeries, XL_COLORS, 640, 260, '<line class="xh" y1="8" y2="236" visibility="hidden"/>')}
      <ul>${window.monitorSeries.names.map((n, i) => `<li><i style="background:${XL_COLORS[i]}"></i>${esc(n)}</li>`).join("")}</ul><div class="xl-tip" hidden></div>`;
    gridEl.append(box);
    // like Excel jumping to a selection: bring the chart into view, sized to fit next to the row numbers
    box.style.width = `${Math.min(600, gridEl.clientWidth - 64)}px`;
    gridEl.scrollTo({ left: Math.max(0, box.offsetLeft - 48), top: 0, behavior: flip ? "smooth" : "auto" });
  }
}
// Excel's own default series colours, so the chart sheet looks like the file does in Excel
const XL_COLORS = ["#4472c4", "#ed7d31", "#a5a5a5", "#ffc000", "#5b9bd5"];
let sheetSeen = false;

/* hovering the chart object: a crosshair and every series' price that day */
$("[data-grid]").addEventListener("pointermove", e => {
  const svg = e.target.closest(".xl-chart svg");
  const box = e.target.closest(".xl-chart");
  if (!box) return;
  const tip = $(".xl-tip", box), line = $(".xh", box);
  const hide = () => { tip.hidden = true; line.setAttribute("visibility", "hidden"); };
  if (!svg) return hide();
  const ms = window.monitorSeries, r = svg.getBoundingClientRect(), W = 640;
  const px = ((e.clientX - r.left) / r.width) * W;
  const i = Math.round(((px - CH.L) / (W - CH.L - CH.R)) * (ms.dates.length - 1));
  if (i < 0 || i >= ms.dates.length) return hide();
  const lx = CH.L + (i / (ms.dates.length - 1)) * (W - CH.L - CH.R);
  line.setAttribute("x1", lx); line.setAttribute("x2", lx); line.setAttribute("visibility", "visible");
  const d = ms.dates[i];
  tip.innerHTML = `<b>${d.toISOString().slice(0, 10)}</b>` + ms.names.map((n, k) => ms.series[k][i] === null ? "" :
    `<span><i style="background:${XL_COLORS[k]}"></i>${esc(n.length > 24 ? n.slice(0, 23) + "…" : n)}<em>${ms.cur}${num2(ms.series[k][i])}</em></span>`).join("");
  tip.hidden = false;
  const br = box.getBoundingClientRect();
  tip.style.left = `${Math.min(e.clientX - br.left + 14, br.width - tip.offsetWidth - 8)}px`;
  tip.style.top = `${e.clientY - br.top + 14}px`;
});
$("[data-grid]").addEventListener("pointerleave", () => { $$(".xl-tip").forEach(el => (el.hidden = true)); $$(".xl-chart .xh").forEach(el => el.setAttribute("visibility", "hidden")); });

/* the sheet plays itself once it is on screen: every few seconds the next tab, with an interesting cell selected.
   Any click, key, wheel or touch inside it hands control to the visitor for good. */
const TOUR_MS = 5000;
let tour = 0, tourOn = false, sheetVisible = false;
function pick() {
  const ws = wb.worksheets[active];
  let addr = null;
  if (active === 0) addr = "B7";
  if (active === 1) { // the biggest price move today
    let best = 0;
    for (let r = 2; r <= Math.min(ws.rowCount, 60); r++) { const v = ws.getRow(r).getCell(6).value; if (typeof v === "number" && Math.abs(v) > best) { best = Math.abs(v); addr = `F${r}`; } }
  }
  if (active === 2) addr = "D2";
  const td = addr && $(`[data-addr="${addr}"]`);
  if (!td) return;
  td.classList.add("sel");
  $("[data-fx]").textContent = `${addr}  ${td.title}`;
  const g = $("[data-grid]");
  g.scrollTo({ top: Math.max(0, td.offsetTop - g.clientHeight / 2), behavior: "smooth" });
}
function tourStep() {
  if (!wb) return;
  active = (active + 1) % wb.worksheets.length;
  renderSheet(true);
  pick();
}
function tourPlay(on) {
  clearInterval(tour);
  $("[data-tabs]").classList.toggle("auto", on);
  if (on) tour = setInterval(tourStep, TOUR_MS);
}
const sheetEl = $(".sheet");
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !sheetSeen) { sheetSeen = true; if (wb) { renderSheet(true); pick(); } tourOn = true; }
  sheetVisible = e.isIntersecting;
  if (tourOn) tourPlay(sheetVisible);
}, { threshold: .45 }).observe(sheetEl);
// a pointer resting on the sheet pauses the tour, so nothing changes under the reader's eyes
sheetEl.addEventListener("pointerenter", e => { if (tourOn && e.pointerType === "mouse") tourPlay(false); });
sheetEl.addEventListener("pointerleave", e => { if (tourOn && e.pointerType === "mouse") tourPlay(sheetVisible); });
["pointerdown", "keydown", "wheel", "touchstart", "focusin"].forEach(ev => sheetEl.addEventListener(ev, () => { if (tourOn) { tourOn = false; tourPlay(false); } }, { passive: true }));

async function load() {
  const seq = ++loadSeq, file = `examples/report-${lang}.xlsx`;
  $("[data-xlsx]").href = file;
  try {
    const zip = await JSZip.loadAsync(await (await fetch(file)).arrayBuffer());
    // shortcut: ExcelJS 4.4 crashes reading charts made by openpyxl ("anchors" of undefined); the preview drops the
    // <drawing> link and draws the chart itself from the same data. The downloadable file keeps its native Excel chart.
    for (const name of Object.keys(zip.files)) {
      if (/^xl\/(drawings|charts)\//.test(name)) zip.remove(name);
      else if (/^xl\/worksheets\/sheet\d+\.xml$/.test(name)) zip.file(name, (await zip.file(name).async("string")).replace(/<drawing [^>]*\/>/g, ""));
    }
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(await zip.generateAsync({ type: "arraybuffer" }));
    if (seq !== loadSeq) return; // a newer language was picked meanwhile
    wb = book;
    $("[data-sheet-name]").textContent = file.split("/").pop();
    renderChart(); renderKpis(); renderTicker(); renderSheet(); prepMorning();
  } catch (e) {
    console.error(e);
    if (seq !== loadSeq) return;
    $("[data-grid]").innerHTML = `<p class="muted" style="padding:20px">${t("error")}</p>`;
  }
}

$("[data-grid]").addEventListener("click", e => {
  const td = e.target.closest("td"); if (!td) return;
  $$("td.sel").forEach(x => x.classList.remove("sel")); td.classList.add("sel");
  $("[data-fx]").textContent = `${td.dataset.addr}  ${td.title}`;
});
$("[data-tabs]").addEventListener("click", e => { const b = e.target.closest("[data-sheet]"); if (b) { active = +b.dataset.sheet; renderSheet(true); } });
$("[data-tabs]").addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !wb) return;
  const n = wb.worksheets.length; active = (active + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
  renderSheet(true); $(`[data-sheet="${active}"]`).focus();
});

/* the morning, played back from the real report: the clock runs 07:00 → 07:30 while the log fills and the steps light up */
const tv = (k, v) => t(k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
let morning = null, morningRaf = 0, morningPlayed = false;
function prepMorning() {
  const kpi = $$("[data-kpis] [data-count]").map(el => +el.dataset.count);
  const [n = 107, cheaper = 0, pricier = 0, low = 0] = kpi;
  const prices = [];
  const ws = wb.worksheets[1];
  for (let r = 2; r <= ws.rowCount && prices.length < 40; r++) { const s = show(ws.getRow(r).getCell(3)).text; if (s) prices.push(s); }
  const PAGES = 9, ev = [];
  const fmt = s => `07:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  ev.push({ at: 0.4, s: 0, html: esc(t("ml.start")), step: 0 });
  for (let i = 1, left = n; i <= PAGES; i++) {
    const c = i === PAGES ? left : Math.round(n / PAGES); left -= c;
    const sample = prices.slice((i - 1) * 3, (i - 1) * 3 + 3).map(p => `<span class="px">${esc(p)}</span>`).join(" ");
    ev.push({ at: 0.6 + i * 0.42, s: Math.round((i / PAGES) * 14), html: `${esc(tv("ml.page", { i, n: PAGES, c }))}  ${sample}` });
  }
  ev.push({ at: 4.9, s: 15, html: `<span class="ok">✓</span> ${esc(tv("ml.done", { n }))}`, step: 1 });
  ev.push({ at: 5.5, s: 16, html: `<span class="ok">✓</span> ${esc(tv("ml.hist", { n, file: `report-${lang}.xlsx` }))}`, step: 2 });
  ev.push({ at: 8.9, s: 1800, html: `☕ ${esc(tv("ml.coffee", { a: cheaper, b: pricier, c: low }))}`, step: 3 });
  // clock keyframes: real seconds -> script seconds; it races through the quiet half hour
  const keys = [[0, 0], [0.4, 0], [4.9, 15], [5.5, 16], [5.7, 16], [8.7, 1800], [99, 1800]];
  morning = { ev, keys, fmt };
  // reserve the height of the finished log, so the page below does not jump while lines appear
  const log = $("[data-mlog]");
  log.style.minHeight = "";
  log.innerHTML = ev.map(e => logRow(e, fmt)).join("");
  log.style.minHeight = `${log.offsetHeight}px`;
  log.innerHTML = "";
  if (morningPlayed) paintMorning(99); // a language switch: show the finished morning in the new language
}
const logRow = (e, fmt) => `<li><time>${fmt(e.s)}</time><span>${e.html}</span></li>`;
function paintMorning(el) {
  const { ev, keys, fmt } = morning;
  let s = 0;
  for (let i = 1; i < keys.length; i++) if (el <= keys[i][0]) { const [a, sa] = keys[i - 1], [b, sb] = keys[i]; s = Math.round(sa + (sb - sa) * Math.min(1, (el - a) / (b - a || 1))); break; }
  $("[data-mclock]").textContent = fmt(Math.min(s, 1800));
  const shown = ev.filter(e => e.at <= el);
  const log = $("[data-mlog]");
  if (log.children.length > shown.length || log.dataset.lang !== lang) { log.innerHTML = ""; log.dataset.lang = lang; }
  if (log.children.length < shown.length) log.insertAdjacentHTML("beforeend", shown.slice(log.children.length).map(e => logRow(e, fmt)).join(""));
  const steps = $$(".timeline li"), lit = Math.max(-1, ...shown.map(e => e.step ?? -1));
  steps.forEach((li, i) => li.classList.toggle("on", i <= lit));
  const ol = $(".timeline");
  ol.style.setProperty("--p", lit < 0 ? "0%" : `${((steps[lit].offsetLeft + 9) / ol.clientWidth) * 100}%`); // % of the row, so a resize keeps it on the dot
}
function playMorning() {
  if (!morning) return;
  cancelAnimationFrame(morningRaf);
  morningPlayed = true;
  $(".timeline").classList.add("live");
  $("[data-morning]").classList.add("playing");
  $("[data-mlog]").innerHTML = "";
  const t0 = performance.now();
  const step = now => {
    const el = (now - t0) / 1000;
    paintMorning(el);
    if (el < 9.2) morningRaf = requestAnimationFrame(step);
    else $("[data-morning]").classList.remove("playing");
  };
  morningRaf = requestAnimationFrame(step);
}
$("[data-mreplay]").addEventListener("click", playMorning);
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  let tries = 0;
  const go = () => (morning ? playMorning() : ++tries < 40 && setTimeout(go, 300)); // the report may still be loading (gives up after 12 s)
  go();
  io.disconnect();
}, { threshold: .4 }).observe($("[data-morning]"));

function applyLang(code) {
  lang = code;
  try { localStorage.setItem("monitor-lang", code); } catch {}
  document.documentElement.lang = code;
  document.title = t("meta.title");
  $("#lang").value = code;
  $$("[data-i18n]").forEach(el => (el.textContent = t(el.dataset.i18n)));
  $$("[data-i18n-html]").forEach(el => (el.innerHTML = t(el.dataset.i18nHtml)));
  $$("[data-i18n-attr]").forEach(el => el.dataset.i18nAttr.split(",").forEach(p => { const [a, k] = p.split(":"); el.setAttribute(a, t(k)); }));
  load();
}
$("#lang").addEventListener("change", e => applyLang(e.target.value));
$$("[data-repo]").forEach(a => (a.href = REPO_URL));
$("[data-portfolio]").href = PORTFOLIO_URL;
const revealer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); } }), { threshold: .12 });
$$(".reveal").forEach(el => revealer.observe(el));
applyLang(lang);
