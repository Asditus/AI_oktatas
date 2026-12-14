# TeachAI modulok

> **Történeti terv, v1.4.0.** Az önálló könyv jelenlegi neve LearnAI. A digitális neuron bővítése óta 48 percnyi modul és 2 perc váltás a tervezett idő. Az élő, 30 perces foglalkozáshoz lásd az [óravázlatot](tananyag/oramenet.md).

A magyar nyelvű, önálló tanóra célideje 45 perc. A modulok egy iskolai fesztivál különálló helyzeteiből indulnak. Mindegyikben szerepel a szükséges előzmény, adat és fogalom. A szinten belül szabad a sorrend. A következő szintet az előző szint összes alapmodulja nyitja.

## Megvalósított

A v1.4.0 mind a nyolc modult tartalmazza. A modultérkép, a szintzár, a kártyaanimáció és a helyi haladásmentés működik. A korábbi kiadásból az alábbi kísérleteket és értékelési elemeket vettük át.

| Meglévő kísérlet | Új helye |
|---|---|
| Torta és mikrofon, változó folytatási esélyek | Tippeld meg a folytatást |
| Három ötpontos réteg, forgatható Qwen | A digitális neuron modul lenyitható folytatása |
| A Qwen szövegdarabjai és azonosítói | Szövegből darabok |
| Mondatépítés és súlyozott sorsolás | Mit lát a modell? |
| Kismodellel végzett tanítás és használat rögzített súlyokkal | A modell tanul |
| Luca üzenete és az állítások ellenőrzése | Jól hangzik. Igaz is? |
| Változó buszbeosztás és csatolt forrás | Add oda a hiányzó információt! |
| Automatikus ellenőrzés, visszajelzés, helyi mentés | A közös modulsablon része |

A forgatható agy a kezdőképernyő vizuális bevezetője.

## Megvalósítandó

A következő feladat a diákpróba. A mérésből modulonként kiderül, mennyi időt igényel az eligazodás, a kísérlet és a hibás válasz javítása.

Az alábbi, jóváhagyott kiadási terv megvalósult a v1.4.0-ban. A modulokra 43, az eligazodásra és váltásokra 2 perc jut.

| Szint, perc | Modul és cél | Kísérlet | Automatikus ellenőrzés |
|---|---|---|---|
| 1 · 7 | **A digitális neuron**. Ingerlés és tüzelés, majd súlyozott összeg. | Forgatható, feliratozott emberi idegsejt-rekonstrukció közvetlenül ingerelhető dendritvégekkel és két axonággal. Ezután öt állítható súly és egy animált kimenet a digitális neuronon. | A fogadó idegsejt tüzelési küszöbe, valamint a nulla bemenet és nulla súly különbsége. |
| 1 · 4 | **Tippeld meg a folytatást**. Az előzmény befolyásolja az esélyeket. | Tipp két helyzetben, majd az esélyek összevetése. | A helyzethez illő folytatás és a döntő részlet kiválasztása. |
| 1 · 4 | **Szövegből darabok**. A token és azonosító szerepe. | Két szó Qwen-tokenjeinek és azonosítóinak felfedése. | Hasonló magyar szónál a darabolás felkutatása. |
| 2 · 6 | **A modell tanul**. Tanításkor súlyok alakulnak, válaszadáskor a meglévő súlyokkal számolunk. | Letakart példák, azonos kérdés változó súlyokkal, majd új előzmény rögzített súlyokkal. | Mi változott az adott kísérletben? Miért használható a megadott név? |
| 2 · 5 | **Mit lát a modell?**. Kontextusablak, figyelem, tokenenkénti válaszadás. | A régi üzenet kicsúszik, emlékeztető visszahozza. Legesélyesebb token és sorsolás összevetése. | Melyik részlet fér be, és miért válhat el két válasz azonos előzményből? |
| 3 · 4 | **Jól hangzik. Igaz is?**. A hihetőség és a bizonyítottság különbsége. | Luca beszámolója és a chatbot állításai. | Alátámasztott, cáfolt és a forrás alapján eldönthetetlen állítás. |
| 3 · 6 | **Add oda a hiányzó információt!**. Melléklet és keresőeszköz. | Saját buszbeosztás, oda nem illő melléklet, frissített dokumentum, rögzített keresési találatok. | Forrássor igazolása, megfelelő keresési találat és idézet kiválasztása. |
| 4 · 7 | **Mehet a plakátra?**. Önálló forrásellenőrzés. | Kitalált ajánló, régi plakát, friss hivatalos közlemény és hiányzó adat. | Hivatkozott sor kiválasztása, javítás, közzététel vagy további forrás kérése. |

