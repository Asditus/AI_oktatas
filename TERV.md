# Mi jön ezután? – fejlesztési és oktatási terv

Önálló magyar tanóra gimnazistáknak. A célidő 45 perc, nincs időzár. A megértést új példák ellenőrzik. Az alapút nem igényel előzetes matematikát, regisztrációt, tanárt vagy élő modellhívást.

| Perc | Kísérlet | Elvárt következtetés és ellenőrzés |
|---|---|---|
| 0–5 | Agyból háló, torta és mikrofon, azonos három folytatás | Az előzmény változtat a várakozáson. Saját tipp pont nélkül, párosítás és közös jel azonosítása. |
| 5–12 | Hangkeverő három bemenettel, kapcsolatok, Qwen 24 blokkja | Súly és jel elkülönítése. Egy hatás kiiktatása több próbaértéken, másik megfordítása, blokkok összevetése. |
| 12–19 | Szöveg, tokenek, azonosítók. Válasz építése és mintavétel | A token nem feltétlenül szó. Az új darab is a következő lépés előzménye. |
| 19–28 | Előtanítás letakart célokkal, majd használat rögzített súlyokkal | Ugyanaz a bemenet különböző súlyokkal, majd különböző bemenet azonos súlyokkal. Mindkettő értelmezése. |
| 28–33 | Luca üzenete, állítások besorolása | Várható és igaz különbsége. Cáfolat és információhiány elkülönítése. |
| 33–40 | Saját buszbeosztás, dokumentum csatolása és cseréje | Új adat használata tanítás nélkül. A megfelelő forrássor és verzió kiválasztása. |
| 40–45 | Hat új helyzet, eredmény témánként | Első önálló válasz elkülönítése a javítástól és segítségtől. Új gyakorlópélda és visszalépés. |

## Megvalósítás

1. Verziózott terv és forrásadatok. Valódi tokenazonosítók előre kiszámítva. A kismodellek és a szimulációk elkülönítése.
2. Statikus HTML, CSS és JavaScript. Relatív útvonalak, helyi képek, közvetlenül megnyitható kezdőlap. Fejezetenként görgethető nézet, szabad navigáció, mentett állapot.
3. Közös feladatmotor. Rávezetés, javítás és magyarázat. A saját tipp és a véletlen húzás nem értékelt. Egy fejezet teljesítését a kísérletek és a feladatok együtt jelzik.
4. Kísérletek és záróteszt. Kizárólag helyi értékelés. A korábbi eredmény megőrzése újratöltéskor, megerősített törlés közös géphez.
5. Kiadás előtt modelltesztek és böngészőpróba. Keskeny kijelző, billentyűzet, csökkentett mozgás, mentés, hibás és jó válaszok, hiányzó forrás. Git-címke és Pages ellenőrzés.

## Diákokkal ellenőrizendő

Mérjük meg témánként az önálló végigjárás idejét. Kérdezzük meg, melyik kísérletben változtak a súlyok, és miért nem igazságmérő egy token esélye. A tervezett időket és a segítségeket ezek alapján lehet finomítani.
