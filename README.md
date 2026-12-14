# TeachAI és LearnAI

## TeachAI · Hogyan olvas a gép?

30 perces, telefonon játszható óra a 11–12. évfolyamnak. Egy kettes vonalából indulunk, zajt szűrünk, éleket keresünk, majd egy valódi, helyben futó hálóval saját számjegyeket és egy félreolvasott mintát vizsgálunk.

| Kinek? | Belépés |
|---|---|
| Tanár | [Tanóra és megoldások](https://asditus.github.io/AI_oktatas/TeachAI/) · [Nyomtatható QR-kód és óravezető](https://asditus.github.io/AI_oktatas/docs/tananyag/oravezeto.pdf) |
| Diák | [Telefonos belépés](https://asditus.github.io/AI_oktatas/d/) · [Közvetlenül a kísérlethez](https://asditus.github.io/AI_oktatas/TeachAI/#diak) |
| Felkészülés | [Óramenet, válaszok és a modell korlátai](docs/tananyag/oramenet.md) · [Későbbi feladatok](docs/tananyag/TODO.md) |
| Önálló tanulás | [LearnAI képeskönyv](https://asditus.github.io/AI_oktatas/LearnAI/) · [A digitális neuron](https://asditus.github.io/AI_oktatas/LearnAI/#modul/jel-utja) |

**Órakezdés.** A diákok a QR-kódról vagy a rövid címről belépnek. A tanári nézetben indítsd a 30 perces időmérőt. Mindkét nézetben ugyanaz a kilenc feladat látszik, a tanár kérdéseket és megoldásokat is kap. A diák a megoldás után léphet tovább a nyíllal. A számlálóval bármelyik állomáshoz ugorhattok. A diákok a saját telefonjukon dolgoznak, vetítés nélkül. Kérj kézjelet, és szóban jelezd a közös váltást. Az oldalak nem szinkronizálódnak. A rajz és az állomások állapota újratöltésig a böngészőben marad.

**Internet nélkül.** A [v2.0.0 offline csomagot](https://github.com/Asditus/AI_oktatas/releases/download/v2.0.0/TeachAI-2.0.0-offline.zip) csomagold ki, majd nyisd meg a `START.html` fájlt. A csomagban a két alkalmazás és 9 tartalék kép van. A QR-kód a nyilvános oldalra vezet. Hálózat nélkül minden használt eszközön előre ki kell próbálni a helyi példányt.

## Percterv

| Perc | Állomás | Mit kérdezz és mit figyelj? |
|---|---|---|
| 00–03 | [Képpontok](https://asditus.github.io/AI_oktatas/TeachAI/) | A kettest bontsátok 12 × 12 képpontra. Fekete mintával töltsétek ki a rést. A fekete 0, a fehér 255. Miért szürke a vonal széle? |
| 03–05 | [Agy](https://asditus.github.io/AI_oktatas/TeachAI/#ora/agy) | Mivel ismerted fel? A nagyítóval lépjetek a sejtek közé, majd válasszátok ki a kiemelt idegsejtet. A kapcsolatok szemléltetnek. |
| 05–08 | [Idegsejt](https://asditus.github.io/AI_oktatas/TeachAI/#ora/sejt) | Elég egy inger? Egyszer, majd gyorsan többször érintsék a C dendritvéget. A hatások összeadódnak, küszöbátlépés után jel fut az axonon. |
| 08–12 | [Súlyok](https://asditus.github.io/AI_oktatas/TeachAI/#ora/suly) | Melyik jel ingadozik? Válasszátok C-t. A súlyát −1-ről 0-ra emelve a kimenet mindhárom zajpróbán 6 lesz. |
| 12–15 | [Élkeresés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/el) | A 8. sorban csúsztassátok a keretet a 8. párra. A 98-ról 249-re ugrás jele 151. A fordított irányt a ReLU levágja. |
| 15–19 | [Háló](https://asditus.github.io/AI_oktatas/TeachAI/#ora/halok) | Kössétek be a sötétedést jelző B ágat. ReLU ki, majd be. A két különbség kapuk nélkül kioltja egymást. Próbáljátok ki mindkét szélt. |
| 19–24 | [Tanítás](https://asditus.github.io/AI_oktatas/TeachAI/#ora/tanitas) | Mozgassátok lejjebb a golyót. Iránypróba B, majd két közepes lépés. A gradiens az emelkedést mutatja, ezért ellenkező irányba lépünk. |
| 24–28 | [Felismerés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/iras) | Saját szám, majd Téves kettes. A 2. sor 3. mezőjét besötétítve 1-ről 2-re vált a tipp. A bemenet változott, a súlyok maradtak. |
| 28–30 | [Kitekintés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/qwen) | Tippeljetek a 4 után mindkét sorban. A Qwen első tippje 5, majd 3. Az előzmény változott. Mikor módosulnak a súlyok? |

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
| `TeachAI/` | A kézírásórát a `vision.js` vezérli. A `lesson-data.js` a percterv, az `activities.js` kezeli a feladatokat, a `vision-stage.js` a rajztáblát, a `vision-model.js` a `digits.js` súlyaival számol. A `3d/` mappában vannak a térbeli műszerek és a szoftveres megjelenítő. |
| `LearnAI/` | A nyolc modul, a térkép, az értékelés, a Qwen-minták és a saját haladás kezelése. A korábbi `TeachAI.modules.1` mentés megmarad. |
| `shared/` | Közös matematikai modell, stílus, `brain/` és `neuron/` megjelenítők, valamint a helyben futó Three.js. |
| `index.html`, `lesson.html`, `d/` | A korábbi képeskönyv- és óralinkek átirányítása, illetve a rövid diákcím. |
| `tests/`, `tools/` | Modell-, böngésző- és elrendezési tesztek, időzített próba, generátorok és kiadás. |

A két alkalmazás szerver nélkül is elindítható a saját `index.html` fájljával. A gyors ellenőrzéshez elegendő a Node.js.

```powershell
node test.cjs
node tests/site.cjs
# Playwright és Chrome telepítése után
$env:CHANNEL = "chrome"
node tests/vision.cjs
```

[Kiadások és döntések](docs/valtozasok.md) · [UX és elfogadási szabályok](docs/ux.md) · [Tesztek és kiadás](docs/kiadas.md) · [Források és modellhatárok](docs/sources.md) · [Eredeti képeskönyvterv](docs/TERV.md) · [MIT-licenc](LICENSE)
