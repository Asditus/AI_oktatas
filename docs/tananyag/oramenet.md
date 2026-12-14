# A digitális neuron – Hogyan olvassa el a gép a kézírásodat?

**Interaktív foglalkozás · 11–12. évfolyam · 30 perc**

*A behúzott részek a vetítés és a telefonos játékok tervezett menetét jelzik. A vetítést a szóközzel léptetem. A diákok a saját telefonjukon játszanak, és a jelzésemre haladnak tovább.*

*A percjelzések 26 percnyi programot mutatnak. A fennmaradó 4 percet a csatlakozásra, a válaszokra és a váltásokra tartom fenn. Legkésőbb a 25. percben megnyitjuk a számjegyfelismerőt. Ha hamarabb odaérünk, több idő marad a saját kísérletezésre.*

## 0–5. perc · A postán

> **Vetítés**
>
> Egy nagy, kézzel írt kettes mellett megjelenik a QR-kód, alatta a rövid webcím.

Sziasztok!

A következő fél órában a modern mesterséges intelligencia egyik alapötletéről, a digitális neuronról szeretnék mesélni. A végére pedig ki is próbáljuk, hogy egy ilyen neuronokból összerakott háló el tudja-e olvasni a kézírásotokat.

Nos, ez egy kicsit rendhagyó foglalkozás lesz, szóval arra szeretnélek kérni benneteket, hogy vegyétek elő a telefonotokat, és szkenneljétek be a képernyőn látható QR-kódot!

> **Telefon**
>
> A diákfelületen ugyanaz a kettes látszik nagyban. Aki már bent van, ezen a képen marad. Ha valakinél nem nyílik meg, a padtársával közösen is játszhat.

Na, sikerült? Ti is egy kettest láttok a képernyőn, igaz?

Képzeljük el, hogy a postán dolgozunk, és egész nap az a feladatunk, hogy irányítószám alapján szétválogassuk a leveleket.

> **Vetítés**
>
> Beszéd közben 10–15, különböző kézírással megcímzett boríték fényképe váltja egymást pár másodpercenként. Egy boríték a vászon körülbelül 80%-át tölti ki. Az utolsón az irányítószám első számjegye a már látott kettes.

Baromi unalmas munka, igaz? Milyen kényelmes volna, ha ezt egy számítógép csinálná meg helyettünk!

Csakhogy ehhez a számítógépnek el kellene olvasnia az irányítószámot. Vegyük most csak az első számjegyet!

> **Vetítés**
>
> A boríték felfelé gördül. A kettes középen marad, és kitölti a vásznat.

Mi rögtön rávágtuk, hogy kettes. De honnan tudja ezt megmondani a számítógép?

### Mit lát a számítógép?

> **Vetítés**
>
> Folyamatosan belenagyítok a tollvonás szélébe. Először a négyzetes képpontok látszanak, majd mindegyiken megjelenik a hozzá tartozó szám.

A számítógép számára ez a kép tulajdonképpen egy halom szám. Ezek a kis négyzetek az úgynevezett pixelek, magyarul képpontok.

Ennél a nyolcbites, szürkeárnyalatos képnél minden képponthoz egy 0 és 255 közötti szám tartozik. Ez a képpont intenzitása. A 0 a fekete, a 255 a fehér, a kettő között pedig ott vannak a szürke különböző árnyalatai.

De hogyha én egy fehér papírra egy fekete tollal írtam, akkor mégis honnan a fenéből kerültek ide szürke pixelek?

> **Vetítés**
>
> Egy szürke mező kerete a helyén marad. Alatta feltűnik az eredeti tollvonás, amely a mezőnek csak egy részét fedi. Szóközre a mező újra egyszínű lesz.

Hát itt van egy kis fekete is, meg egy kis fehér is. Nekünk pedig ezt az egész négyzetet egyetlen számmal kell jellemeznünk. Így lesz belőle szürke.

A képpontok számával adjuk meg a felbontást is. Egy 48 megapixeles kameránál például 48 millió képpontról beszélünk. A Full HD kijelzőn pedig 1920 képpont van egymás mellett és 1080 egymás alatt.

### Telefonos játék – Javítsátok ki a kettest!

