# Hogyan tanítunk meg egy gépet dönteni?

**TeachAI · Korábbi gyümölcsválogató · 11–12. évfolyam · 30 perc**

[Előadói képernyő](https://asditus.github.io/AI_oktatas/TeachAI/#ora/indulas) · [Diákbelépés](https://asditus.github.io/AI_oktatas/TeachAI/#diak/indulas) · [Óravezető kézi összesítéssel](oravezeto.html) · [Egyoldalas PDF](oravezeto.pdf)

Az óra végén kérj választ egy új helyzetre. „A gyárban lecserélték a színérzékelőt. A robot azóta több gyümölcsöt küld B-be. Bizonyítja ez, hogy tanult?” A diák nevezze meg, mi változott, és milyen összehasonlítással ellenőrizné a feltételezését. Azonos bemenetek mellett ellenőrizné a súlyokat és a küszöböt. Eltérő kimenetet már a szenzor megváltozott mérése is okozhat.

## Indulás előtt

1. A tanári gépen nyisd meg a fenti előadói képernyőt új lapon. Az óra a **30:00** gombra indul és ismét megnyomva szünetel. A **•••** menüben visszaállíthatod a teljes időt. A számláló nem léptet automatikusan. Újratöltésnél a visszaszámlálás újra 30 percet mutat.
2. Próbáld ki az **Állomások** menüt középen, majd a nyilakat. A modellen kívül a bal és jobb nyíl léptet, a modellen a nézetet mozgatja. Az **Alaphelyzet** csak a beállított szerep aktuális kísérletét kezdi újra. A feladatok állapota a böngészőlapon újratöltéskor megmarad, ha a böngésző engedi a munkamenet mentését.
3. Nagyítsd ki a QR-kódot. Ellenőrizd a hátsó sorból, az iskola hálózatán és valódi telefonon. A QR az aktuális telefonos feladatra is vihet. A gyümölcsválogató diákbelépője a fenti külön hivatkozás. Későn érkezőknek elég bemondani az A, B, C vagy Z jelet. Egy párosnál az egyik diák jósol, a másik kezel, majd szerepet cserélnek.
4. Csomagold ki az offline ZIP-et. A `START.html` helyben nyitja az órát és a tartalék képeket. A nyomtatott lap és az offline QR-kódok hivatkozásai az internetes oldalra mutatnak. Ha a hálózat leáll, a tanári gépen indítsd a helyi változatot.

## Menetrend és döntési pontok

Minden kísérlet előtt várj néhány másodpercet. A csoport először jósoljon, utána avatkozzon be. Egy rossz tipp különösen értékes, ha meg tudják nevezni a javításához szükséges megfigyelést.

| Eltelt perc | Részvétel | Oktatói kérdés és beavatkozás | Milyen választ keress? |
|---|---|---|---|
| 00–02 | Belépés | „Honnan tudja egy gép, mihez kezdjen egy jellel?” A nyitó agyat fordítsátok el, mutassátok meg a hálót, és érintsetek meg egy pontot. | Különböző erősségű és előjelű kapcsolatok. A háló szemléltetés. Két percnél tedd le a telefont. |
| 02–04 | Kivetítő | „A2 és B2 ugyanolyan méretű. Meg tudod különböztetni őket egyetlen méretszámból?” Indítsd el mindkettőt, majd érintsd meg a színérzékelőt, és ismételd meg a mérést. | Egyforma bemenethez ugyanaz a szabály ugyanazt a döntést adja. A második program már a színt is használja és a küszöböt is módosítja. A két jel még nem mondja meg, hogyan kell dönteni. |
| 04–07 | Kivetítő | „Ha az agyba vezető ág megszakadna, elmozdulna a kéz?” Ingereld az ujjat ép pályán, az agyi ág nélkül, majd külön az izomág nélkül. | Az érzőjel a gerincvelőbe jut. Innen mozgató parancs indulhat tudatos döntés előtt. A felszálló ág is jelet visz. Csak a modellen kísérletezz. |
| 07–11 | [Telefon A](https://asditus.github.io/AI_oktatas/TeachAI/#diak/idegsejt) | Mutasd meg a dendritet, a sejttestet, az axont és a fogadó sejtet. „Két hatásból érjétek el pontosan a küszöböt. Egy harmadikkal állítsátok le a tüzelést. Hogyan indítanátok újra a gátlás megtartásával?” | A+B ad 5-öt, C-vel 3, E-vel újra 5. B és E felcserélhető. A gátlás csökkentette az összhatást. A modell egységei szemléltetők. |
| 11–16 | [Telefon B](https://asditus.github.io/AI_oktatas/TeachAI/#diak/neuron) | „Az egyik vezeték szakadásakor 6-ról 4-re esik a kimenet. Hogyan következtetnél egy belső súlyra?” Ugyanazzal a súlysorral mérjetek C = 1 és C = 0 mellett. Kérj jóslatot C = 2-re, majd váltsatok a kétágú robotra. | A különbség 2, ezért C súlya 2. Mindkét összeg pozitív, így a ReLU itt nem vágja le őket. Az egyik megoldás 1, 1, 2, 1, 1. Kétszeres C-nél 8 jön ki. A robotnál B súlya −1 helyett 0 már bekapcsolja a kaput. |
| 16–22 | [Telefon C](https://asditus.github.io/AI_oktatas/TeachAI/#diak/valogato) | „Melyik két almát téveszti el? Melyik érzékelőt hagyja figyelmen kívül?” Forgassátok a tárcsákat és mozgassátok a falat. A 6/6-os szabályt mentsétek. „Elég ez ahhoz, hogy biztosan jó legyen a következő döntés?” | Kezdetben A2 és B1 hibás. Bármely 6/6-os beállítás elfogadható. Két 1-es súllyal T = 4 és T = 5 egyaránt jó. Az Ú2 (2, 2) minta az elsőnél B, a másodiknál A. A **Próba a futószalagon** nézetben ugyanazt a mintát küldd át kétszer, a gép fején válts szabályt. A gyári címke B. |
| 22–25 | Kivetítő | „Most már a gépnek kell javítania. Az első hibánál melyik súly változik?” Mutasd meg az első példát, majd a következő két hibát. A **Folytatás** gomb után állítsd meg a lejátszást egy változásnál. | Az A1 (0, 3) célja A, a gép B-t jósol. A hiba −1. A méret súlya 0 marad, a színé −3, T = 1. A hetedik példánál 3/6-ról 2/6-ra romlik a teljesítmény. A végén 19 kör és 46 javítás után 3, 3 és T = 10 adódik. Új minta érkezésekor ezek rögzítve maradnak. |
| 25–27 | Kivetítő | „Hová húzható egy egyenes, hogy csak a két átellenes pont jusson át?” Kérj egy próbát, majd kösd össze a kapukat. A 11-es bemeneten cseréld meg az ÉS ág előjelét. | Az egyenes legjobb eredménye 3/4. VAGY jelez, ha van legalább egy 1. Az ÉS negatív súlya kizárja a 11-et. A két küszöbös részszabály együtt 4/4. A hálót itt előre beállítottuk. |
| 27–29 | [Telefon Z](https://asditus.github.io/AI_oktatas/TeachAI/#diak/zaro) | A diákok a mérőpad kapcsolóival vizsgálják meg a három állítást. Kérj legalább egy rövid indoklást a választásukhoz. | Nulla súlynál a változás 0. Tanuláskor a címkéhez viszonyított hiba módosítja a paramétereket. Az XOR-hoz két nemlineáris részszabály használható. A javított és az elsőre helyes válaszok száma külön jelenik meg. |
| 29–30 | Telefon le | Kérdezz rá az érzékelőcserére. Kérj másik példát, ahol jelek alapján döntenek. | A diák külön tudja választani az érzékelést, a súlyozást, a döntést és a tanulást. A nyelvi modellek is tanult paramétereket használnak, összetettebb feladatra. |

## Mire elég a harminc perc?

A 30 perc **vezetett időkeret**. A diákoknak az A, B, C és Z szakasz együtt 17 perc. Az alábbi felosztás kipróbálandó becslés. Az ötlet keresését, az osztály magyarázatát és az eszközök kezelését külön mérd. Az előre ismert megoldás gépi ideje nem becsli meg ezeket.

| Szakasz | Jóslat és eligazítás | Páros vagy egyéni próba | Megbeszélés és váltás |
|---|---:|---:|---:|
| A · 4 perc | 45 mp | 2 perc | 75 mp |
| B · 5 perc | 60 mp | 3 perc | 60 mp |
| C · 6 perc | 45 mp | 3 perc 45 mp | 90 mp |
| Z · 2 perc | 15 mp | 75 mp | 30 mp |

Az A után kérj egy ellenpéldát. „Ha a három legerősebb pozitív jelet egyszerre kapcsolom be, a C mindig megállítja a tüzelést?” A+B+E+C = 5, tehát a gátlás jelenléte önmagában nem elég. B után kérdezd meg, azonosítható-e mind az öt súly két mérésből. A C súlya és a többi négy összege ismert, a négy külön-külön nem. C után kérd meg a gyors párokat, hogy tervezzenek új mérést, amely megkülönböztet két szabályt. Az XOR indoklásához hasonlítsátok össze az átlók azonos felezőpontját.

## Ha másképp halad a csoport

- **Kézi visszajelzés.** Kérdezd meg, hány pár látja a „Megoldva” jelzést. A [segédletben](oravezeto.html) az összes és az elkészült párok számából számolhatsz arányt. Kevesebb mint 60%-nál mutass közös lépést, 60–80% között adj tippet, efölött jöhet ellenpélda. Ezek óravezetési támpontok. Válassz egy magyarázatot is, mert az elkészülés nem bizonyítja a megértést.
- **Elakadás.** A három fokozatú segítséget csak szükség szerint nyissátok meg. A tanári képernyő szabadon léptethető. A diákoknak nem kell végigjátszaniuk az előző feladatot.
- **Csúszás.** A 16. percben már kezdjétek a válogatást. A 22. percben mutasd meg közösen a mentett megoldást, és lépj a tanításra. Az „Ugrás a végére” megtartja a számolt eredményt. Az XOR-ból elég a 11-es próba és a gátló kapcsolat 30–60 másodpercben. Legalább a tanítás és használat különbségére vonatkozó kérdés maradjon meg.
- **Hálózat vagy grafika.** Ha nem megy a QR vagy nincs elég telefon, válts páros vagy kivetítős munkára. A 3D műszerek WebGL nélkül is használhatók egyszerűbb megjelenítéssel. Ha a gép túl lassú, a ZIP-ben a `START.html` alján lévő 16 kép végigvezet a kísérleteken.
- **Utólagos mérés.** Szakaszonként rögzítsd az indulást, az első érthető indoklás idejét, az elkészült párok számát és a leggyakoribb téves következtetést. Azonosító, név és egyéni rangsor nélkül is megítélhető, mit érdemes átírni a következő órára.
