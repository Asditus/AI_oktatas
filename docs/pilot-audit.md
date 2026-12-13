# Tanórai audit és döntések · v1.15.0

**2026. december 13.** A december 12-i tervet a közzétett v1.14.0-val, az eredeti [digitális neuronnal](https://asditus.github.io/AI_oktatas/LearnAI/#modul/jel-utja) és a v1.15.0 forrásával vetettük össze. A 2026. december 15-i cél egy tanár által vezetett, 30 perces kísérlet 11–12. évfolyamon. A diák tudja megindokolni, **mikor változik a jel, mikor változik a döntés és mikor tanul a gép**.

[Óravázlat és megoldások](pilot-ora.md) · [Előadói képernyő](https://asditus.github.io/AI_oktatas/TeachAI/#ora/indulas) · [Telefon](https://asditus.github.io/AI_oktatas/d/) · [UX-feltételek](ux.md) · [Ellenőrzési parancsok](kiadas.md)

## Kiindulás és következtetés

A [v1.14.0](https://github.com/Asditus/AI_oktatas/tree/v1.14.0) már ismerte a kilenc állomást, a helyi értékelést, a két szerepet és a tanulási algoritmust. A képeskönyvben azonban a tanuló magát az idegsejtet ingerelhette, a digitális kapcsolatokon változtathatta a súlyokat, a kísérlet pedig látható maradt olvasás közben. A korábbi órán a fő művelet többnyire egy külön vezérlő beállítása volt. A biológiai ábra és a számolási feladat szétvált. A mobilos teljesítést sokszor a helyes válasz megérintése jelentette. A különbség a tanuló által elvégezhető kísérletekben volt a legnagyobb.

**A lényegi változás** a mérés és az ellenpróba. A párok a gátlást megtartva indítják újra a jelet, két mérésből azonosítanak egy súlyt, majd olyan mintát keresnek, amelyen két addig tökéletes megoldás ellentmond egymásnak. A végén egy hibajavítás más példát el is ronthat. Ezek a jelenségek az órát vezető tanárnak konkrét alkalmat adnak arra, hogy indoklást kérjen.

## A terv 3. fejezete állomásonként

A percsávok a csatlakozást is tartalmazzák. A linkek a kivetítő megfelelő kísérletét nyitják meg. A telefonos feladatok közvetlenül elérhetők, nincs szintzár. A két nézet azonos kísérletet, külön állapotot használ.

| Állomás és idő | Mit kezel a diák vagy a tanár? | Mi igazolja a megértést? |
|---|---|---|
| [S00 · 0–2](https://asditus.github.io/AI_oktatas/TeachAI/#ora/indulas) | A képeskönyv térbeli agyát elforgatja, hálózatot és pontot választ. A QR nagyítható. | Megkülönbözteti a valós formát a kitalált kapcsolathálótól. Két percnél indul a közös feladat. |
| [S01 · 2–4](https://asditus.github.io/AI_oktatas/TeachAI/#ora/robot) | A2 és B2 gyümölcsöt indít az adagolón, átkapcsolja az optikai érzékelőt, figyeli a terelőt. | Azonos méretből ugyanaz a determinisztikus szabály nem adhat két külön döntést. A második program az új jel mellett a küszöböt is változtatja. |
| [S02 · 4–7](https://asditus.github.io/AI_oktatas/TeachAI/#ora/reflex) | Térbeli fej, váll, kar és elágazó jelút. A kéz érintése után külön megszakítja a felszálló és a mozgató ágat. | Megjósolja, melyik esetben mozdulhat el a kéz. A pályák leegyszerűsítettek. A megszakítás csak a modellen történik. |
| [S03 · 7–11 · A](https://asditus.github.io/AI_oktatas/TeachAI/#ora/idegsejt) | A rekonstruált piramissejt öt dendritvégét kapcsolja, követi az axont és a fogadó sejteket. A háromkapcsolós ötlet helyett öt hatás van, +3, +2, −2, +1, +2. | 5 → 3 → 5 az A+B, majd C, végül E bekapcsolásával. A C a végén is aktív. Az 5-ös küszöb szemléltető egység. Az állapotok elérése után indoklás következik. |
| [S04 · 11–16 · B](https://asditus.github.io/AI_oktatas/TeachAI/#ora/neuron) | A képeskönyv ötbemenetű neuronján a vezeték súlyát húzza. Változatlan súlyokkal végez két mérést, jósol, majd a kétágú robotkapun kísérletezik. | C kiesésével a pozitív kimenet 6-ról 4-re esik. C súlya 2, kétszeres jelre 8 várható. A maradék négy súly külön-külön ismeretlen. A robotnál a második súly −1-ről 0-ra állítva éppen eléri a küszöböt. |
| [S05 · 16–22 · C](https://asditus.github.io/AI_oktatas/TeachAI/#ora/valogato) | A térbeli döntési táblán a tárcsákat és a küszöbfalat mozgatja. Két mentett szabály között a gépen válthat, ugyanazt az új gyümölcsöt mindkettővel átküldheti. | A 4/6-ról 6/6-ra javítás után indokolja meg az Ú2 pont döntését. Két tökéletes szabály is adhat mást. Az eltérő címke bizonyíték az egyik szabály ellen. |
| [S06 · 22–25](https://asditus.github.io/AI_oktatas/TeachAI/#ora/tanulas) | A tanítópadon mintát léptet, mérőt választ, hibára ugrik, szüneteltet és rögzített szabállyal új mintát vizsgál. | Az első hiba után a két súly 0 és −3, T = 1. A hetedik példa után 3/6-ról 2/6-ra romlik a pontosság. A 19. kör hibamentes. 114 példa, 46 javítás, végül 3, 3 és T = 10. |
| [S07 · 25–27](https://asditus.github.io/AI_oktatas/TeachAI/#ora/halozat) | Átlós pontpárokat választ el a fallal, majd a kapukon a bemeneteket és a gátló kapcsolatot kapcsolja. | Az egyetlen határ legjobb eredménye 3/4. VAGY és gátló ÉS együtt mind a négy pontot megoldja. A kapuk nemlineárisak és itt kézzel beállítottak. |
| [S08 · 27–29 · Z](https://asditus.github.io/AI_oktatas/TeachAI/#ora/zaro) | A mérőpad kapcsolóin ellenőrzi a nulla súly, a rögzített paraméterek és az XOR következményeit. Három válasz és magyarázat. | Az első próbára helyes és a javított válasz külön számít. Kérj saját ellenpéldát is. |
| 29–30 | Összegzés, időtartalék. | „Szenzort cseréltünk, megváltozott a döntés. Bizonyítja ez a tanulást?” A diák azonos bemenetek mellett ellenőrizné a paramétereket. |

### Miért éppen ezek a számok?

A küszöbös kapu a `w₁x₁ + w₂x₂ ≥ T` feltétellel kapcsol be. Az eltolás `b = −T`. Külön eltolásállító ellentmondó visszajelzést okozhatna. Nulla súlyoknál a szabály állandó, a táblán nincs választóegyenes. A függőleges, vízszintes és pontosan határon levő esetek is a számításból következnek. A ReLU ettől eltérő, folytonos kimenetét külön jelenetrész mutatja.

A két súly −4 és 4, a küszöb −12 és 12 közötti egész. A [modellteszt](../tests/pilot-test.cjs) mind a 2025 beállítást ellenőrzi. **17 beállítás** osztályozza helyesen mind a hat tanítópéldát. A tervezett (3, 3) minta ezeket nem különíti el. Ezért az Ú2 helye (2, 2). Az 1 és 1 súlyhoz T = 4 esetén B, T = 5 esetén A tartozik, a gyári címke B. Az XOR-nál a terv félegész küszöbei helyett 1, 2 és 1 szerepelnek. Bináris bemeneten ugyanazt a négy választ adják.

## Mennyi idő alatt oldható meg?

| Mit mértünk? | Eredmény és korlát |
|---|---|
| v1.14.0, mobil, előre ismert megoldás | 11 célzott beavatkozás és 3 továbblépés. Egy gépi futásban a beavatkozások együtt kb. 0,28 másodpercig tartottak. |
| v1.15.0, 390×844, csökkentett mozgás | Az [ismert megoldás](../tests/learner.cjs) 5, 7, 4 és 5 lépésből állt. Az összesen 21 művelet egy mérésben 2,81 másodpercig tartott. A húzásokhoz a próba szándékosan kivárja az érintés végét. Navigáció, olvasás és gondolkodás nincs az időben. |
| Tanár és diák technikai útvonala | A [gyors próba](../tests/rehearsal.cjs) egyik futása 15,1 másodperc volt. A valós idejű változat két külön böngészőkörnyezetet használ, a tervezett percekig vár, ellenőrzi az órát és a visszatérést. |
| Tényleges óra | 7 perc bevezető és közös kísérlet, 15 perc A–C, 5 perc tanítás és XOR, 2 perc Z, 1 perc tartalék. A 17 telefonos percből 10 perc az önálló vagy páros próba. A többi idő a jóslaté, a feladat kiadásáé és a megbeszélésé. |

Az automatizált idők alsó szintű kezelési mérések. A két verzió között eltérnek a mozdulatok, így ezekből nem számítható nehézségi arány. A tanári órakeret az osztállyal még kipróbálandó. A megoldási időt az első érthető indoklásig, az elkészült párok arányát és a leggyakoribb téves magyarázatot érdemes feljegyezni. A [nyomtatható lap](oravezeto.pdf) és a [kézi összesítő](oravezeto.html) ezt segíti. A 16. percben kezdődjön el a válogatás, a 22. percben a tanítás. Csúszáskor az XOR rövidíthető, a hibajavítás és legalább egy zárókérdés maradjon meg.

## A december 12-i terv többi része

| Fejezet | Megvalósult vagy ellenőrzött | Nyitott rész |
|---|---|---|
| 0–1, A1–A3, B · kiindulás és eredeti szándék | Az eredeti [képeskönyvterv](TERV.md), a [modulok](MODULOK.md), az útvonalak és a mentés megmaradtak. A tényleges nyolc modul 48 perc, további 2 perc az eligazodás. A korábbi 43+2 perc a rövidebb neuronmodul idején volt érvényes. | A terv és a forrás mindenkori eltéréseit a tesztek mellett újra kell értékelni. A teljes beszélgetés és a helyi jegyzetek magánanyagok. |
| 2 · termékek | Külön név, ikon, címsor, szerep és hivatkozás. [TeachAI](https://asditus.github.io/AI_oktatas/TeachAI/) és [LearnAI](https://asditus.github.io/AI_oktatas/LearnAI/) egy Pages-projekten belül. A régi gyökér és a `lesson.html` megtartja a mélylinket. | Önálló domain vagy két külön projektcím, végleges LearnAI-jel. |
| 4 · élő használat | Szabad tanári vezérlés, visszaszámláló, öt visszaolvasott QR, rövid belépés, három feladat és a kilépő. Elkülönített helyi munkamenetek, visszaállítás, tárolási hiba esetén memóriabeli működés, kivetíthető offline csomag. | Nincs élő csoportszinkron, központi tipp- vagy hibastatisztika, távoli vezérlés. A terem hálózata és a hátsó sor olvashatósága helyszíni próba tárgya. |
| 5, 5.1 · önálló tanulás | A négy eredeti szint és a hatlépéses neuronmodul működik. Közös agy, idegsejt, jelábra, görgetés, számítás és [V01–V10](ux.md). | A hosszú neuronmodul bontása, a biológia → digitális neuron → hálózatok → nyelvi modellek sorrend külön tantervvé fejlesztése. A tanári és önálló kártyák közös adatsémája részleges. |
| 5.2–5.3 · ábrák és hang | Külön Visualize Studio-kísérlet és helyben csomagolt Three.js. Az eredeti agy és a két neuronábra saját megjelenítője megmaradt. | Összehasonlító mérés azonos tárggyal gyenge telefonon, magyar felolvasási próba és jóváhagyott hang. |
| 6–7 · munkafolyamat | Rövid, célzott tesztparancsok, JSON-mérések, verziózár, forrásjegyzék, kiadási fájllista és ellenőrzött ZIP. | Nincs jóváhagyott képi referencia minden nézethez, állandó távoli CI vagy kimért tokenmegtakarítás. |
| 8–9 · nyomon követés | Alább a döntések, külön [forrásjegyzék](sources.md) a biológiai egyszerűsítésekkel, matematikával és jogokkal. | A tantermi tapasztalatokat a következő változatnál össze kell vetni a célokkal. |

## Döntésnapló

| Jel | Döntés és következmény |
|---|---|
| D01 | A tanár szabadon léptet, az önálló diák szinteket old fel. A felületeket külön mappába tettük, hogy a két fajta haladás ne keveredjen. |
| D02 | Egy forrás és két belépő. A közös megjelenítők a `shared/` alatt vannak. A robotgépet S01 és S05 ugyanabból a geometriából építi. Az eltérő kísérletek külön állapotot kapnak. |
| D03 | TeachAI az eredeti jellel. LearnAI-nál a körben fekvő szabályos háromszög bal és alsó éle rajzol L alakot. Ez ideiglenes arculati döntés. |
| D04 | A `LessonContent.scenes` tárolja az azonosítót, címet, feladatot és időt. A `LessonSession` ellenőrzött műveletekből állítja vissza a helyi kísérletet. A LearnAI meglévő `CourseModule` rendszerét megőrizzük. |
| D05 | Az önálló úton megmaradt az időben lecsengő inger, a hat ellenőrzőpont és a Qwen-minta. Az órán ugyanaz az idegsejt külön, rögzített erősítő és gátló hatásokat kap, hogy a mérés megismételhető legyen. |
| D06 | A központi kérdés végig a gépi döntés. A reflex és az idegsejt jelutat magyaráz, a robot ugyanahhoz az ipari példához visz vissza. |
| D07 | Két jellemző, hat ismert minta, két új gyümölcs. Az állapot szerinti pontozás bármely hibátlan szabályt elfogad. A második szabály összevetése és a megkülönböztető minta indoklása mélyíti a feladatot. |
| D08 | A [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) statikus. A projektben nincs közös eredményfogadó, az iskolai hálózaton nem igazolt a telefonok kapcsolata a tanári géppel. A mostani órán kézi összesítés van. Új szolgáltatást és tanulói adatküldést nem kapcsoltunk be. |
| D09 | A fájlokat alkalmazások, közös elemek, források, tesztek és eszközök szerint rendeztük. A régi linkeket átirányítás őrzi. Teljes keretrendszercsere túl sok működő útvonalat érintett volna egyszerre. |
| D10 | A képeskönyv vizuális szabályait kiterjesztettük a teljes órára. A modellek adatváltozásra reagálnak, a feladatot a tárgyon lehet elvégezni. A csökkentett mozgás és a WebGL nélküli út külön tesztet kapott. |
| D11 | A reprodukálható műveleteket a [kiadási leírás](kiadas.md) és futtatható programok rögzítik. A fogalmi helyességről, az olvashatóságról és a kiadásról külön kell dönteni. |
| D12 | A Visualize Studio v3.2 kísérletében négy sablonteszt sikerült. A generált gép általános alkatrészekből állt, a Windows-meghajtók közötti modulútvonal az összeállításkor hibát adott. Az önálló lejátszó helyett a közös kártyákat és a feladat állapotával közvetlenül vezérelt helyi Three.js elemeket választottuk. A kísérlet nem alkalmas a két módszer sebességének rangsorolására. |
| D13 | Magyar hang később, a kiejtés, szünetek, vezérlés és felhasználási feltételek ellenőrzésével. A keddi órát a tanár vezeti. |
| D14 | A 45 perc eredeti tervezési cél. A LearnAI-ban megmaradt a saját tempó. A 30 perces tanórába a hosszú képeskönyv külön témái nem kerültek át. |

## Kiadás előtti próba

A 2026. december 13-i második, hálózat nélküli ellenőrzés 1800,485 másodperc alatt ért végig a kilenc állomáson. A visszaszámláló 00:00-t mutatott. A 1366×768-as tanári és a 390×844-es diákablak párhuzamosan futott. A mobilos görgetéshez közös irányfelismerést kapott az agy, a két neuronábra, a Qwen és a tanórai műszerek. Korábban egy függőleges mozdulat az oldal görgetése előtt a kamerát is megdöntötte. A javítás ellenőrzése 320 és 390 képponton, WebGL-lel és anélkül is sikerült.

A [két diákot kezelő böngészőpróba](../tests/classroom.cjs) Chromiumban és WebKitben is végigment. A teszt a lapozó hivatkozást a kártya végéig görgetve érinti meg. A végleges alkalmazás 144 normál és 36 szoftveres elrendezési mérése hibamentes. A telefonok képernyőméretét és az érintést a tesztgép emulálta.

## Következő lépések fontossági sorrendben

1. **Az óra előtt.** A tényleges kivetítőn és két különböző telefonon nyisd meg a QR-eket, a megoldást és a visszatérést. Ellenőrizd a kontrasztot a terem végéből. Legyen meg helyben a ZIP és papíron az óravezető. Az óra előtti utolsó változtatás csak bizonyított akadályt javítson.
2. **Az órán és utána.** Mérd az A–B–C időt és az indoklások minőségét külön. Ha a két mérésből túl lassú a súly azonosítása, a B elejét közös mérésként érdemes kipróbálni. A két különböző szabály ellenpróbáját őrizd meg.
3. **Termékdöntés.** A végleges LearnAI-jel és a két önálló cím külön jóváhagyható. Az élő összesítéshez előbb tisztázni kell, milyen csoportszintű adat alapján változtatna a tanár a tempón. Szükséges a választott tárolás, hozzáférés és törlés intézményi egyeztetése. Ezután külön próbálható a tanári jogosultság, az ismételt esemény, a megszakadás és a visszacsatlakozás.
4. **Tartós fejlesztés.** A LearnAI első modulját rövidebb önálló egységekre bontani, régi mentésből is folytatható módon. Ezután közös jelenetleírás, jóváhagyott képi referenciák, távoli tesztelés, végül választható magyar narráció következhet.