Na most, a telefonotokon ugyanez a kettes mindössze 12 × 12 pixelből, azaz 144 képpontból áll. Három helyen elrontottam. Kérlek benneteket, hogy javítsátok ki!

Egy koppintással felveszitek egy képpont színét, dupla koppintással pedig oda tudjátok festeni, ahová szeretnétek. Arra vigyázzatok, hogy én csak hármat rontottam el, ti többet is el tudtok!

> **Telefon · 45–60 másodperc**
>
> A hibátlan kettes a vásznon marad. A telefonon a tábla egy ujjal forgatható, két ujjal nagyítható. Két helyen hiányzik a fekete vonal egy darabja, a fehér háttérre pedig került egy fekete folt. A hibákat vékony keret jelöli.
>
> Bármelyik pixelből lehet mintát venni, és bármelyik átfesthető. A „Pixelhiba” felirat mellett látszik a hibák száma, a kiválasztott szín és az intenzitása. Ha mind a 144 érték a helyén van, a háttér zöldre vált, és megjelenik a „Kész” felirat. A „Tovább” gomb befejezetlen képnél is működik.

Ki látta már a javítás előtt is, hogy ez egy kettes?

Gondolom, nagyjából mindenki. Pedig a hibás képen három szám is más volt. Hogy lehetne elérni, hogy a számítógép is mind a kettőt kettesnek olvassa?

## 5–7. perc · Tíz rekesz

A feladat pontosan a következő. Van egy képünk egy számjegyről, és van tíz rekeszünk, nullától kilencig megszámozva. El kell döntenünk, hogy a kép melyik rekeszbe kerüljön. Ezt a besorolást hívják klasszifikációnak.

Ez azért érdekes, mert ez is egy négyes…

> **Vetítés**
>
> Megjelenik az első kézzel írt négyes. A következő példányok mindig az előző mellé kerülnek.

…de ez is egy négyes…

> Egy másik, zárt háromszögű négyes.

…sőt, még ez is az.

> Egy nyitott tetejű, hosszú függőleges szárú négyes.

Erről a macskakaparásról nem is beszélve.

> A negyedik négyes egyetlen firka. Utána különböző méretű és dőlésű egyesek, talpas és hurkos kettesek jelennek meg. A számjegyek a megfelelő rekeszekbe rendeződnek. Két nagyon különböző kettest kiemelek, azonos méretű rácsra bontom őket, és felvillantom az eltérő képpontokat.

Eszünkbe juthatna egy rettenetesen egyszerű megoldás. Lefényképezünk egy kettest, eltároljuk a számítógépben, és amikor érkezik egy újabb kép, megnézzük, hogy megegyezik-e vele.

Csakhogy nézzétek meg, hány helyen különbözik ez a két kettes! Én még a sajátomat se tudnám kétszer pontosan ugyanúgy leírni, akármennyire igyekeznék.

Valahogy tehát azt kellene megtalálnunk, hogy **mi az, ami ezekben a kettesekben közös.**

Mi emberek ebben egész jók vagyunk. Valahogy megtanultuk. De mivel csináljuk ezt?

> **Megvárok egy választ.** Ha valaki azt mondja, hogy a szemünkkel, visszakérdezek. „Rendben, a szemünkkel látjuk. De mivel ismerjük fel?”

Az agyunkkal. Na, akkor nézzük meg, hogy ez hogyan működik!

## 7–10. perc · Az agytól egyetlen idegsejtig

> **Vetítés**
>
> A számjegyek helyén megjelenik a lassan forgó agymodell. Egymással kapcsolatban álló területek lágyan felvillannak. A fények az együttműködést szemléltetik.

Most lépjetek tovább a telefonotokon, és nagyítsatok bele az agyba, amíg csak tudtok!

> **Telefon · 20–30 másodperc**
>
> Az agy a telefonon magától nem forog. Egy ujjal körbeforgatható, két ujjal nagyítható. A felszínhez közeledve feltárul az egymáshoz kapcsolódó, elágazó idegsejtek térbeli hálózata. Fényjelek haladnak egyik sejttől a másikig.
>
> Tovább nagyítva egyetlen sejt marad élesen a kép közepén. A környező sejtek elhalványulnak, a kapcsolódási pontok láthatók maradnak. Ugyanezt a sejtet lehet majd ingerelni.

