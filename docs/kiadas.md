# Ellenőrzés és kiadás

A tanteremben elegendő egy böngésző és a kicsomagolt kiadás. A fejlesztői lépésekhez a parancsokat a tároló gyökeréből futtasd. A példák PowerShell 7-ben használhatók. A csomagverziókat a [zárolt függőséglista](../package-lock.json) rögzíti.

## Kézírásóra · v1.16.0

A `tests/vision.cjs` mind a kilenc feladatot ellenőrzi 390 és 320 képpontos diáknézetben és 1366 képpontos tanári nézetben. A QR-kódot a ténylegesen kirajzolt képről olvassa. Az időmérőt gyorsított böngészőórával vizsgálja. A `node tools/vision-guide.cjs` a perctervből egyoldalas PDF-et készít. A `tests/rehearsal.cjs`, a korábbi időjegyzőkönyv és a kézi számláló a gyümölcsválogatóhoz tartozik. A kézírásórán a diákok megoldási idejét külön kell mérni.

## Helyi teszt

```powershell
node test.cjs
node tests/site.cjs
npm ci
$env:CHANNEL = 'chrome'
$env:TEACHAI_PILOT_SHOTS = '.work/pilot-shots'
node test.cjs --browser
node tests/vision.cjs
node tests/classroom.cjs
node tests/gestures.cjs
node tests/gestures.cjs --cpu
node tests/guide.cjs
node tests/learner.cjs
node tests/rehearsal.cjs
```

Telepített Chrome helyett a Playwright Chromium is használható. Hagyd üresen a `CHANNEL` változót és futtasd egyszer az `npx playwright install chromium` parancsot. A fejlesztői függőségek telepítése után a helyi böngészőtesztek lekapcsolt hálózattal nyitják meg a fájlokat.

| Mit módosítottál? | Melyik ellenőrzés mit fed le? |
|---|---|
| Képlet, válasz, állapot | `node test.cjs` ellenőrzi a képeskönyvet, a 32 ingerállapotot, a határeseteket, a 2025 beállítást, a tanítást és a zárófeladatokat. |
| Útvonal, hivatkozás, verzió, fájlszerkezet | `node tests/site.cjs` ellenőrzi a [kiadási listát](../tools/release.json), a helyi hivatkozásokat, a források értelmezhetőségét, a gyorsítótár-verziókat, a menetrendet és a PDF-et. |
| Közös modell, kinézet vagy navigáció | `node test.cjs --browser` a nyolc modult, a hat neuronállomást, a régi útvonalakat és mentéseket, a két szerepet, az öt QR tartalmát és a mobilos hibajavítást is ellenőrzi. Csak az óra gyors vizsgálatához `node tests/pilot-test.cjs --browser` használható. |
| Óravezetés és két diák | A `tests/classroom.cjs` billentyűzettel kezeli a tanári órát, a fókuszt és a szüneteltetést, majd két külön diákállapotot próbál ki. WebKitben az `npx playwright install webkit` után a `node tests/classroom.cjs --webkit` paranccsal is futtatható. |
| Közvetlen kezelés | `tests/gestures.cjs` a mozdulatokat, a találati területet, az előzményeket és a kamerát ellenőrzi. A `--cpu` kapcsolóval a böngészőben a WebGL tiltott. A `tests/learner.cjs` ismert válaszokat ismétel meg érintéssel. |
| Óravezető, nyomtatás | `node tests/guide.cjs` összeveti a percsávokat és a célokat a tartalommal, kipróbálja a kézi számlálót, és mér három szélességet. A `--print` a helyi forrásból újraírja a PDF-et. Megjelenését és QR-kódját nyomtatási méretben is ellenőrizd. |

A tesztek részletesebb naplójához a `TEACHAI_TRACE` értéke lehet `1`. Hibánál először a hibás mozdulatot és az azt megelőző állapotot ismételd meg. A teszt képernyőképei átmeneti bizonyítékok. A vizuális minőség feltételeit és az emberi ellenőrzést a [V01–V10 szabályok](ux.md) írják le.

## Kijelzők és időzített próba

```powershell
$env:TEACHAI_PILOT_SHOTS = '.work/ux'
$env:TEACHAI_REPORT = '.work/ux/layout.json'
node tests/ux.cjs
$env:TEACHAI_REPORT = '.work/ux/layout-cpu.json'
node tests/ux.cjs --cpu
$env:TEACHAI_REPORT = $null
$env:TEACHAI_PILOT_SHOTS = '.work/rehearsal/shots'
$env:TEACHAI_RECEIPT = '.work/rehearsal/receipt.json'
node tests/rehearsal.cjs --realtime
node tests/site.cjs --receipt $env:TEACHAI_RECEIPT
```

A gyors bejárás kihagyja a várakozást. A `--realtime` indít egy 1366×768-as tanári és egy 390×844-es érintős diáknézetet, végigvárja a 30 percet, és rögzíti az állomások indulását. A teszt végén az órának 00:00-t kell mutatnia. A `--receipt` csak befejezett helyi próbát fogad el, azonos futtatott fájlokkal. Az alkalmazás fájljai és útvonalai rendezett sorrendben részei a SHA-256 ellenőrzőösszegnek. A kézikönyv vagy a tesztleírás módosítása önmagában nem érvényteleníti a próbát. A tanulók gondolkodási idejét csak tanulókkal lehet mérni.

## Előállított fájlok

