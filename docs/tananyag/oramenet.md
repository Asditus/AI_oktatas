# Hogyan olvas a gép?

**TeachAI · 11–12. évfolyam · 30 perc**

[Tanári nézet](../../TeachAI/index.html#ora/kep) · [Diákok](../../TeachAI/index.html#diak) · [Nyomtatható óravezető](oravezeto.pdf)

Az óra végén a diák saját példán különbözteti meg a bemenet javítását a tanulástól. El tudja mondani, hogyan lesz a pixelekből súlyozott jel, a jelekből összetett döntés, és hogyan segít a hiba a súlyok javításában.

## Óra előtt

Add meg a rövid címet az osztálynak, vagy nyomtasd ki a QR-kódot. A telefonok még az óra előtt nyissák meg az első feladatot. Vetítés nem kell. Ha nincs elég készülék, páronként váltson kezet a telefon. A tanári órát a 30:00 gombbal indítsd. A megoldásokat a „Tanári kérdés és megoldás” fül rejti.

Mondd be a sorszámot. Kérj először tippet, adj időt az érintésre, majd kérj kézjelet a „Megoldva” feliratnál. Amikor mindenki elkészült, kérj egy rövid indoklást, és jelezd a közös váltást. A fejléc számlálója megnyitja a tartalomjegyzéket. A készülékek önállóak, a felület nem továbbítja a rajzot vagy a haladást. Újratöltéskor elölről indul az adott feladat.

## Percterv

| Perc | Állomás | Mit kérdezz és mit figyelj? |
|---|---|---|
| 00–03 | [Képpontok](../../TeachAI/index.html#ora/kep) | A kettest bontsátok 12 × 12 képpontra. Fekete mintával töltsétek ki a rést. A fekete 0, a fehér 255. Miért szürke a vonal széle? |
| 03–05 | [Agy](../../TeachAI/index.html#ora/agy) | Mivel ismerted fel? A nagyítóval lépjetek a sejtek közé, majd válasszátok ki a kiemelt idegsejtet. A kapcsolatok szemléltetnek. |
| 05–08 | [Idegsejt](../../TeachAI/index.html#ora/sejt) | Elég egy inger? Egyszer, majd gyorsan többször érintsék a C dendritvéget. A hatások összeadódnak, küszöbátlépés után jel fut az axonon. |
| 08–12 | [Súlyok](../../TeachAI/index.html#ora/suly) | Melyik jel ingadozik? Válasszátok C-t. A súlyát −1-ről 0-ra emelve a kimenet mindhárom zajpróbán 6 lesz. |
| 12–15 | [Élkeresés](../../TeachAI/index.html#ora/el) | A 8. sorban csúsztassátok a keretet a 8. párra. A 98-ról 249-re ugrás jele 151. A fordított irányt a ReLU levágja. |
| 15–19 | [Háló](../../TeachAI/index.html#ora/halok) | Kössétek be a sötétedést jelző B ágat. ReLU ki, majd be. A két különbség kapuk nélkül kioltja egymást. Próbáljátok ki mindkét szélt. |
| 19–24 | [Tanítás](../../TeachAI/index.html#ora/tanitas) | Mozgassátok lejjebb a golyót. Iránypróba B, majd két közepes lépés. A gradiens az emelkedést mutatja, ezért ellenkező irányba lépünk. |
| 24–28 | [Felismerés](../../TeachAI/index.html#ora/iras) | Saját szám, majd Téves kettes. A 2. sor 3. mezőjét besötétítve 1-ről 2-re vált a tipp. A bemenet változott, a súlyok maradtak. |
| 28–30 | [Kitekintés](../../TeachAI/index.html#ora/qwen) | Tippeljetek a 4 után mindkét sorban. A Qwen első tippje 5, majd 3. Az előzmény változott. Mikor módosulnak a súlyok? |

## Mire jusson idő?

A percek magyarázatot, kísérletet és váltást együtt tartalmaznak. A 19. és a 24. perc a két fő ellenőrzőpont. Csúszáskor hagyd el a nagy tanítási lépéssel végzett ellenpróbát és a második saját rajzot. A kétféle változtatás összevetését őrizd meg. Ha elakad valaki, az ábra alatti kezelőszervekkel is elérhető a megoldás. Az időbeosztás terv, a csoport tényleges megoldási idejét az órán kell mérni.

## Mi történik a modellben?

- A nyitó tollvonásból képpontonként 16 × 16 mintával számítjuk a fényességet. A 8. sor 6. mezőjét javítjuk. Az élszűrő ugyanezen a képen működik. A felismerőben másik, valódi kézírásmintát javítunk.
- A UCI minták 8 × 8 mezőjében 0–16 kitöltött képpontot mértek. A hálóban ez 0–1 tintaarány, a képen kerekített, fordított 0–255 fényesség. A telefonon a rajzot középre igazítjuk és lekicsinyítjük. A rajzok eloszlása eltérhet a tesztképekétől.
- A kézi élszűrő a megosztott súlyok példája. A számjegyolvasó külön, teljesen összekötött háló, a köztes jellemzőit tanulta. A 64 bemenetet 24 ReLU-egység és 10 kimenet követi. A súlyok és az eltolások együtt 1810 paramétert adnak. A kijelzett százalékok a tíz pontszám softmax értékei, nem garantált találati arányok.
- A völgy két külön példához tartozó két súlyt mutat. Az egyik példán csak az első, a másikon csak a második jel aktív, mindkét célérték 1. A négyzetes eltérések összegének felét látjuk. A tanítás lépésméretei 0,08, 0,65 és 2,1. Ez utóbbinál a rajttól mérve nő a hiba. A számjegyolvasó tanításakor keresztentrópiát és visszaterjesztést használunk.
- 30 ember 3823 mintájából 3751 helyes a tanítóhalmazon. Másik 13 ember 1797 mintájából 1706 helyes a teszten (94,94%). A bemutatott tévesztés válogatott eset. A mérést a kiadott, hét tizedesre kerekített súlyokon végeztük.
- A Qwen2.5-0.5B-Instruct 24 blokkjában tokenenként 896 számot dolgoz fel. A blokk neurális részének belső szélessége 4864. A két rögzített futásban az utolsó szóköz utáni tokeneket hasonlítjuk össze. A böngésző nem futtat nyelvi modellt.

## Megismételhető tanítás és források

Az [eredeti adatok](https://archive.ics.uci.edu/static/public/80/optical+recognition+of+handwritten+digits.zip) kicsomagolása után a projektgyökérből futtatható a `node docs/tananyag/tanitas.cjs ADATMAPPÁD` parancs. Az optdigits.tra és optdigits.tes fájlokat használja. A TeachAI/digits.js modelladatait újraírja. A kezdőérték 20261215, a tanítás 20 körös, a csoportméret legfeljebb 32, a tanulási ráta 0,15. Az órához nincs szükség újratanításra.

[Adatok és licencek](../sources.md) · [OpenStax, szinapszisok](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-5-communication-between-neurons) · [Aktivációk](https://developers.google.com/machine-learning/crash-course/neural-networks/activation-functions) · [Éldetektálás](https://d2l.ai/chapter_convolutional-neural-networks/conv-layer.html) · [Qwen-konfiguráció](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json)