Nos, mit látunk? Amikor felismertétek azt a kettest, rengeteg ilyen, egymással összekapcsolt idegsejt dolgozott együtt. Nézzünk meg közülük egyet!

> **Vetítés**
>
> Ugyanaz a sejt jelenik meg nagyban. A részek neve akkor kerül a helyére, amikor rájuk mutatok.

Ez az emberi idegsejt, vagy más néven neuron. Itt a sejttest, benne a sejtmag. Ezeket az elágazó nyúlványokat dendriteknek nevezzük. Tekinthetjük őket a sejt bemeneteinek, ezeken keresztül kap jeleket más idegsejtektől.

Ez a hosszú nyúlvány az axon, az idegsejt kimenete. Ezen keresztül tud jelet küldeni például egy másik idegsejt dendritjéhez.

Érintsétek meg egyszer a C betűvel jelölt dendritvéget! Figyeljétek azt a kis jelzőt a sejt mellett!

> **Várok néhány másodpercet**, amíg a jelző visszaáll.

Történt valami? Egy kicsit megváltozott a feszültség, aztán szépen vissza is állt.

Most próbáljátok meg ugyanezt egymás után többször, jó gyorsan!

> **Telefon · 20–30 másodperc**
>
> Érintéskor a dendrit végétől a sejttest felé terjedő jel látszik. A feszültségjelzőn egy vonal mutatja a küszöböt. Amikor a jelző eléri a vonalat, az axonon fényjel fut végig a következő sejtekig. A vetítésen lassítva mutatom a jel útját.

Na, most már elindult valami, igaz?

Az első inger hatása még nem múlt el teljesen, amikor megérkezett a következő. A hatások összeadódtak. Amikor a feszültség elérte ezt a küszöböt, az axonon elindult egy elektromos jel, az úgynevezett akciós potenciál.

Egyes kapcsolatok elősegítik, mások gátolják, hogy a sejtünk jelet küldjön tovább. És az sem mindegy, melyik kapcsolaton mekkora hatás éri.

Na most, a különböző erősségű jeleket összesíteni, majd az eredménytől függően továbbadni valamit… Ezt már egy számítógéppel is meg tudnánk csinálni, nem?

## 10–13. perc · A digitális neuron

A mérnökök fogták, és megpróbálták az idegsejt működésének ezt a részét matematikailag modellezni. Így kapjuk a digitális neuront.

> **Vetítés**
>
> A biológiai neuron a helyén marad. Öt dendrit kiemelkedik, a többi elhalványul. Az öt ág bemeneti vezetékké egyenesedik ki, a kapcsolódási pontokon megjelennek a súlyok. A sejttest helyén kialakul az összeadóegység, utána egy kapu, az axonból pedig a kimeneti vezeték. Az egymásnak megfeleltetett részek megtartják a színüket és a helyüket.

Hogy milyen gyorsan tapiztátok a dendrit végét, azzal most nem foglalkozunk. A bemeneteken egyszerű számok érkeznek.

Hogy az egyik bemenetnek nagyobb hatása lehessen, mint a másiknak, mindegyikhez rendelünk egy súlyt. Ezzel szorozzuk meg a beérkező számot.

Hogyha például beérkezik egy hármas, és a hozzá tartozó súly kettő, akkor ebből hat lesz. Hogyha a súly mínusz kettő, akkor mínusz hat. És hogyha nulla?

> **Vetítés**
>
> Egyetlen bemeneti ág világít. A 3-as jel végighalad rajta, a súlyt egymás után 2-re, −2-re, majd 0-ra állítom. Az utolsó eredményt csak a diákok tippje után mutatom meg.

Akkor teljesen mindegy, hogy mi érkezett be ezen a bemeneten, az eredmény nulla lesz.

A szorzatokat összeadjuk, majd csinálunk még egy rettenetesen egyszerű dolgot. Hogyha az összeg pozitív, továbbengedjük. Egyébként nullát adunk tovább.

Tehát a nyolcból nyolc lesz, a mínusz háromból pedig nulla. Ezt a műveletet úgy hívják, hogy ReLU.