- `npm run build:three` helyben készíti el a kiválasztott Three.js részeket és a hozzájuk tartozó licencet.
- A [reflexmodell előállítója](../tools/build-reflex.py) tartalmazza a rögzített CC0 OBJ címét és elvárt SHA-256 értékét. Letöltés után a `python tools/build-reflex.py .work/mh-base.obj` parancs építi újra az órához felhasznált részt.
- A QR-kódokhoz Python 3.10 vagy újabb és `qrcode==8.2` kell. A `python tools/pilot_qr.py` a [tanórai útvonalakból](../TeachAI/content.js) dolgozik. Címváltozáskor a rövid linket, a nyomtatott lapot és a README-t is ellenőrizd.
- A ZIP-hez a Python szabványos könyvtára elegendő. Ugyanazokkal a bemenetekkel, változatlan Python- és tömörítőverzióval megismételhető. Két különböző böngészőfutás képei az animáció vagy a betűk miatt eltérhetnek.

```powershell
python tools/pilot_pack.py --shots .work/pilot-shots --out .work/ora.zip
Get-FileHash -LiteralPath .work/ora.zip -Algorithm SHA256
```

A csomag a `site` és az `offline` listán szereplő fájlokat, a `START.html` indítót és 25 rögzített nevű képet tartalmaz. Az előállító újraolvassa és összehasonlítja az összes bejegyzést. A QR-ek az internetes példányra mutatnak. Teljes hálózatkimaradáskor a helyi tanári változat és a képek használhatók.

## Verziózott publikálás

A [kiadási program](../tools/release.ps1) a meglévő GitHub-tároló `main` ágának gyökeréből működő Pages-kiadásra készült. Git, PowerShell 7, Node.js, a fenti böngészős környezet, Python, megfelelő írási jogosultság és megerősített kiadási szándék kell. A HTTPS-hitelesítést a Git kezeli. Az API a Git Credential Managert vagy a folyamat `GH_TOKEN` változóját használja. Hitelesítési adatot ne írj fájlba, klienskódba vagy naplóba.

1. Ellenőrizd a `git status --short --branch` és a `git diff --cached` eredményét. A normál indexben ne legyen kiadásra előkészített módosítás. Egyeztesd a `package.json`, a lockfájl, mindkét lábléc, a hivatkozott fájlok és a QR-ek verzióit. Az új publikus fájlokat sorold fel a jegyzékben. A régi, már megszüntetett útvonal a `retired` listába kerül.
2. Futtasd a fenti ellenőrzéseket, nézd át a módosított állomásokat és az offline csomagot. Az alábbi példa csak az előzetes ellenőrzést végzi. A saját, még ki nem adott változat száma és üzenete szerepeljen benne.

```powershell
$version = (Get-Content -Raw package.json | ConvertFrom-Json).version
$message = 'Separate LearnAI and TeachAI with nine interactive 3D classroom experiments'
& ./tools/release.ps1 -Version $version -Message $message -BrowserTests -Receipt $env:TEACHAI_RECEIPT -WhatIf
```

3. A `-WhatIf` a helyi szerkezetet és az átadott jegyzőkönyvet ellenőrzi. Jogosult, tényleges kiadáshoz ugyanaz a parancs fut e kapcsoló nélkül. A szkript az aktuális nyilvános ágból külön Git-indexet épít. A teljes fa fájllistájának egyeznie kell. A kiadás pontos Git-archívumából mindkét alkalmazást, a segédletet és a tárgyak kezelését teszteli. A `-BrowserTests` a WebGL nélküli mozdulatpróbát is kéri. A ZIP kicsomagolt példányán a segédlet és a teljes gyors útvonal is lefut.
4. A kiadás előtt újra ellenőrzi a forrásokat. A `main` és a verziócímke egyetlen atomi pushban kerül fel. A korábbi helyi és nyilvános történet szétválása esetén csak a korábbról ismert helyi átadási jegyzet eltérése engedett. A régi helyi ágat a szkript külön archív ágon őrzi meg. A publikus commit egyetlen szülője az előző távoli commit. A munkakönyvtárból nem töröl fájlokat.
5. A GitHub Pages telepítése után a két lábléc és a nyilvános fájlok bájtonkénti ellenőrzése következik. A GitHub Release melléklete a kipróbált ZIP. A helyi ellenőrzési példányokat a `.work/releases/` mappa őrzi. Ne publikálj privát jegyzetet, kéziratot, teljes munkakönyvtárat vagy tesztnaplót.

## Éles ellenőrzés és helyreállítás

```powershell
$env:TEACHAI_PILOT_SHOTS = $null
$env:TEACHAI_RECEIPT = $null
$env:TEACHAI_TEST_URL = 'https://asditus.github.io/AI_oktatas/'
node tests/site.cjs --live
node test.cjs --browser
node tests/vision.cjs
node tests/gestures.cjs
node tests/guide.cjs
$env:TEACHAI_TEST_URL = $null
```

Ellenőrizd a régi és az új címeket, az újratöltést, a valódi QR-belépést és a közzétett melléklet ellenőrzőösszegét. Ha a push sikerült és a Pages vagy a melléklet lépése szakadt meg, a változatlan fát, verziót és üzenetet újra lehet ellenőrizni. A meglévő címkét és mellékletet a program nem írja felül. Más tartalomhoz új verzió kell.

Óra közben hiba esetén az utolsó kipróbált, kicsomagolt kiadásból indítsd a `START.html` fájlt. A nyilvános állapot javításához készíts ellenőrzött új kiadást a működő állapotból vagy a hibás módosítás célzott visszavonásából. A címkéket és a nyilvános előzményeket őrizd meg. Az időzített próbát a megváltozott alkalmazásra ismételd meg.
