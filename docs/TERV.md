# TeachAI fejlesztési és oktatási terv

> **Az eredeti feladat és termékvízió.** Az önálló tananyag ma LearnAI néven érhető el. Az alábbi 45 perc a kezdeti célidő. A jelenlegi [állapot és fejlesztési sorrend](valtozasok.md) és a [30 perces tanóra](tananyag/oramenet.md) külön követhető.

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