> **Vetítés**
>
> Mind az öt szorzat az összeadóhoz érkezik. A kapun először a 8 halad át, majd egy másik beállításnál a −3 helyén 0 jelenik meg.

### Telefonos játék – A hibás érzékelő

Ennek a neuronnak az öt bemenetére rákötöttünk öt érzékelőt. Az egyik elromlott, és összevissza küldözgeti nekünk a számokat.

Találjátok meg, hogy melyik az! Aztán csak annak az egynek a súlyát állítsátok be úgy, hogy teljesen mindegy legyen, milyen számot küld, a kimenet mindig 6 legyen!

> **Telefon · 45–60 másodperc**
>
> A térbeli neuron egy ujjal forgatható, két ujjal nagyítható. A jelek folyamatosan érkeznek. A diák a modellen érinti meg a változó bemenetet, majd a hozzá tartozó súlyt állítja.
>
> | Bemenet | A | B | C | D | E |
> |---|---:|---:|---:|---:|---:|
> | Beérkező érték | 2 | 1 | változik | 1 | 2 |
> | Kezdeti súly | 1 | 1 | −1 | 1 | 1 |
>
> A „Három zajpróba” gomb a C bemenetre egymás után 1-et, 4-et és 7-et küld. A három eredmény egymás mellett marad. Kezdetben 5, 2 és 0 látszik, a helyes beállítással három darab 6-os.

Na, hogyan sikerült megoldani?

Lenulláztátok a C bemenet súlyát, igaz? A többi négy számot összeadva pont hatot kapunk. A C-n meg most már az jön be, ami akar.

**De hogy a fenébe lesz ebből kézírás-felismerés?**

## 13–17. perc · Két képpontból egy neurális háló

> **Vetítés · A telefonokat most letesszük**
>
> Balra megjelenik az első játék hibátlan, 12 × 12-es kettese. Jobbra az előbbi neuron marad. Az öt érzékelő lekapcsolódik, és két bemeneti vezeték a kettes nyolcadik sorának két szomszédos képpontjához kapcsolódik.

A kettesünk képpontjaihoz is számok tartoznak. Kössünk rá kettőt a neuronunkra! A bal oldali súlyát állítsuk mínusz egyre, a jobb oldaliét pedig plusz egyre.

Mit csinálunk ezzel tulajdonképpen?

A jobb oldali számból kivonjuk a bal oldalit. Nézzük meg, hogy mi történik!

> **Vetítés**
>
> A két pixelt közös keret fogja körül. A keret balról jobbra halad, a vezetékek követik. Három helyen megállunk. A számok mindig az aktuális képpontokon és a neuronon jelennek meg.
>
> | Hol járunk? | Bal pixel | Jobb pixel | Különbség | Kimenet |
> |---|---:|---:|---:|---:|
> | Fehér papíron | 255 | 255 | 0 | 0 |
> | Belépünk a tintába | 234 | 84 | −150 | 0 |
> | Kilépünk a tintából | 98 | 249 | 151 | 151 |

Hogyha mind a két pixel fehér, akkor a különbség nulla. Amikor belépünk a tintába, negatív számot kapunk, ezt a kapunk lenullázza. Amikor viszont kilépünk a tintából, egy jó nagy pozitív számot kapunk.

Ez a nagy jel mutatja, hogy itt ér véget a fekete vonal. Az ilyen hirtelen fényességváltozásokat nevezzük éleknek.

> **Vetítés**
>
> Ugyanezzel a két súllyal végigpásztázzuk a kép összes sorát. Mellette egy üres rácson minden vizsgált helyre berajzoljuk az ott kapott jelet. Minél nagyobb a jel, annál fényesebb a pont. A tollvonások egyik széle kirajzolódik.

Na, azért ez már valami! Viszont a vonalnak csak az egyik szélét találtuk meg. Mit kellene megváltoztatni ahhoz, hogy a másik szélén is pozitív számot kapjunk?

> **Megvárok egy ötletet.** Ha kell, visszateszem a keretet a 234-es és a 84-es képpontra.

Mi lenne, ha fognánk még egy ugyanilyen neuront, csak éppen felcserélnénk a két súlyt?