## Tervezett

- **Miből tanult?** Két eltérő összetételű tanítóhalmazból két kismodell indul. Ugyanazon a próbahelyzeten látszik az adatválasztás hatása.
- **Hogyan adj jó feladatot?** A diák ugyanahhoz a célhoz különböző háttéradatokat és kimeneti kéréseket tesztel.
- **Mit adj át a chatbotnak?** Egy dokumentumból kiválasztja a feladathoz szükséges adatokat, és felismeri a szükségtelen személyes részleteket.

Ezek külön bővítések. A moduldefiníció `required: false` jelölése mellett a készültségük nem feltétele a szintlépésnek.

## Hiányosságok

- **Időmérés diákokkal.** A 45 perc tervezett érték. A kipróbálásnak az eligazodás, a kísérletek és a téves válaszok utáni javítás idejét is mérnie kell.
- **A figyelmi mechanizmus mélysége.** A példa megmutatja a meglévő előzmények szerepét. A valódi modellen belüli figyelmi súlyok vizsgálata külön bővítés.
- **A tanítóadatok lefedettsége és torzítása.** A súlykísérlet egy kis kitalált halmazzal működik. Az adatválasztás következményeit a tervezett külön modul vizsgálná.
- **A források változatossága.** A rögzített keresési példákban követhető a bizonyíték. A nyílt internetes keresés változó eredményei és több független forrás ütköztetése további gyakorlat lehet.
- **Helyi mentés.** A jelenlegi mentés böngészőhöz kötött. Több eszköz közötti folytatáshoz külön megoldásra lenne szükség.

## Modulsablon

A `CourseModule` osztály egy önálló modul meghatározása. Egy példányban a cím, a cél és a sorrend mellett megadható a saját kísérlet, a kezdőállapot, a teljesítés feltétele és az ellenőrző kérdések listája. A keret egységesen rajzolja a kártyát, a modul fejlécét és a lezárást. Egy új modulhoz ezeket a részeket a példány paramétereivel adjuk meg.

| Mező | Szerep |
|---|---|
| `id`, `level`, `required` | Stabil azonosító, szint, szerep az alapútvonalon. |
| `title`, `minutes`, `summary`, `intro` | Kártya és a modul önálló indítása. |
| `initial()`, `activity(state)`, `handle(state, action, value)` | Saját kezdőállapot, interaktív tartalom és műveletek. A művelet visszaadhat `msg` státuszüzenetet és `after` fókuszcélt. |
| `checks`, `ready(state)`, `missing` | Kérdésazonosítók, a kísérlet feltétele, útmutató elakadáskor. |
| `takeaway` | Az élményből levonható rövid következtetés. |

A tartalom szerkezete **helyzet → kipróbálás → megfigyelés → ellenőrzés → lezárás**. Az automatikus értékelés megjelölhető választ vagy igazolható műveletet fogad el. Minden kérdéshez helyes válasz, tipp és magyarázat tartozik. A diák a teljesítési feltételek után a **Befejezem a modult** gombbal zárja le a feladatot. Ekkor a kezdőképernyő modulkártyáihoz kerül vissza. Visszalépéskor a félbehagyott munka is megmarad.

A haladás modulazonosítónként tárolódik. Régebbi haladásból a változatlan kísérletek és kérdések átvehetők. Az új feladatok teljesítését saját állapot jelzi. A szintzár szabálya ugyanaz a kártyán és közvetlen hivatkozás megnyitásakor. Csökkentett mozgás beállításakor a kártya azonnal megnyitja a modult.

Új modulhoz adj a `modules` listához egy `new CourseModule({…})` példányt. Adj neki egyedi, tartós azonosítót, írd meg a kísérlet nézetét és műveleteit, majd add meg az értékelt kérdéseket a `questions.js` fájlban. Ellenőrizd, hogy friss böngészőállapotból is megkap-e a diák minden szükséges adatot. Ezután járd végig a modult egy jó és egy hibás válasszal, és próbáld ki a félbehagyást, illetve a lezárást.
