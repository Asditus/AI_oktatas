# TeachAI és LearnAI

## TeachAI · Hogyan olvas a gép?

30 perces, telefonon játszható óra a 11–12. évfolyamnak. Ugyanazt a kézzel írt kettest először emberként nézzük meg, végül egy valódi, helyben futó hálóval is felismertetjük.

| Kinek? | Belépés |
|---|---|
| Tanár | [Tanóra és megoldások](https://asditus.github.io/AI_oktatas/TeachAI/#ora/kep) · [Nyomtatható QR-kód és óravezető](https://asditus.github.io/AI_oktatas/docs/tananyag/oravezeto.pdf) |
| Diák | [Telefonos belépés](https://asditus.github.io/AI_oktatas/d/) · [Közvetlenül a kísérlethez](https://asditus.github.io/AI_oktatas/TeachAI/#diak) |
| Felkészülés | [Óramenet, válaszok és a modell korlátai](docs/tananyag/oramenet.md) · [Későbbi feladatok](docs/tananyag/TODO.md) |
| Önálló tanulás | [LearnAI képeskönyv](https://asditus.github.io/AI_oktatas/LearnAI/) · [A digitális neuron](https://asditus.github.io/AI_oktatas/LearnAI/#modul/jel-utja) |
| Korábbi óra | [Gyümölcsválogató](https://asditus.github.io/AI_oktatas/TeachAI/pilot.html#ora/indulas) · [A régi óra diákjai](https://asditus.github.io/AI_oktatas/TeachAI/pilot.html#diak) · [Korábbi óravezető](docs/pilot-ora.md) |

**Órakezdés.** A diákok a QR-kódról vagy a rövid címről belépnek. A tanári nézetben indítsd a 30 perces időmérőt. Mindkét nézetben ugyanaz a kilenc feladat látszik, a tanár kérdéseket és megoldásokat is kap. A számlálóval bármelyik állomáshoz ugorhatsz. A diákok a saját telefonjukon dolgoznak, vetítés nélkül. Kérj kézjelet, és szóban jelezd a közös váltást. Az oldalak nem szinkronizálódnak. A rajz és az állomások állapota újratöltésig a böngészőben marad.

**Internet nélkül.** A [v1.16.0 offline csomagot](https://github.com/Asditus/AI_oktatas/releases/download/v1.16.0/TeachAI-1.16.0-offline.zip) csomagold ki, majd nyisd meg a `START.html` fájlt. A csomagban mindkét óra és 25 tartalék kép van. A QR-kód a nyilvános oldalra vezet. Hálózat nélkül minden használt eszközön előre ki kell próbálni a helyi példányt.

## Percterv

| Perc | Állomás | Mit kérdezz és mit figyelj? |
|---|---|---|
| 00–03 | [Képpontok](https://asditus.github.io/AI_oktatas/TeachAI/#ora/kep) | Mit olvasol ki belőle? A hiányzó vonást 255-ről 0-ra sötétítik. A magasság a fényesség. A gép tippjét még ne áruld el. |
| 03–05 | [Agy](https://asditus.github.io/AI_oktatas/TeachAI/#ora/agy) | Te mivel ismerted fel? Háló bekapcsolása, nagyítás. A pontok szemléltetnek, a kapcsolatok nem mért adatok. |
| 05–08 | [Idegsejt](https://asditus.github.io/AI_oktatas/TeachAI/#ora/sejt) | Elég egy inger? Egyszer, majd gyorsan többször érintsék a C dendritvéget. A hatások összeadódnak, küszöbátlépés után jel fut az axonon. |
| 08–12 | [Súlyok](https://asditus.github.io/AI_oktatas/TeachAI/#ora/suly) | Melyik érzékelő ingadozik? Csak C súlyát emeljék −1-ről 0-ra. A többi négy jel együtt 6. A digitális neuron értéket ad tovább. |
| 12–15 | [Élkeresés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/el) | A bal oldalt kivonjuk a jobból. A 6. sor 4. párján 0-ról 175-re nő a fényesség. Miért marad sötét a fordított él? |
| 15–19 | [Háló](https://asditus.github.io/AI_oktatas/TeachAI/#ora/halok) | B a fordított különbség. ReLU ki, majd be. A két különbség kioltja egymást, de a negatív válaszok levágása után mindkét él látszik. |
| 19–24 | [Tanítás](https://asditus.github.io/AI_oktatas/TeachAI/#ora/tanitas) | Kézzel csökkentsék a hibát. Iránypróba B, majd közepes lépés. Miért lehet rossz a nagy lépés? A gradiens az emelkedést mutatja, ezért ellenkező irányba lépünk. |
| 24–28 | [Felismerés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/iras) | Saját szám, majd Téves kettes. A 2. sor 3. mezőjét besötétítve 1-ről 2-re vált a tipp. A bemenet változott, a súlyok maradtak. |
| 28–30 | [Kitekintés](https://asditus.github.io/AI_oktatas/TeachAI/#ora/qwen) | Két nagyítás és egy blokk kiválasztása. A Qwen következő tokent pontoz. A paraméterek száma nem a neuronok száma. Zárásként különítsék el a tanítást és a kép javítását. |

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
| `TeachAI/` | A kézírásórát a `vision.js` vezérli, a `vision-stage.js` rajzol, a `vision-model.js` a `digits.js` súlyaival számol. A korábbi óra a `pilot.html` és `content.js` fájlokat használja. A `pilot-model.js` számol, a `session.js` kezeli a kísérleteket, a `cards.js` és a `stage.js` ugyanazt az állapotot mutatja. A `3d/` mappában vannak a térbeli műszerek és a szoftveres megjelenítő. |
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

[Tervezési döntések és nyitott feladatok](docs/pilot-audit.md) · [UX és elfogadási szabályok](docs/ux.md) · [Tesztek és kiadás](docs/kiadas.md) · [Források és modellhatárok](docs/sources.md) · [Eredeti képeskönyvterv](docs/TERV.md) · [MIT-licenc](LICENSE)