> **Vetítés**
>
> Az első neuron mellé bekerül a második. Ugyanazt a két pixelt kapják, de a második súlyai +1 és −1. A tinta bal szélén az első 0-t, a második 150-et ad. A jobb szélén az első 151-et, a második 0-t.

És most jön egy nagyon fontos dolog. Mi jön ki ezekből a neuronokból?

Számok.

És mit tudunk egy neuron bemenetére kötni?

Számokat.

**Akkor mi akadályoz meg bennünket abban, hogy az egyik neuron kimenetét rákössük egy másik neuron bemenetére?**

Semmi.

> **Vetítés**
>
> A két kimeneti vezeték egy harmadik neuron két bemenetéhez csatlakozik. Mindkét új súly 1. Az azonos helyen kapott válaszokat adjuk össze. A bal szélen 0 + 150, a jobb szélen 151 + 0, a fehér háttéren 0 + 0 látszik. Az új képen a tollvonás mindkét széle kirajzolódik.

Na, tulajdonképpen most építettük meg az első neurális hálónkat. Az első két neuron a képpontokat vizsgálja, a harmadik már azt, hogy mit mondott az előző kettő. Az első kettő alkotja az egyik réteget, a harmadik a következőt.

### Mitől lesz ez kettes?

Meg tudjátok mondani, milyen két számot írtam ide?

> **Vetítés**
>
> Egy kettesnek és egy hármasnak csak az egyformára rajzolt felső íve látszik. Rövid várakozás után felfedjük az alsó részüket.

És most?

Hát igen. Alul az egyiknek itt van egy hosszú, majdnem vízszintes vonala, a másiknak pedig még egy íve.

Honnan tudhatnánk, hogy itt van egy vízszintes vonal? Nézzük meg a képet most fentről lefelé! Itt belépek a tintába, kicsit lejjebb kilépek belőle. Ha a szomszédos oszlopokban is ugyanezt látom, ugyanabban a magasságban, akkor ott végighúzódik egy vonal.

> **Vetítés**
>
> A kétpixeles keret elfordul, és fentről lefelé halad át a kettes talpán. A szomszédos oszlopokban sorra felvillan a felső és az alsó él. A jelek egy új neuronhoz futnak, ami akkor ad erős választ, ha több szomszédos helyről együtt érkeznek.

A háló végére tegyünk tíz neuront, egyet-egyet mindegyik rekeszünkhöz! A vízszintes vonal jelének a kettesnél adhatunk egy jó nagy pozitív súlyt, a hármasnál meg egy negatívat. Így ugyanaz a jel az egyik pontszámát növeli, a másikét csökkenti.

Amelyik számjegy a legtöbb pontot kapja, az lesz a számítógépünk tippje.

> **Vetítés**
>
> A tíz rekesz mellett megjelenik tíz oszlop. A vízszintes vonal jelére a 2-es oszlopa emelkedik, a 3-asé csökken. A többi vonás is hozzájárulhat a döntéshez. Ezt a szemléltető hálót kézzel állítottuk be.

## 17–21. perc · Ki állítja be a súlyokat?

Ennél a pár neuronnál még én találtam ki, hogy hová írjunk plusz egyet, hová mínusz egyet. De ha több ezer súlyunk van, honnan a fenéből fogjuk tudni, hogy melyik mennyi legyen? Egyesével is próbálkozhatnánk, csak valószínűleg megőszülnénk, mire a végére érnénk.

Viszont van valamink, ami nagyon sokat segíthet. **Tudjuk, hogy a példáinkon mi lenne a helyes válasz.**

### Két súly, két példa

> **Vetítés**
>
> A szemléltető háló többi része elhalványul. Marad a két élérzékelő és a harmadik neuron. Két egyszerű példát mutatok, egy tiszta fekete-fehér és egy fehér-fekete átmenetet.

Az egyszerűség kedvéért most a legerősebb jelet vegyük egy egységnek! A vonal egyik szélén az egyik érzékelő ad egyet, a másik szélén a másik. Azt szeretném, hogy a közös kimeneten mindkét esetben egyet kapjunk.

Ennek a harmadik neuronnak a két súlyát most elállítom. Legyen mind a kettő nulla!

Mit fog jelezni a vonal két szélén?

