# TeachAI · Bevezetés a Mesterséges intelligencia világába

[A tanóra megnyitása](https://asditus.github.io/AI_oktatas/)

Önálló, nagyjából 45 perces, magyar nyelvű interaktív webes tanóra gimnazistáknak arról, hogyan működnek a nagy nyelvi modellek (LLM-ek). Nem igényel előzetes matematikai tudást, bejelentkezést, telepítést vagy élő modellhívást.

## Nyolc modul négy szinten

| Szint | Modulok | Idő |
|---|---|---:|
| 1. Alapok | A digitális neuron · Tippeld meg a folytatást · Szövegből darabok | 15 perc |
| 2. A modell működése | A modell tanul · Mit lát a modell? | 11 perc |
| 3. Valóság és források | Jól hangzik. Igaz is? · Add oda a hiányzó információt! | 10 perc |
| 4. Ellenőrzés a gyakorlatban | Mehet a plakátra? | 7 perc |

Az eligazodásra és a váltásokra 2 perc jut. A szinten belül tetszőleges a sorrend. Minden modul automatikusan értékelt ellenőrzéssel zárul, majd visszavisz a modultérképre. A következő szintet az előző szint teljesítése nyitja.

A tervezési sablon, modulötletek és hiányosságok a [MODULOK.md](MODULOK.md) fájlban olvashatók.

## Fájlok

- `index.html`, `style.css`, `app.js` — A statikus kliensoldali alkalmazás felülete, navigációja és helyi mentése.
- `modules.js`, `course-content.js`, `questions.js`, `model.js`, `tokens.js` — Az egységes modulsablon, a fesztiválpéldák, az értékelés és a kísérletek adatai.
- `neuron-morphology.js`, `neuron-anatomy.js`, `neuron-volume.js`, `neuron-scenes.js` — Az emberi piramissejt rekonstruált térbeli pontjai, a térbeli felületek, az anatómiai feliratok és a két forgatható neuronkísérlet.
- `brain.webp`, `mark.svg` — Nyitó agy–hálózat illusztráció és ikon.
- `tools/tokens.py` — A `tokens.js` reprodukálható generálása a `Qwen2.5-0.5B-Instruct` szótárából.
- `TERV.md` — Oktatási és fejlesztési terv.
- `test.cjs` — Modell- és böngészőtesztek.
- `HANDOFF_GPT.md` — A v1.0.0 fejlesztési átadási jegyzete.

## Helyi futtatás és tesztelés

Statikus oldalként az `index.html` közvetlenül megnyitható böngészőben, vagy kiszolgálható bármilyen statikus szerverről (GitHub Pages: `main` ág, `/ (root)`).

```powershell
node test.cjs
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node test.cjs --browser
```

Egy közzétett példány is tesztelhető. Add meg a címét a `TEACHAI_TEST_URL` környezeti változóban, majd futtasd a böngészőtesztet. Ha a telepített Chrome-ot használod, állítsd a `CHANNEL` változót `chrome` értékre.

## v1.0.1

- Helyszínenként változó, szemléltető esélyek az első fejezetben.
- Valós időben frissülő rétegábra, külön felnyitható Qwen-blokkokkal.
- A diák az új buszbeosztás megfelelő sorára kattintva igazolja a választ.
- A záróábra valódi tokenazonosítókat mutat. A 45 perc tervezett időkeret, amelyet diákokkal végzett próba pontosíthat.

## v1.1.0

- Teljes szélességű nyitójelenet, amely görgetésre alulról felfelé, rámutatásra pedig a teljes képen hálóvá alakul. Érintőkijelzőn külön gombbal működtethető, csökkentett mozgás esetén is.
- Megjegyzett világos vagy sötét megjelenés. A nyitójelenet mindkét témában sötét hátterű.
- Kísérletekkel induló fejezetek, rövidebb magyarázatok és felnyitható háttéranyag.
- Három ötpontos réteg mutatja a jel útját. A Qwen 24 blokkjának külön, forgatható nézete van. A modell adatai a [Qwen konfigurációjából](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json) származnak. A `visuals.js` külső függőség nélkül rajzolja ki a térbeli vetületet.
- A nyitókép az illusztrált agyportré (`hero-brain.webp`) és a hozzá illesztett háló (`hero-network.svg`) rétegeiből áll.

## v1.1.1

- Meleg barackszínű, matt agyszobor és a sziluettjéhez igazított neurális háló.
- A teljes szélességű nyitójelenet középre rendezett rácson tartja a címet és a képet. Mobilon egymás alá kerülnek.
- Külön nyitóoldal-teszt ultraszéles (3840×1080, 3440×1440) és kis mobil (320×568) nézethez.

## v1.2.0

- Forgatható, matt agymodell. A digitális felület az egér körüli körben látható, görgetésre fokozatosan alulról jelenik meg.
- Egérrel húzva vagy a nyílgombokkal forgatható. Az alapnézet a Home gombbal is visszaállítható. Érintőkijelzőn az oldalirányú húzás forgat, a függőleges mozdulat görget.
- WebGL nélkül a képes változat tölti be a nyitójelenetet. A háló gombbal és görgetéssel ott is megmutatható.
- A `brain-mesh.js` geometriája a [Mint Anatomical Human Brain](https://mint.gg/free-3d-models/anatomical-human-brain) CC0 modelljének átdolgozása. A geometria és a felületi térképek az eredeti GLB-ből újraépíthetők. A generáláshoz telepítsd a `sharp` csomagot (`npm install --no-save --no-package-lock sharp`), majd futtasd a `node build-brain.cjs anatomical-human-brain.glb` parancsot.

## v1.3.0

- Teljes szélességű nyitójelenet, középre helyezett címmel. Az agy meleg, matt felületén az eredeti modell szín- és normáltérképe adja a részleteket.
- A digitális ábrában 2104 pont és 5838 súlyozott összeköttetés található az agy belsejében. A pontok és a súlyok a tanórához készített szemléltető adatok.
- Az egér körüli puha átmenet feltárja a hálót. Sima görgetésre az átmenet alulról felfelé halad, majd folytatódik a tanóra.
- Húzás forgat, Shift + húzás elmozdít, Shift + egérgörgő a kurzorhoz nagyít. A kézi művelet után a nézet 40 másodpercig áll. A forgás külön megállítható és a csökkentett mozgás beállításakor alapból áll.
- A kiválasztott pont adatlapján a kapcsolatok száma, a szomszédok azonosítói és a súlyok láthatók. Billentyűzettel az Enter választ, a nyilak forgatnak, a plusz és mínusz nagyít és kicsinyít.

## v1.3.1

- A kurzor körül szélesebb, fokozatos átmenet tárja fel a térfogati hálót.
- A 4096 × 4096 pixeles szín- és normáltérképek az eredeti barázdákra épülnek. A hozzáadott finom felületi domborzat nagyításnál is látható.

## v1.3.2

- Az agy felszínét visszafogott színű, elvékonyodó érágak rajzolják ki. A szemléltető érrajzolat a 3D-s modell textúrájába van sütve, így forgatáskor és nagyításkor követi a felszínt. A felület megőrzi a matt megjelenését.

## v1.4.0

- Modulkártyák négy szinten. A kártya átfordul, majd teljes képernyőre nyílik. Csökkentett mozgásnál közvetlenül nyílik meg a modul.
- Önálló kontextusablak-kísérlet, szimulált kereső és forrássorokra épülő záróküldetés.
- Modulonkénti helyi mentés, visszatérés a modultérképre, automatikus szintnyitás. A kompatibilis válaszok öröklődnek a korábbi mentésből.

## v1.4.1

- **A digitális neuron** öt ingerelhető bemenettel mutatja be az emberi idegsejt tüzelését. Az akciós potenciál két axonágra fut szét, és az egyik következő sejt is jelet indít.
- Az egyszerű digitális neuron öt állítható súllyal és egy kimenettel dolgozik. Az animáció megmutatja a jel útját és a súlyok hatását.
- A háromrétegű háló és a Qwen forgatható ábrája a modul lenyitható folytatásában található. A modul hivatkozása `#modul/jel-utja`.

### Idegsejt-rekonstrukció és források

A 3D-s neuronkísérlet a NeuroMorpho.Org (RRID:SCR_002145) Allman archívumának [NMO_01051](https://neuromorpho.org/neuron_info.jsp?neuron_name=04a_pyramidal4aACC) emberi piramissejtjéből készült. A [SWC-adatot](https://github.com/OpenSourceBrain/NeuroMorpho/blob/8ea5151d4d68a98b9c39a10f7c9085feef7d18b0/SWC/04a_pyramidal4aACC.CNG.swc) átméreteztük és JavaScript-adattá alakítottuk. A megjelenítés kiemeli a sejttest és a nyúlványok vastagságát. Az öt szinapszis, az elágazó axon, a fogadó sejtek és az ingerlés időzítése szemléltető elemek. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [NeuroMorpho.Org felhasználási feltételek](https://www.neuromorpho.org/useterm.jsp)

- Watson KK, Jones TK, Allman JM (2006). Dendritic architecture of the von Economo neurons. [PubMed](https://pubmed.ncbi.nlm.nih.gov/16797136/)
- Tecuatl C, Ljungquist B, Ascoli GA (2024). Accelerating the continuous community sharing of digital neuromorphology data. [DOI](https://doi.org/10.1096/fba.2024-00048)
- Purves és mtsai. (2001). Az ingerlés térbeli és időbeli összegződése, valamint a szinaptikus jelátadás. [Összegződés](https://www.ncbi.nlm.nih.gov/books/NBK11104/) · [Szinaptikus jelátadás](https://www.ncbi.nlm.nih.gov/books/NBK11089/)

## v1.4.2

- Az emberi idegsejt keret nélküli, képeskönyvszerű ábrát kapott. A rekonstrukció dendritágait megjelenítéskor rövidítjük. A sejttest és a dendritek jelútja megmarad, az axon és a két halvány fogadó sejt szemléltető elem.
- A dendritvégek közvetlenül ingerelhetők. Az akciós potenciált rövid sejtszintű felvillanás, majd mindkét axonágon továbbfutó fényhullám jelzi.
- Shift + görgővel a kurzor helyére lehet nagyítani. Az anatómiai feliratok megnyitják a részek nevét és rövid funkcióleírását. [A mielinhüvely és a Ranvier-befűződések szerepe](https://www.ncbi.nlm.nih.gov/books/NBK537273/)

## v1.4.3

- Az emberi idegsejt és a két halvány fogadó sejt térbeli felületeket és lágy, matt megvilágítást kapott. A sejtmag a sejttest belsejében található. A **Sejttest metszete** gombbal fordítható és nagyítható metszetben vizsgálható.
- Kattintásra a kiválasztott rész neve az illusztráción jelenik meg. A mutatóvonal forgatáskor és nagyításkor is követi a kiválasztott pontot. A feliratozott részek között a Page Up és Page Down billentyűvel is lehet lépkedni.
- A térbeli nézet WebGL nélkül is használható. Az ingerlés, az axonágakon végigfutó jel és a modul ellenőrző kérdései a kísérlet részei maradtak.

## v1.4.4

- A mikroszkópos festés hangulatát idéző, kékes ábrán az áttetsző sejttestben közvetlenül kiválasztható a térbeli sejtmag.
- A rekonstruált dendritfa szélesebben terül el, végei fokozatosan elvékonyodnak. A sejttest térbeli felülete követi a fő nyúlványok tövét. Az ívelt axon öt mielinhüvellyel és finomabb végelágazásokkal jelenik meg.

## v1.5.0

- A neuronmodell a teljes szélességű jelenetben marad, miközben a magyarázat és a feladatok gördülnek. Az ingerlés és a kérdés teljesítése nyitja meg a digitális kísérletet.
- Továbbgörgetéskor a nézet visszaáll alaphelyzetbe, majd balról jobbra válik láthatóvá a digitális neuron. Csökkentett mozgás beállításakor a két nézet közvetlenül váltja egymást.
- Az öt súlyozó elem, a Σ összegző és a φ blokk térben forgatható és nagyítható. A φ ebben a kísérletben változatlanul továbbadja az összeget az egyetlen kimenetre.
