# TeachAI — Mi jön ezután?

[A tanóra megnyitása](https://asditus.github.io/AI_oktatas/)

Önálló, nagyjából 45 perces, magyar nyelvű interaktív webes tanóra gimnazistáknak arról, hogyan működnek a nagy nyelvi modellek (LLM-ek). Nem igényel előzetes matematikai tudást, bejelentkezést, telepítést vagy élő modellhívást.

## Hét fejezet felépítése

1. **A folytatás** (5 perc) — Az előzmény szerepe két ellentétes helyzetben (torta vs. színpad), saját tipp + ellenőrzés.
2. **A hálózat** (7 perc) — Mesterséges neuron hangkeverő-súlyokkal, több neuron összekapcsolása, majd a `Qwen2.5-0.5B-Instruct` 24 feldolgozóblokkja.
3. **A tokenek** (7 perc) — Valódi Qwen-tokenizáció (szöveg → tokenek → azonosítók) és lépésenkénti mondatépítés sorsolással.
4. **A tanítás** (9 perc) — A súlyok alakulása a letakart szöveggel végzett tanítás során, majd a kontextus hatása változatlan súlyok mellett.
5. **Az igazság** (5 perc) — Valószínűség vs. tényigazság, Luca üzenete és a hallucináció fogalma.
6. **A forrás** (7 perc) — Saját buszbeosztás készítése, a chatbot kontextusának vizsgálata és a forrássor ellenőrzése (jelölt szimuláció).
7. **Zárópróba** (5 perc) — Hat új ellenőrző helyzet témánkénti visszajelzéssel, gyakorlópéldákkal és a hálón végigkövethető válaszlánccal.

## Fájlok

- `index.html`, `style.css`, `app.js`, `model.js`, `questions.js`, `tokens.js` — Statikus kliensoldali alkalmazás (`localStorage` mentéssel).
- `brain.webp`, `mark.svg` — Nyitó agy–hálózat illusztráció és ikon.
- `tools/tokens.py` — A `tokens.js` reprodukálható generálása a `Qwen2.5-0.5B-Instruct` szótárából.
- `TERV.md` — Oktatási és fejlesztési terv.
- `test.cjs` — Modell- és böngészőtesztek.
- `HANDOFF_GPT.md` — A v1.0.0 fejlesztési átadási jegyzete.

## Helyi futtatás és tesztelés

Statikus oldalként az `index.html` közvetlenül megnyitható böngészőben, vagy kiszolgálható bármilyen statikus szerverről (GitHub Pages: `main` ág, `/ (root)`).

```powershell
node test.cjs
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node test.cjs --browser
```

Egy közzétett példány is tesztelhető. Add meg a címét a `TEACHAI_TEST_URL` környezeti változóban, majd futtasd a böngészőtesztet. Ha a telepített Chrome-ot használod, állítsd a `CHANNEL` változót `chrome` értékre.

## v1.0.1

- Helyszínenként változó, szemléltető esélyek az első fejezetben.
- Valós időben frissülő rétegábra, külön felnyitható Qwen-blokkokkal.
- A diák az új buszbeosztás megfelelő sorára kattintva igazolja a választ.
- A záróábra valódi tokenazonosítókat mutat. A 45 perc tervezett időkeret, amelyet diákokkal végzett próba pontosíthat.