Semmit.

Na most, ha csak ezt az első súlyt kezdem növelni, melyik szélét fogjuk visszakapni?

> **Vetítés**
>
> Az első súlyt lassan 0-ról 1-re állítom. A tinta jobb széle kirajzolódik, a bal oldalon a válasz végig nulla marad. A két példa mellett látszik az elvárt és a kapott érték. A különbséget egy-egy színes sáv mutatja.

Az egyiket már eltaláltuk, a másikat még mindig elrontjuk. A két eltérésből ki tudunk számolni egyetlen számot, ami azt mutatja, összességében mekkorát tévedünk. Ezt hívjuk most hibának. Minél kisebb, annál jobb.

> **Vetítés**
>
> A két súly beállítására szolgáló csúszkák egymásra merőleges tengelyekké alakulnak. Egy pont mutatja az aktuális beállítást. A pontot olyan magasra emeljük, amekkora a hiba. Sok különböző beállítás pontjaiból rövid animációval kialakul egy völgy. A két tanítópélda közben látható marad.

Ebben az irányban az egyik súlyt állítom, ebben a másikat. Felfelé meg azt rajzoltam le, hogy mekkorát tévedünk.

Hová szeretnénk eljutni?

A völgy aljára.

Képzeljétek el, hogy egy hegyoldalon álltok rettenetesen nagy ködben. Fogalmatok sincs, hol van a völgy alja, viszont azt érzitek a lábatok alatt, hogy merre lejt a talaj. Léptek arra egy kicsit, aztán megint megnézitek, merre lejt.

> **Vetítés**
>
> Mindkét súlyt 0,5-re állítom. A felületből csak a pont környéke marad megvilágítva. Megkérem a diákokat, hogy mutassák meg, merre indulnának. Két lépést mutatok lefelé. Mindkét lépéssel javul a két válasz, rövidülnek a hibát jelző sávok.

### Hogyan tanul ebből a számjegyolvasó?

Most vegyük elő az egyik kézzel írt négyesünket! A háló a tíz pontszámot százalékokra váltja át. Minél kisebb részt kap a helyes válasz, vagyis itt a négyes, annál nagyobb hibát számolunk.

Melyik súlyon érdemes változtatni, ha a négyesnek több pontot szeretnénk adni?

> **Vetítés**
>
> A tanítókép mellé odakerül a helyes válasz. Két vezetéket emelek ki a négyes kimeneténél. Az egyiken pozitív jel érkezik, a másikon nulla. Ugyanannyival növelem először az egyik, majd az eredeti állapotból a másik súlyt. A négyes pontszáma csak az első esetben emelkedik.

Látjátok? Ezen a vezetéken jött valami, úgyhogy a súlyán változtatva nőtt a négyes pontszáma. Ezen meg éppen nulla jött. A nullát hiába szorzom meg akármivel.

És mitől függött, hogy az előző neuron mekkora jelet küldött ide? Attól, hogy ő mit kapott a saját bemenetein, és milyen súlyokkal szorozta meg.

A kapcsolatokon visszafelé haladva ki lehet számolni, hogy az egyes súlyok apró változtatása hogyan hatna a hibára. Ezt hívják visszaterjesztésnek. Ebből tudjuk, merre van a lejtőnk, aztán igazítunk egy kicsit a súlyokon.

> **Vetítés**
>
> Egymás után érkeznek különböző emberek kézírásmintái. Egy példán lassan végigkövetjük a tippet, a helyes válasszal való összehasonlítást és a hatások visszakövetését. Több példa után a súlyok kicsit elmozdulnak. A folyamat felgyorsul.

Az egyik ember így írja a kettest, a másik úgy, a harmadik meg amúgy. Mutatunk neki egyeseket, hármasokat, meg az összes többit is. Azt szeretnénk, hogy egyre többféle kézírással boldoguljon.

## 21–26. perc · Felismeri a te kézírásodat is?

Na, nézzük meg, hogy ez a gyakorlatban működik-e!

Készítettünk nektek egy egészen picike neurális hálót, és meg is tanítottuk kézzel írt számjegyek felismerésére.

