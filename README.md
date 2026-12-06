# TeachAI · Bevezetés a Mesterséges intelligencia világába

[A tanóra megnyitása](https://asditus.github.io/AI_oktatas/)

Önálló, nagyjából 45 perces, magyar nyelvű interaktív webes tanóra gimnazistáknak arról, hogyan működnek a nagy nyelvi modellek (LLM-ek). Nem igényel előzetes matematikai tudást, bejelentkezést, telepítést vagy élő modellhívást.

## Nyolc modul négy szinten

| Szint | Modulok | Idő |
|---|---|---:|
| 1. Alapok | A jel útja · Tippeld meg a folytatást · Szövegből darabok | 15 perc |
| 2. A modell működése | A modell tanul · Mit lát a modell? | 11 perc |
| 3. Valóság és források | Jól hangzik. Igaz is? · Add oda a hiányzó információt! | 10 perc |
| 4. Ellenőrzés a gyakorlatban | Mehet a plakátra? | 7 perc |

Az eligazodásra és a váltásokra 2 perc jut. A szinten belül tetszőleges a sorrend. Minden modul automatikusan értékelt ellenőrzéssel zárul, majd visszavisz a modultérképre. A következő szintet az előző szint teljesítése nyitja.

A tervezési sablon, modulötletek és hiányosságok a [MODULOK.md](MODULOK.md) fájlban olvashatók.

## Fájlok

- `index.html`, `style.css`, `app.js` — A statikus kliensoldali alkalmazás felülete, navigációja és helyi mentése.
- `modules.js`, `course-content.js`, `questions.js`, `model.js`, `tokens.js` — Az egységes modulsablon, a fesztiválpéldák, az értékelés és a kísérletek adatai.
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

## v1.1.0

- Teljes szélességű nyitójelenet, amely görgetésre alulról felfelé, rámutatásra pedig a teljes képen hálóvá alakul. Érintőkijelzőn külön gombbal működtethető, csökkentett mozgás esetén is.
- Megjegyzett világos vagy sötét megjelenés. A nyitójelenet mindkét témában sötét hátterű.
- Kísérletekkel induló fejezetek, rövidebb magyarázatok és felnyitható háttéranyag.
- Három ötpontos réteg mutatja a jel útját. A Qwen 24 blokkjának külön, forgatható nézete van. A modell adatai a [Qwen konfigurációjából](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json) származnak. A `visuals.js` külső függőség nélkül rajzolja ki a térbeli vetületet.
- A nyitókép az illusztrált agyportré (`hero-brain.webp`) és a hozzá illesztett háló (`hero-network.svg`) rétegeiből áll.

## v1.1.1

- Meleg barackszínű, matt agyszobor és a sziluettjéhez igazított neurális háló.
- A teljes szélességű nyitójelenet középre rendezett rácson tartja a címet és a képet. Mobilon egymás alá kerülnek.
- Külön nyitóoldal-teszt ultraszéles (3840×1080, 3440×1440) és kis mobil (320×568) nézethez.

## v1.2.0

- Forgatható, matt agymodell. A digitális felület az egér körüli körben látható, görgetésre fokozatosan alulról jelenik meg.
- Egérrel húzva vagy a nyílgombokkal forgatható. Az alapnézet a Home gombbal is visszaállítható. Érintőkijelzőn az oldalirányú húzás forgat, a függőleges mozdulat görget.
- WebGL nélkül a képes változat tölti be a nyitójelenetet. A háló gombbal és görgetéssel ott is megmutatható.
- A `brain-mesh.js` geometriája a [Mint Anatomical Human Brain](https://mint.gg/free-3d-models/anatomical-human-brain) CC0 modelljének átdolgozása. A geometria és a felületi térképek az eredeti GLB-ből újraépíthetők. A generáláshoz telepítsd a `sharp` csomagot (`npm install --no-save --no-package-lock sharp`), majd futtasd a `node build-brain.cjs anatomical-human-brain.glb` parancsot.

## v1.3.0

- Teljes szélességű nyitójelenet, középre helyezett címmel. Az agy meleg, matt felületén az eredeti modell szín- és normáltérképe adja a részleteket.
- A digitális ábrában 2104 pont és 5838 súlyozott összeköttetés található az agy belsejében. A pontok és a súlyok a tanórához készített szemléltető adatok.
- Az egér körüli puha átmenet feltárja a hálót. Sima görgetésre az átmenet alulról felfelé halad, majd folytatódik a tanóra.
- Húzás forgat, Shift + húzás elmozdít, Shift + egérgörgő a kurzorhoz nagyít. A kézi művelet után a nézet 40 másodpercig áll. A forgás külön megállítható és a csökkentett mozgás beállításakor alapból áll.
- A kiválasztott pont adatlapján a kapcsolatok száma, a szomszédok azonosítói és a súlyok láthatók. Billentyűzettel az Enter választ, a nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít.

## v1.3.1

- A kurzor körül szélesebb, fokozatos átmenet tárja fel a térfogati hálót.
- A 4096 × 4096 pixeles szín- és normáltérképek az eredeti barázdákra épülnek. A hozzáadott finom felületi domborzat nagyításnál is látható.

## v1.3.2

- Az agy felszínét visszafogott színű, elvékonyodó érágak rajzolják ki. A szemléltető érrajzolat a 3D-s modell textúrájába van sütve, így forgatáskor és nagyításkor követi a felszínt. A felület megőrzi a matt megjelenését.

## v1.4.0

- Modulkártyák négy szinten. A kártya átfordul, majd teljes képernyőre nyílik. Csökkentett mozgásnál közvetlenül nyílik meg a modul.
- Önálló kontextusablak-kísérlet, szimulált kereső és forrássorokra épülő záróküldetés.
- Modulonkénti helyi mentés, visszatérés a modultérképre, automatikus szintnyitás. A kompatibilis válaszok öröklődnek a korábbi mentésből.
