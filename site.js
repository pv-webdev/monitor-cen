"use strict";
const REPO_URL = "https://github.com/pv-webdev/monitor-cen";
const PORTFOLIO_URL = "../"; // the hub sits one level up, on GitHub Pages and with serve.py

const I18N = {
  pl: {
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
    loading: "Wczytuję raport…", error: "Nie udało się wczytać raportu.",
  },
  en: {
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
    loading: "Loading the report…", error: "Couldn't load the report.",
  },
  uk: {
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
    loading: "Завантажую звіт…", error: "Не вдалося завантажити звіт.",
  },
  ru: {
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
    if (fmt.includes("%")) return { text: (v > 0 ? "+" : "") + (v * 100).toFixed(1).replace(".", lang === "en" ? "." : ",") + "%", num: true, sign: Math.sign(v) };
    if (cur) {
      const n = new Intl.NumberFormat({ pl: "pl-PL", en: "en-GB", uk: "uk-UA", ru: "ru-RU" }[lang], { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }).format(v);
      return { text: fmt.startsWith('"') ? `${cur}${n}` : `${n} ${cur}`, num: true };
    }
    return { text: String(v), num: true };
  }
  return { text: String(v) };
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
  const all = series.flat().filter(v => v !== null);
  const lo = Math.min(...all), hi = Math.max(...all), padY = (hi - lo) * 0.08 || 1;
  const W = 560, H = 280, L = 44, B = 24, T = 8;
  const x = i => L + (i / Math.max(1, dates.length - 1)) * (W - L - 6);
  const y = v => T + (1 - (v - (lo - padY)) / (hi - lo + 2 * padY)) * (H - T - B);
  // categorical palette for 5 series: brand blue first, then hues that stay apart in light and dark mode
  const colors = ["#ffb547", "#5ee7ff", "#ff6f91", "#7cf2b0", "#b9a6ff"];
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
  // hand the same series to the 3D view (ribbons.js)
  window.monitorSeries = { names, series, dates, cur, colors };
  dispatchEvent(new CustomEvent("monitor:series"));
  $("[data-chart]").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t("chart.title"))}">${grid}${paths}</svg>`;
  $("[data-legend]").innerHTML = names.map((n, i) => {
    const last = [...series[i]].reverse().find(v => v !== null);
    return `<li><i style="background:${colors[i]}"></i><span>${esc(n)}</span><span class="mono">${cur}${last?.toFixed(2) ?? ""}</span></li>`;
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
function countUp() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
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
  const html = moves.slice(0, 16).map(m => `<span class="tick"><b>${esc(m.title)}</b><span class="price">${esc(m.price)}</span><span class="${m.pct < 0 ? "down" : "up"}">${m.pct < 0 ? "▼" : "▲"} ${Math.abs(m.pct * 100).toFixed(1)}%</span></span>`).join("");
  $("[data-ticker]").innerHTML = html + html; // two copies make the loop seamless
}

function renderSheet() {
  const sheets = wb.worksheets;
  $("[data-tabs]").innerHTML = sheets.map((s, i) => `<button type="button" role="tab" aria-selected="${i === active}" data-sheet="${i}">${esc(s.name)}</button>`).join("");
  const ws = sheets[active];
  const maxRow = Math.min(ws.rowCount, 60), maxCol = Math.min(ws.columnCount, 11);
  const letters = Array.from({ length: maxCol }, (_, i) => String.fromCharCode(65 + i));
  const lowCol = active === 1 ? 9 : 0;
  let html = `<table class="xls"><thead><tr><th></th>${letters.map(l => `<th>${l}</th>`).join("")}</tr></thead><tbody>`;
  for (let r = 1; r <= maxRow; r++) {
    const row = ws.getRow(r);
    const low = lowCol && r > 1 && String(row.getCell(lowCol).value || "") !== "";
    html += `<tr${low ? ' class="low"' : ""}><th>${r}</th>`;
    for (let c = 1; c <= maxCol; c++) {
      const cell = row.getCell(c), s = show(cell);
      const cls = [s.num && "n", cell.fill?.fgColor?.argb?.endsWith("1D4ED8") && "h", cell.font?.size >= 20 && "t", cell.font?.size === 13 && "s",
        cell.value?.hyperlink && "a", cell.font?.italic && "warn", s.sign > 0 && "pos", s.sign < 0 && "neg"].filter(Boolean).join(" ");
      html += `<td class="${cls}" data-addr="${letters[c - 1]}${r}" title="${esc(s.text)}">${esc(s.text)}</td>`;
    }
    html += "</tr>";
  }
  $("[data-grid]").innerHTML = html + "</tbody></table>";
  $("[data-fx]").textContent = "";
}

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
    renderChart(); renderKpis(); renderTicker(); renderSheet();
  } catch (e) {
    console.error(e);
    $("[data-grid]").innerHTML = `<p class="muted" style="padding:20px">${t("error")}</p>`;
  }
}

$("[data-grid]").addEventListener("click", e => {
  const td = e.target.closest("td"); if (!td) return;
  $$("td.sel").forEach(x => x.classList.remove("sel")); td.classList.add("sel");
  $("[data-fx]").textContent = `${td.dataset.addr}  ${td.title}`;
});
$("[data-tabs]").addEventListener("click", e => { const b = e.target.closest("[data-sheet]"); if (b) { active = +b.dataset.sheet; renderSheet(); } });
$("[data-tabs]").addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !wb) return;
  const n = wb.worksheets.length; active = (active + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
  renderSheet(); $(`[data-sheet="${active}"]`).focus();
});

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