> **Vetítés**
>
> A vásznon egy kézzel írt számjegy középre kerül, majd 8 × 8 mezőre bomlik. Egyetlen mezőt kinagyítok, hogy látszódjon a benne lévő tinta aránya.

Ennek a hálónak mindössze 8 × 8 mezőből kell kiolvasnia a számjegyet. Ez 64 darab szám.

Az elején a képpontok fényességét néztük. Itt azt mérjük, a mező mekkora részét borítja tinta. Az üres mező nulla, a félig kitöltött fél, a teljesen kitöltött egy.

> **Vetítés**
>
> A 64 mezőből vezetékek futnak egyetlen neuronhoz. Mellé kerül további 23. Egy képpontból két különböző neuronhoz vezető kapcsolatot emelek ki. A beérkező szám azonos, a két súly eltér. Végül megjelenik a tíz számozott kimenet.

Az élkeresőnél én találtam ki, melyik két képpontot nézzük, és mit csináljunk velük. Itt mind a 24 neuron közvetlenül megkapja mind a 64 számot. Mindegyiknek mások a súlyai. A tanítás során alakult ki, melyik mire reagál.

Ezt a 24 választ kapja meg mind a tíz kimeneti neuron. És már meg is van a tíz pontszámunk.

> **Tanári háttér**
>
> A valódi háló 1810 tanítható értéke a kapcsolatok súlyaiból és a neurononként az összeghez adott egy-egy állandó eltolásból áll. A rajzfelismerőben nincs külön, előre beépített élkereső.

### Honnan tudjuk, hogy sikerült a tanítás?

A tanításhoz 3823 kézzel írt számjegyet használtunk. Ha ezekből mutatok neki egyet, és eltalálja, lehet, hogy csak megjegyezte a képet. Mivel próbálnátok ki?

> **Megvárok egy választ.** A tanításhoz használt képek mellé egy másik, különálló képcsoport kerül.

Mutassunk neki olyat, amit még sohasem látott! Tizenhárom másik ember 1797 számjegyéből 1706-ot olvasott helyesen. Ezen a teszten nagyjából százból kilencvenötöt.

Na de van itt még egy csomó ember, akinek a kézírását egészen biztosan nem mutattuk meg neki.

Ti.

### Telefonos játék – Most ti írtok

Lépjetek tovább, és írjatok az ujjatokkal egy tetszőleges számjegyet! Úgy írjátok, ahogy egyébként is szoktátok.

> **Telefon · Legalább 2 perc szabad rajzolás**
>
> A rajzfelület foglalja el a képernyő legnagyobb részét. A vonás közben frissül a középre igazított 8 × 8-as kép és a három legerősebb tipp. A számjegyek mellett látható százalékok azt mutatják, hogyan oszlik meg a háló válasza a tíz lehetőség között.
>
> Az „Új rajz” gomb üres lapot ad. A diák szabadon választhat számjegyet, rajzolhat tovább, vagy kipróbálhat egy másik írásmódot. Nincs kötelező minta vagy elvárt tipp.
>
> **Vetítés**
>
> Én is élőben írok egy számjegyet. A vásznon egymás mellett látszik a kezem nyoma, a 64 bemeneti érték, a 24 neuron aktivitása és a tíz kimenet. Egy pillanatra megállok egy vonás közepén, hogy lássák, mit gondol a háló a félkész rajzról.

Na, kinél találta el? És van olyan, akinél valami egészen mást olvasott ki belőle?

> **A saját rajzoknál maradunk.** Ha valakinél érdekes eredmény születik, megkérem, hogy mutassa meg a padtársának. Ha mindenkinél sikerült a felismerés, a félkész rajzok változó tippjeit figyeljük.

Figyeljétek meg írás közben, melyik vonásnál találja ki először, hogy mit akartok írni! Kinél találja el már az utolsó vonás előtt?

> Hagyom őket rajzolni. Egy önkéntestől megkérdezem, melyik vonásnál változott meg a tipp. Az ő megfigyelésére reagálok, és a rajzfelület marad a vásznon.

A súlyok közben végig ugyanazok maradtak. Azt a 64 számot viszont, amiből a háló dolgozik, most ti adtátok neki, a saját kézírásotokkal.

Köszönöm szépen a figyelmeteket!
