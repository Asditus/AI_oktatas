# TeachAI modulrendszer fejlesztési terve

**Cél.** Négy szintbe rendezett, szinten belül tetszőleges sorrendű önálló tanóra.

**Terv.** A jóváhagyott tananyag és az osztály szerződése a [MODULOK.md](../../MODULOK.md) fájlban szerepel. Ez a 2026. december 6-i terv az azóta LearnAI néven elérhető képeskönyvhöz tartozik.

## 1. Sablon, állapot és navigáció

- [x] A `modules.js` fájlban a `CourseModule` példányok tárolják a modul adatait és a teljesítés feltételeit. Az `app.js` nyolc példányt regisztrál.
- [x] A `TeachAI.modules.1` mentésben az azonosítónkénti állapot és a lezárás jelzője szerepel. A `TeachAI.1` mentés kompatibilis válaszai átkerülnek.
- [x] Szintzár a kártyákon és a hash útvonalakon. A régi fejezetlinkek a hozzájuk tartozó modulra mutatnak.
- [x] A modul lezárása a kezdőlapon az előző kártyához vagy az új szinthez visz, és oda helyezi a fókuszt.

## 2. Kísérletek és diákfelület

- [x] A `questions.js` megtartja a használható kérdéseket, és kiegészül a kontextus, a keresőeszköz és a záró szerkesztési helyzet értékelésével.
- [x] Az `app.js` külön modulban mutatja be a tokenizálást és a válasz építését. A forráskísérlethez keresési szimuláció, a zárómodulhoz új forrásellenőrzési döntések kerülnek.
- [x] A `style.css` szintenként egy sorba rendezi a kártyákat, keskeny képernyőn tördel. A szürke állapot szöveggel is megjelenik.
- [x] A kártya másolata a bemutatott helyéről fordul meg, majd a nézet méretére nyílik. Billentyűzettel azonos funkció érhető el. Csökkentett mozgásnál közvetlen az átlépés.

## 3. Ellenőrzés és kiadás

- [x] A `test.cjs` ellenőrzi a sorrendfüggetlen első szintet, a zárat közvetlen linknél, a részleges mentést, a befejezés utáni visszatérést, az adatforrásokat és az új szint feloldását.
- [x] Asztali, ultraszéles és mobilnézet vizsgálata, a korábbi agy- és Qwen-interakciókkal. A mozgásos és csökkentett mozgású útvonal is bejárható.
- [ ] A v1.4.0 Git-kiadása és az élő GitHub Pages ellenőrzése.
