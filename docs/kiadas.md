# Ellenőrzés és kiadás

A tanóra minden számítása a böngészőben fut. A kiadáshoz a tároló gyökeréből használd a PowerShell 7-et, a Gitet, a Node.js-t és a Pythont. A böngészőpróba Playwrightot és Chrome-ot használ. A fejlesztői függőségeket az `npm ci` telepíti a zárolt verziókkal.

## Helyi próba

```powershell
$env:CHANNEL = 'chrome'
$env:TEACHAI_SHOTS = '.work/lesson-shots'
node test.cjs
node tests/site.cjs
node test.cjs --browser
node tests/guide.cjs
node tests/gestures.cjs
node tests/vision.cjs
python tools/lesson_pack.py --shots .work/lesson-shots --out .work/ora.zip
$env:TEACHAI_SHOTS = $null
node tests/vision.cjs --cpu
```

- A `tests/site.cjs` ellenőrzi a [kiadási fájllistát](../tools/release.json), a helyi linkeket, a verziókat és a hét fejezet PDF-hivatkozásait és a rajz közvetlen címét.
- A `test.cjs --browser` a képeskönyv nyolc modulját és a neuron hat állomását járja be. A `tests/guide.cjs` a régi és rövid címeket, tanári segítséget, szerepeket és a kicsomagolt indítót vizsgálja.
- A `tests/vision.cjs` a 73 tanári lépést, az élő rajzot, a QR tartalmát, az időzítőt és a 320, 390, illetve 1280 képpontos bejárásokat vizsgálja. A `--cpu` kikapcsolja a WebGL-t. A `tests/gestures.cjs` a mozdulatokat és a képernyőn maradó modellt ellenőrzi.
- Az óra gyorsított böngészőideje technikai ellenőrzés. A tanulók megoldási idejét, az olvashatóságot valódi készüléken és az osztály tempóját külön kell felmérni. Lásd az [UX-feltételeket](ux.md).
- A `node tools/vision-guide.cjs` a [kézirat](tananyag/oramenet.md) percjelzéseiből és a fejezetek jegyzeteiből készít nyomtatható lapot. A `python tools/lesson_qr.py` a QR-kódot állítja elő a `qrcode==8.2` könyvtárral. A `npm run build:three` helyben készíti a Three.js csomagot és a licencet.
- A ZIP ellenőrzött listából, rögzített sorrendben és időbélyegekkel készül, a program újraolvassa a bejegyzéseket. Az animációkról külön futásban készült képek eltérhetnek.

## GitHub Pages és GitHub Release

A kiadás a meglévő Asditus/AI_oktatas tároló main ágának gyökeréből történik. A verzió, a zárolt függőséglista, az oldalak, a dokumentáció és a jegyzék együtt változzon. Ellenőrizd a `git status -sb` és a `git diff --cached` eredményét. A normál index maradjon üres. A privát átadások, piszkozatok és a .work könyvtár nem részei a kiadásnak.

```powershell
$version = (Get-Content -Raw package.json | ConvertFrom-Json).version
$message = 'TeachAI és LearnAI óraverzió'
& ./tools/release.ps1 -Version $version -Message $message -BrowserTests -WhatIf
```

A `-WhatIf` helyi ellenőrzést végez. Engedélyezett publikáláskor ugyanez a parancs a kapcsoló nélkül fut. A szkript az HTTPS-es Git-hitelesítést vagy a folyamat GH_TOKEN változóját használja. Az elkülönített Git-indexből készített pontos kiadási fa és a kicsomagolt ZIP egyaránt tesztelendő. A szkript újraellenőrzi a változatlan állapotot, majd együtt küldi fel a main ágat és a verziócímkét. A Pages felépülése után ellenőrzi a nyilvános fájlok bájtjait és a megszüntetett címeket, végül feltölti a mellékletet. Félbeszakított feltöltésnél azonos verzióval, fájlokkal és üzenettel folytatható. Meglévő címkét ne írj felül.

```powershell
$env:TEACHAI_TEST_URL = 'https://asditus.github.io/AI_oktatas/'
node tests/site.cjs --live
node tests/vision.cjs
node tests/guide.cjs
$env:TEACHAI_TEST_URL = $null
```

Óra közben a kipróbált helyi START.html a tartalék. A QR-kód internetes cím, hálózat nélküli használathoz a foglalkozás előtt másold át a kicsomagolt mappát a használt eszközökre.
