# Mikor fogadható el egy interaktív állomás?

**TeachAI · 2026. december 15.** A [tanári vetítés](../TeachAI/index.html) a leirat ütemében, szóközzel lép. Egy gombnyomás egy új megfigyelést tár fel. A telefonos felhívás csak a négy beavatkozásnál jelenik meg. A [diákoldalon](../d/index.html) egy képernyőn látszik a feladat, a tárgy és a kezelés. A belépéskor megvárjuk a kettest, a záróképen az üres rajzlap nem kaphat tippet. A diák akkor is továbbléphet, ha a feladat nincs kész. A tanár a saját rajzánál tetszőlegesen megállhat. A 24 neuron és a tíz kimenet ugyanahhoz a bemeneti képhez tartozzon.

**LearnAI és közös elvek.** A kiinduló minta [A digitális neuron](https://asditus.github.io/AI_oktatas/LearnAI/#modul/jel-utja). Görgetés közben a kísérlet a szemünk előtt marad. A mutatóval vagy ujjal végzett művelet a tárgy megfelelő részén történik. Az eredmény a tárgyon és leolvasható számokkal vagy rövid mondattal is megjelenik.

## A fejlesztés sorrendje

1. **Fogalom és döntés.** Írd le egyetlen mondatban, mit jósol meg a tanuló. Adj meg egy konkrét tévedést és azt a megfigyelést, amely megkülönbözteti a helyes magyarázattól. Például ha a kép egy pontját javítva új tippet kapunk, ellenőrizzük, változott-e a háló valamelyik súlya.
2. **Számítás és ellenpélda.** Először a számított kimenetet és a szélsőértéket ellenőrizd. Azonos szabályból készüljön a tárgy, a leolvasható érték, a visszajelzés és az értékelés. A minták eredeti címkéje maradjon meg. A nézet elfordítása vagy nagyítása semmit se változtasson a kísérlet eredményén.
3. **Közvetlen kezelés.** Nevezd meg az alkatrészt, az elvégezhető mozdulatot és a látható következményt. Forgatás mellett legalább egy fogalmi beavatkozás legyen a modellen. Egy forgó illusztráció és mellette egy külön szabályzó önmagában kevés. Mutasd a jel útját, a határ elmozdulását vagy a paraméterváltozást. A diák meg tudja ismételni a próbát.
4. **Szerepek.** A tanár szabadon válthat és visszatérhet. A telefonos feladathoz közvetlen link, téves válaszra magyarázat, újrapróbálás és a több lépésből álló feladatokhoz fokozatos segítség kell. A LearnAI modulzárát csak a képeskönyv használja. A megoldásra vonatkozó feltételt állapot alapján vizsgáld. A kártyaváltás ne törölje a kísérletet.
5. **Bizonyíték.** Készíts alapállapotú és megváltozott képet. Ellenőrizd a tárgyon elvégzett mozdulatot, a mobilnézetet és a tartalék megjelenítést. Az automatikus mérést egészítse ki emberi kép- és tartalmi ellenőrzés. Új referencia csak felülvizsgálat után válthatja a korábbit.

## Vizuális és kezelési feltételek

| Azonosító | Elfogadási feltétel | Hogyan bukhat ki a hiba? |
|---|---|---|
| V01 | A modell a legnagyobb összefüggő tartalmi elem. A cím alatt azonnal megtalálható a beavatkozás. | Nyisd meg az állomást közvetlenül. Kártyagörgetés nélkül próbáld ki az első műveletet. A kitöltésmérés csak az üres vagy túl kicsi vásznat szűri. |
| V02 | Alapnézetben minden lényeges végpont a modellterületen belül van, az olvasóoszlop előtt. | Vizsgáld a képpontok szélső átlátszatlan sávjait, különösen a két fogadó idegsejtet 3440×1440 és 3840×1080 méreten. A teljes jelenet befoglaló méretét használd. |
| V03 | A tárgy, a hozzá kötött feliratok és a szöveg külön rétegen vannak. Az inaktív kártya nem kaphat fókuszt és nem foghat el érintést. | Ellenőrizd a találati terület közepét és a Tab-sorrendet váltás előtt és után. |
| V04 | Az aktuális modell megmarad a magyarázat és az értékelés olvasásakor. | A telefonon 320 × 568 és 390 × 844 méreten is ellenőrizd az álló nézetet. Visszalépve maradjon meg a javított kép. |
| V05 | A változás iránya és eredménye követhető. A csökkentett mozgású nézetben ugyanaz az eredmény azonnal leolvasható. | Próbáld normál és csökkentett mozgással. Jelenetváltásnál ne maradjon vezérelhető egy már eltűnt test. Az egymástól eltérő szerkezetek között átmenet is elegendő. |
| V06 | Méretváltás után is befér az alapnézet. A felhasználó által választott közelítésből egyértelmű a visszaút. | Fordítsd el a modellt, nagyíts, állítsd vissza a kamerát. A kamera visszaállítása különbözik a feladat újrakezdésétől. |
| V07 | A cím és a lényeges kezelők a képernyőn és külön elérhetők. A jelölők a hozzájuk tartozó tárgyat követik. | Ellenőrizd az átfedést, a takarást és a valódi geometria célzását a felirattól távol is. A megoldást számmal vagy szöveggel is jelezd. |
| V08 | A diáknak nincs szüksége egérre. A vezérlőknek legyen érthető neve, látható fókusza, billentyűzetes vagy egyenértékű alternatívája. | Telefonos próba, nagyítás, billentyűs mozgatás és értékállítás. A modellt fókuszálva a nyilak a kamerát kezelik. A dialógus legyen bezárható. |
| V09 | A telefonos ábrán az egyujjas forgatás és a kétujjas nagyítás nem adhat téves bemenetet. A forgatás és a célzott értékhúzás külön mozdulat. | Nagyíts, majd emeld fel az ujjaidat. Maradjon változatlan a hibaszám és az érzékelő súlya. Megszakított érintés után engedje el a tárgyat. |
| V10 | Gyengébb megjelenítés mellett is lehessen dönteni és ellenőrizni. | Tiltsd le a WebGL-t. A 3D műszereket ugyanaz a geometria és állapot működteti szoftveresen is. A nyitó agynál képes tartalék van. Végső megoldásként nyisd meg a hét képet a ZIP-ben. |

## Miből épül fel?

- **Képeskönyv.** A közös [stíluslap](../shared/style.css) papírszíne `#f4f4ed`, a felület `#fbfbf6`, a tinta `#17231e`, a kiemelés `#176045`. A Georgia címbetűket és a Segoe UI szöveget rendszerbetűk helyettesíthetik. A tanórai [stíluslap](../TeachAI/vision.css) a közös változókat egészíti ki. Világos és sötét módban is legyen külön szöveges állapotjelzés.
- **Kép és szöveg a LearnAI-ban.** A jobb sáv alapértéke `clamp(354px, 33vw, 470px)`, 1900 képponttól `clamp(475px, 26vw, 575px)`. Legfeljebb 820 képponton a szöveg az állandó modell alá kerül. 640 és 420 képpontnál, valamint alacsony kijelzőn külön ellenőrizd a tördelést. A feliratokhoz tartozó érintési terület a látható jelnél nagyobb lehet. A fő gomboknál 44 CSS-képpont a cél, a sűrűbb modellgombokat külön kell kipróbálni.
- **Jelenet.** A [görgetési logikát](../shared/neuron/neuron-story.js) és a [tanórai megjelenítést](../TeachAI/vision-stage.js) együtt vizsgáld. Új jelenethez nézd meg előbb a közös agy, idegsejt és digitális neuron lehetőségeit. A [műszerek](../TeachAI/3d/workshop.js) geometriai adatait a [közös kamera](../TeachAI/3d/viewport.js) vetíti a kijelzőre. A kamera, a tárgyak célzása, a feliratok és a szoftveres rajzoló ugyanazokat a térbeli koordinátákat használják.
- **Élettartam.** A letakart böngészőlapon ne fusson folyamatos rajzolás. A változatlan, nyugalomban lévő modellhez nincs szükség ismételt képkockára. Az animációhoz legyen megfigyelhető ok. A tanítás megállítható és lépésenként követhető. A telefon állapota a tanári időzítőtől független.

## Mit igazol a mérés?

A [teljes bejárás](../tests/vision.cjs) a megoldásokat, a [mozdulatpróba](../tests/gestures.cjs) a közvetlen kezelést vizsgálja. Az eredmény korlátait és a parancsokat a [kiadási leírás](kiadas.md) rögzíti. A böngészőteszt nem mér tanulói motivációt vagy gondolkodási időt.
