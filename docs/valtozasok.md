# Kiadások és döntések

## v2.2.0 · A képponttól a tanuló hálóig, 2026. december 14.

- A diák ugyanazt a kézírásmintát kapja meg, mint a vetítőn. A javítás közben előhívhatja az eredeti képet. Egy ép szürke pixelből mintát véve egymás mellett látja a tollnyom kivágását, a színt és az intenzitást.
- Az agytól a sejthálózathoz vezető nagyítás követi az ujjak távolságát. A fény a szomszédos sejt végződésétől a kiválasztott dendritig, majd annak ágain a sejttesthez fut. A C ingerlésekor az összhatás időgörbéje megőrzi az egyes koppintások nyomát és megjelöli a küszöb elérését.
- A hibás érzékelőt az utolsó nyolc mérésből lehet azonosítani. A görbe és az azonos betűjű bemenet ugyanazt az ágat választja ki. A súly módosításával a diák a modellen követheti a szorzatot, majd három bemenettel kipróbálhatja a beállítást.
- A tanár szabadon végighúzhatja a közös bemeneti párt a nyolcadik soron. A két élérzékelő, a következő réteg és az eredménykép ugyanazt a pozíciót követi. A hibafelületen a pont mozgatása mindkét súlyt beállítja. A magasság és a kijelzett hiba a két tényleges eltérés négyzetének átlaga.
- A kísérleteket a meglévő tanári lépésekbe illesztettük, hogy az osztály tippjét külön feladat vagy új diaváltás nélkül lehessen kipróbálni. A vetítés a következő lépésen visszatér a kézirat példájához.

## v2.1.0 · A digitális neuron, 2026. december 14.

- A [kiegészített kézirat](tananyag/oramenet.md) lett az óra alapja. A vetítés hét fejezete 73 rövid lépésből áll. Az időt a tanár osztja be, a fejezetmenü és az R gyorsbillentyű védi a rajzolásra szánt időt.
- A [telefon](../d/index.html) külön oldal. Négy alkalommal kérünk beavatkozást. A belenagyítás és az ingerlés egyetlen feladat, hogy a sejtet a diák ugyanabban a folyamatban érje el. A javítás és a zajpróba elakadáskor átugorható.
- A kettes képpontjai vezérlik a bemutatott élérzékelőket. A vonás pontozása kézi példa. A tanításból három eredeti, 32 képes csoportot rögzítettünk a magyarázathoz. Az újratanítás az eredeti `digits.js` fájlt adta.
- Az óra szabad rajzzal zárul. A vetítő a teljes 64 → 24 → 10 folyamatot, a mobil a rajzot, a tintaarányokat és a három legerősebb tippet mutatja. A korábbi téves minta és a nyelvi modell kitekintése kikerült az órából. A LearnAI továbbra is önállóan járható be.
- A kiadási jegyzék, a nyomtatott lap és az offline csomag az új sorrendet követi. A [mérési és használati feltételek](ux.md) külön rögzítik, mi ellenőrizhető böngészőben és mihez kell tantermi próba.

## v2.0.0 · A tollvonástól a felismerésig

- A nyitó kettes, a mozgó szűrő és a beköthető háló közös képet használ. A 12 × 12 mezőn látható világosodás és sötétedés miatt érthetőbb a két ellentétes súlypár.
- A tanóra önálló nagyítós agymodellt kapott. Megmaradt a dendrit ingerlése és a saját rajz helyi felismerése. A digitális neuron stabilitását három zajpróba méri.
- A hibafelületen a kézi próba után azonos rajtról lehet lépésméretet választani. A Qwen két rögzített számsora megmutatja, hogyan számít az előzmény.
- A telefonos nyíl a megoldás után nyílik meg, az állomáslista szabadon használható. A tanári óravezető és a [percterv](tananyag/oramenet.md) ugyanazokat a feladatokat követi.

## v1.17.0 · Két alkalmazás, egy tanóra

- A [főcím](https://asditus.github.io/AI_oktatas/) a tanári órát, a [rövid diákcím](https://asditus.github.io/AI_oktatas/d/) a telefonos feladatokat nyitja. A [LearnAI](https://asditus.github.io/AI_oktatas/LearnAI/) önálló maradt. A korábbi képeskönyv mélyhivatkozásai tovább működnek.
- A gyümölcsválogató és a hozzá tartozó régi segédletek kikerültek a Pages oldalról és az új offline kiadásból. A teljes forrás a `v1.16.0` Git-címkén megmaradt. Az eredeti kód egy külön könyvtárban visszanyerhető a `git archive v1.16.0 --format=zip --output=forras.zip` paranccsal. A korábbi címkék és kiadási archívumok változatlanok.
- Telefonon a modell a szöveg fölött marad. A felismerés saját rajzzal indul, a javítás külön művelet. A tanítás az előző lépéshez méri a javulást. A QR-kód a rövid címre mutat.
- A kiadási tesztek az aktuális óra útvonalait, a rajzot, a mérési eredményeket és a visszavont webcímeket ellenőrzik. A régi kísérlethez tartozó tesztek a forrásával együtt a korábbi címkén találhatók.

## v1.16.0 · A kézírásóra első kiadása

Kilenc állomás, közös tanári és tanulói kísérletek, újratanítható számjegyolvasó, oktatási célú veszteségfelület és egyoldalas óravezető. A használati próba feltárta, hogy az állomások egy része a modellek kipróbálása nélkül is teljesíthető volt.
