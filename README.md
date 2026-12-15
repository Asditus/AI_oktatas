# TeachAI és LearnAI

## A digitális neuron · Hogyan olvassa el a gép a kézírásodat?

Egy 30 perces, tanár által vezetett foglalkozás a 11–12. évfolyamnak. Ugyanannak a kézzel írt kettesnek a nyomát követjük a borítéktól a képpontokon és a neuronokon át a saját rajzok felismeréséig.

| Az órához | Megnyitás |
|---|---|
| Tanári szöveg és színpadi utasítások | [A teljes leirat Markdownban](docs/tananyag/oramenet.md) |
| Kivetítő | [Tanári vetítés](https://asditus.github.io/AI_oktatas/TeachAI/) |
| Tanulói telefon | [asditus.github.io/AI_oktatas/d/](https://asditus.github.io/AI_oktatas/d/) |

Nyisd meg a vetítést, és kérd meg a diákokat, hogy olvassák be a QR-kódot. Akinél megjelent a kettes, megvárja a jelzésedet. Az időmérőt a **T** billentyűvel indíthatod vagy állíthatod meg. **Szóköz** vagy **→** léptet, **←** visszalép. A felső fejezetnév vagy az **M** megnyitja a tartalomjegyzéket. **F** teljes képernyő, **J** tanári jegyzet, **Q** QR-kód. Az időmérő sosem vált diát.

A vetítés alján felirat jelzi, mikor van feladat a telefonon. Mondd be a sorszámot. A diákok a **Tovább** gombbal vagy a felső számlálóból léphetnek. Elakadáskor is továbbenged a felület. Az oldalak egymástól függetlenek, nincs bejelentkezés, névsor vagy távvezérlés. A rajz, a tipp és az állapot a lapon belül marad, frissítéskor törlődik.

## Menetrend

| Perc | Vetítés | Telefon |
|---|---|---|
| 0–5 | [A postán](https://asditus.github.io/AI_oktatas/TeachAI/#ora/kep) · a 0 fekete, a 255 fehér. | [01 · Kettes](https://asditus.github.io/AI_oktatas/d/#diak/kep) · Egy koppintással mintát vesznek, kettővel festenek. Az **Eredeti kép** gombbal összevethetik a javítást a hibátlan kettessel. |
| 5–7 | [Tíz rekesz](https://asditus.github.io/AI_oktatas/TeachAI/#ora/rekesz) · különböző rajz, azonos számjegy. | A vászonra figyelnek. |
| 7–10 | [Az agytól a sejtig](https://asditus.github.io/AI_oktatas/TeachAI/#ora/agy) · részek, küszöb, lassított ingerület. | [02 · Idegsejt](https://asditus.github.io/AI_oktatas/d/#diak/agy) · Két nagyítás után egyszer, majd gyors egymásutánban megérintik a C-t. |
| 10–13 | [A digitális neuron](https://asditus.github.io/AI_oktatas/TeachAI/#ora/suly) · súly, összeg, ReLU. | [03 · Érzékelő](https://asditus.github.io/AI_oktatas/d/#diak/suly) · Az öt jelgörbéről megkeresik a változó bemenetet, majd a C súlyát −1-ről 0-ra állítják. Az 5, 2, 0 helyett 6, 6, 6 lesz a három válasz. |
| 13–17 | [Két képpontból háló](https://asditus.github.io/AI_oktatas/TeachAI/#ora/halok) · él, vonal, besorolás. | Leteszik a telefont. |
| 17–21 | [Tanítás](https://asditus.github.io/AI_oktatas/TeachAI/#ora/tanitas) · két példa, két súly, lejtő és visszaterjesztés. | Megmutatják, merre indulnának. |
| 21–26 | [Valódi felismerő](https://asditus.github.io/AI_oktatas/TeachAI/#ora/iras) · 64 bemenet, 24 belső neuron, 10 kimenet. | [04 · Saját rajz](https://asditus.github.io/AI_oktatas/d/#diak/iras) · Szabad rajzolás élő tippekkel. |

A vetítésen két helyen követheted a diákok ötleteit. Az élkeresőben húzd vízszintesen a keretet a kettesen. Ugyanannak a két képpontnak az értéke fut mindkét neuronhoz. A hibafelületen húzd a pontot abba az irányba, amerre az osztály indulna. Mindkét példán rögtön látszik, javult-e a válasz. A következő szóköz a leirat szerinti példát hozza. [Két élérzékelő](https://asditus.github.io/AI_oktatas/TeachAI/#ora/halok/egyutt) · [Két súly hibafelülete](https://asditus.github.io/AI_oktatas/TeachAI/#ora/tanitas/volgy)

**Időtartalék** · 4 perc a csatlakozásra, válaszokra, váltásokra. Legkésőbb a 25. percben nyomj **R**-t az [élő rajzhoz](https://asditus.github.io/AI_oktatas/TeachAI/#ora/iras/rajz). Állj meg egy vonás közepén. Hagyd a diákokat legalább két percig kísérletezni. A rajz a zárókép.

**Tartalék** · [Egyoldalas nyomtatható óravezető](docs/tananyag/oravezeto.pdf) és [v2.2.0 offline csomag](https://github.com/Asditus/AI_oktatas/releases/download/v2.2.0/TeachAI-2.2.0-offline.zip). Csomagold ki, majd nyisd meg a `START.html` fájlt. A csomagban hét tartalék kép van. A QR a nyilvános diákoldalra mutat. Internet nélkül minden használt eszközön külön helyi példány szükséges.

Az önálló [LearnAI képeskönyv](https://asditus.github.io/AI_oktatas/LearnAI/) külön tananyag. A tanári vetítésből a jegyzeten át is megnyitható.

## LearnAI · nyolc modul négy szinten

| Szint | Modulok | Idő |
|---|---|---:|
| 1. Alapok | A digitális neuron · Tippeld meg a folytatást · Szövegből darabok | 20 perc |
| 2. A modell működése | A modell tanul · Mit lát a modell? | 11 perc |
| 3. Valóság és források | Jól hangzik. Igaz is? · Add oda a hiányzó információt! | 10 perc |
| 4. Ellenőrzés a gyakorlatban | Mehet a plakátra? | 7 perc |

Az eligazodásra és a váltásokra 2 perc jut. A szinten belül tetszőleges a sorrend. Minden modul automatikusan értékelt ellenőrzéssel zárul, majd visszavisz a modultérképre. A következő szintet az előző szint teljesítése nyitja.

A tervezési sablon, modulötletek és hiányosságok a [MODULOK.md](docs/MODULOK.md) fájlban olvashatók.

### Az idegsejttől a Qwenig

A 12 perces **A digitális neuron** modul hat állomáson mutatja be a jel útját. A forgatható ábrákon kattintással nyithatók meg a magyarázatok. Minden állomáshoz tartozik feladat és ellenőrző kérdés. [A modul megnyitása](https://asditus.github.io/AI_oktatas/LearnAI/#modul/jel-utja)

1. **Emberi idegsejt.** A dendritek ingerlése akciós potenciált válthat ki. A fény az axonon át a részletesen ábrázolt fogadó sejtekhez fut, és a továbbtüzelő sejt is felvillan.
2. **Digitális neuron.** A tanuló öt súlyt állít be, hogy a ReLU kimenete 6 legyen. A vezetékek fölött követhetők a szorzatok, az összeg és a kapu eredménye.
3. **Egyrétegű háló.** Öt egész bemenetből öt egész kimenet készül. Mind az öt neuron kiválasztható, és leolvasható a hozzá tartozó öt súly.
4. **Háromrétegű háló.** Két osztódással új rétegek jelennek meg. A bemenet két másodpercenként változik. Az új kimenet a fényjel beérkezésekor jelenik meg.
5. **Térbeli háló.** A három, egyenként 5 × 3-as réteg 15 egész bemenetet alakít 15 egész kimenetté. A táblázatok együtt mutatják az összes értéket. A hálóban 675 súly van.
6. **Qwen2.5-0.5B-Instruct.** A valós modell 24 blokkja tokenenként 896 értékkel dolgozik. Egy blokk neurális része 4864 értékre bővít, majd visszatér 896-ra. A feladat két, helyi futtatásból rögzített angol mondatfolytatást hasonlít össze tokenenként. [Qwen-konfiguráció](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json) · [A mintákhoz használt GGUF-modell](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF)

## Fejlesztés és ellenőrzés

| Hely | Tartalom |
|---|---|
| `TeachAI/` | A kézírásórát a `vision.js` vezérli. A `lesson-data.js` a percterv, az `activities.js` kezeli a feladatokat, a `handwriting.js` a közös rajztáblát, a `vision-model.js` a `digits.js` súlyaival számol. A `3d/` mappában vannak a térbeli műszerek és a szoftveres megjelenítő. |
| `LearnAI/` | A nyolc modul, a térkép, az értékelés, a Qwen-minták és a saját haladás kezelése. A korábbi `TeachAI.modules.1` mentés megmarad. |
| `shared/` | Közös matematikai modell, stílus, `brain/` és `neuron/` megjelenítők, valamint a helyben futó Three.js. |
| `index.html`, `lesson.html`, `d/` | A régi belépők átirányítása és a telefonos oldal önálló HTML-je. |
| `tests/`, `tools/` | Modell-, böngésző- és elrendezési tesztek, generátorok és kiadás. |

A két alkalmazás szerver nélkül is elindítható a saját `index.html` fájljával. A gyors ellenőrzéshez elegendő a Node.js.

```powershell
node test.cjs
node tests/site.cjs
# Playwright és Chrome telepítése után
$env:CHANNEL = "chrome"
node tests/vision.cjs
node tests/gestures.cjs
node tests/guide.cjs
```

[Kiadások és döntések](docs/valtozasok.md) · [UX és elfogadási szabályok](docs/ux.md) · [Tesztek és kiadás](docs/kiadas.md) · [Források és modellhatárok](docs/sources.md) · [Tanóraterv és korábbi termékvízió](docs/TERV.md) · [MIT-licenc](LICENSE)
