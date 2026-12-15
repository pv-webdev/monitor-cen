# Monitor cen: ceny konkurencji w Excelu co rano

**Demo:** https://pv-webdev.github.io/monitor-cen/

![Monitor cen](docs/preview.jpg)

Skrypt w Pythonie sprawdza ceny w sklepach internetowych, zapisuje historię w SQLite i przygotowuje raport w Excelu: co staniało, co podrożało i co jest najtaniej od 30 dni.

## Co potrafi

- Grzeczny scraping: sprawdza `robots.txt`, robi przerwy między zapytaniami, ponawia przy błędach 429/5xx
- Obsługuje stronicowanie kategorii i różne formaty cen (`£45.17`, `1 299,00 zł`)
- Historia cen w bazie SQLite, jeden wiersz na produkt i dzień
- Raport Excel: podsumowanie, ceny dziś ze zmianą i minimum z 30 dni (wyróżnione), historia do tabel przestawnych, natywny wykres Excela
- Raport w 4 językach: `--lang pl|en|uk|ru`

## Uruchomienie

```bash
pip install -r requirements.txt
python monitor.py scrape --categories travel_2 mystery_3
python monitor.py report --out raport.xlsx --lang pl

# demo: skan + 30 dni przykładowej historii + raport
python monitor.py demo --out raport-przyklad.xlsx

# codziennie o 7:00 (Windows)
schtasks /create /sc daily /st 07:00 /tn "Monitor cen" /tr "python C:\monitor\monitor.py scrape"
```

Przykładowe raporty: [`examples/`](examples/).

## Testy

`python -m pytest`: 13 testów offline (zapisane strony, sztuczna sesja HTTP, tymczasowa baza), m.in. robots.txt, ponawianie, stronicowanie, poprawność raportu we wszystkich językach.

Demo działa na [books.toscrape.com](https://books.toscrape.com/), sklepie stworzonym do nauki scrapingu. Historia przed pierwszym skanem jest przykładowa i raport tak ją oznacza. Przy prawdziwych sklepach trzeba sprawdzić ich regulamin.

---

**EN.** A Python price monitor: polite scraping (robots.txt, delays, retries), price history in SQLite, and an Excel report with changes since the last scan, 30-day lows and a native chart. Reports in four languages, 13 offline tests.
