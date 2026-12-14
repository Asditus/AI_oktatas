# TeachAI · A digitális neuron

A 2026. december 15-i foglalkozáshoz a [tanári leirat](tananyag/oramenet.md) határozza meg a tartalmat és a sorrendet. Ez váltja fel a kilenc azonos állomás tervét. A három átadandó anyag a leirat, a [vetítés](../TeachAI/index.html) és a [telefonos oldal](../d/index.html). Az önálló LearnAI képeskönyv ettől független.

## Forgatókönyv és elfogadás

| Perc | A tanár szóközzel léptet | A diák a tanár jelzésére |
|---|---|---|
| 0–5 | Kettes, QR, levélválogatás, nagyítás, a szürke pixel magyarázata, hibátlan rács | Belép, majd három hibát javít a 12 × 12 képponton. |
| 5–7 | Különféle négyesek, tíz rekesz, eltérő kettesek | A vászonra figyel. |
| 7–10 | Agy, sejtrészek, lassított ingerület | Agyból sejtig nagyít, egyszer, majd gyorsan ingerli a C dendritvéget. |
| 10–13 | Öt bemenet, háromféle súly, összeg, ReLU | Kiválasztja a zajos érzékelőt, súlyt állít és három jellel ellenőriz. |
| 13–17 | A 8. sor két képpontja, két él, közös kimenet, vonal és pontszámok | Leteszi a telefont, megjósolja a változásokat. |
| 17–21 | Két tanítópélda, hibafelület, lejtő, visszaterjesztés | Megmutatja, merre indulna. |
| 21–26 | A tanult 64 → 24 → 10 háló, külön teszt, élő rajz | Szabadon rajzol és figyeli a három legerősebb tippet. |

A 4 perc tartalék a belépésé, válaszoké és váltásoké. A rajz legkésőbb a 25. percben nyitható közvetlenül. A tanári navigáció visszafelé és fejezetenként is működjön. A tanulók a saját tempójukban kísérletezhetnek. A továbbhaladás nincs sikerhez kötve. Nincs regisztráció vagy eszközök közti állapotátvitel. A rajz és a háló kiértékelése helyben marad.

## Megvalósítás és ellenőrzés

1. A kézirat, a két külön útvonal, a közös képpontadatok és modell rögzítése.
2. Telefonos interakciók, térbeli modellek és valódi rajzolás. Ugyanezek az adatok jelenjenek meg a tanári példákban.
3. Vetíthető jelenetek, lépésenkénti felfedés és a kézi példa világos elválasztása a tanított hálótól.
4. Számítások, érintés, billentyűzet, vetítő, kis telefon, QR és offline indítás próbája. A tanár és a diák egymástól függetlenül érjen a rajzhoz. A rajz maradjon a képernyőn.

---

## LearnAI · Az eredeti képeskönyv terve (archív)

Önálló magyar tanóra gimnazistáknak. A célidő 45 perc, nincs időzár. A megértést új példák ellenőrzik. Az alapút nem igényel előzetes matematikát, regisztrációt, tanárt vagy élő modellhívást.

A tananyag nyolc önálló modulra épül. A 3D-s agyat a modultérkép követi. A térképen az azonos szintű, megnyitott modulok szabad sorrendben járhatók be. Az egyes modulok részletes története, értékelése, időkerete és közös sablonja a [MODULOK.md](MODULOK.md) fájlban szerepel.

## Vízió: interaktív képeskönyv

A teljes digitális oktatási anyag egy interaktív képeskönyv. Egyesíti a digitális enciklopédia, a játék és a teszt szerepét. A tanuló képeken és szemléletes magyarázatokon keresztül fedez fel egy izgalmas témát, játékos kísérletekben saját maga próbálhatja ki, hogyan működik, majd tesztfeladatokkal ellenőrizheti, mit értett meg. A cél, hogy a tanulás izgalmas, interaktív és kézzelfogható élmény legyen.

## Megvalósítás

1. Verziózott terv és forrásadatok. Valódi tokenazonosítók előre kiszámítva. A kismodellek és a szimulációk elkülönítése.
2. Statikus HTML, CSS és JavaScript. Relatív útvonalak, helyi képek, közvetlenül megnyitható kezdőlap. Modulonként görgethető nézet, szintenként szabad navigáció, modulonként mentett állapot.
3. Közös feladatmotor. Rávezetés, javítás és magyarázat. A teljesítés feltétele a kísérlet és a helyes válaszok. A szabad tipp és a sorsolás eredménye pont nélküli kísérlet.
4. Kísérletek és záróteszt. Kizárólag helyi értékelés. A korábbi eredmény megőrzése újratöltéskor, megerősített törlés közös géphez.
5. Kiadás előtt modelltesztek és böngészőpróba. Keskeny kijelző, billentyűzet, csökkentett mozgás, mentés, hibás és jó válaszok, hiányzó forrás. Git-címke és Pages ellenőrzés.

## Diákokkal ellenőrizendő

Mérjük meg témánként az önálló végigjárás idejét. Kérdezzük meg, melyik kísérletben változtak a súlyok, és miért nem igazságmérő egy token esélye. A tervezett időket és a segítségeket ezek alapján lehet finomítani.
