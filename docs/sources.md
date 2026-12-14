# Források és modellhatárok

A projekt saját kódjának feltételei a [MIT-licencben](../LICENSE) olvashatók. A beépített külső adatokra és könyvtárakra az alábbi, külön feltételek vonatkoznak. A forráslinkek olvasásához internet kell. A tanórai szimulációk számításai és modelljei helyben futnak.

## Agy és idegsejt

- **Agy.** A [Mint Anatomical Human Brain](https://mint.gg/free-3d-models/anatomical-human-brain) CC0 modelljéből származik a `shared/brain/` alatti geometria és a felület alapja. A megvilágítás, a kiemelések és az érrajzolat a szemléltetést szolgálják. A belső háló pontjai és előjeles kapcsolatai kitalált adatok. A térbeli közelségükből nem lehet agyi működésre következtetni.
- **Rekonstrukció.** NeuroMorpho.Org, RRID SCR_002145, Allman archívum, [NMO_01051, 04a_pyramidal4aACC](https://neuromorpho.org/neuron_info.jsp?neuron_name=04a_pyramidal4aACC), [SWC-adat](https://github.com/OpenSourceBrain/NeuroMorpho/blob/8ea5151d4d68a98b9c39a10f7c9085feef7d18b0/SWC/04a_pyramidal4aACC.CNG.swc). [Felhasználási feltételek](https://www.neuromorpho.org/useterm.jsp) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Az emberi piramissejt dendritfájának léptékét és vastagságát a képernyőhöz igazítottuk. Az öt kiemelt kontaktus, a myelinhüvelyekkel ellátott elágazó axon és a két következő sejt oktatási kiegészítés. Kapcsolódó közlemények [Watson, Jones és Allman, 2006](https://pubmed.ncbi.nlm.nih.gov/16797136/) és [Tecuatl, Ljungquist és Ascoli, 2024](https://doi.org/10.1096/fba.2024-00048).
- **Jelátvitel.** Az [OpenStax akciós potenciálról](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential) és [szinaptikus kommunikációról](https://openstax.org/books/anatomy-and-physiology-2e/pages/12-5-communication-between-neurons) szóló fejezete, valamint [Purves és munkatársai az összegződésről](https://www.ncbi.nlm.nih.gov/books/NBK11104/) alapján. A két alkalmazásban ugyanaz az időben lecsengő gerjesztés működik. A gátlás lehet összetettebb a kivonásnál. Erősebb ingerlésből nem következik nagyobb amplitúdójú akciós potenciál.

## Mesterséges neuron és gépi tanulás

- **Öt jel.** A szorzatokat összeadjuk, majd a ReLU a pozitív összeget továbbadja, a negatívot nullára vágja. Nulla bemenő összegnél a kimenet is nulla. Az [aktivációs függvényekről szóló Google-tananyag](https://developers.google.com/machine-learning/crash-course/neural-networks/activation-functions) magyarázza, miért van szükség nemlineáris műveletre.
- **Képeskönyv.** A [Qwen2.5-0.5B-Instruct modellkártya](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct) és a [konfiguráció](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct/blob/main/config.json) alapján készült az architektúra-nézet. A tokenpéldák és a rögzített folytatások a helyi tananyag részei. A böngésző nem tölti le a nyelvi modell súlyait.

## Megjelenítő és eszközök

A Three.js r187 könyvtár és a RoundedBoxGeometry kiválasztott részeit a `tools/build-three.cjs` csomagolja a statikus oldalba. A [Three.js MIT-licence](../shared/vendor/THREE-LICENSE.txt) a csomag része. A [Raycaster](https://threejs.org/docs/pages/Raycaster.html) a kattintás helyén a térbeli objektumot keresi. A saját szoftveres rajzoló ugyanazt a geometriát és feladatállapotot kapja. Az eredeti agy, idegsejt és digitális neuron saját megjelenítője megmaradt.

A QR-kódokat a Python `qrcode` 8.2 könyvtárral generáljuk, az eredményt böngészőben raszterizálva jsQR-rel olvassuk vissza. A fejlesztői függőségeket a `package-lock.json` rögzíti. A tanórai alkalmazásokhoz ezek telepítése nem szükséges.

## TeachAI · A digitális neuron

A postai jelenet tizenkét fiktív borítékja generált, fotóhatású illusztráció. Az irányítószámokat a vetítés rajzolja rájuk. A váci boríték kettesét programozott tollvonásból mintavételezzük. A 12 × 12 képpont szürkeértékei a fehér háttér arányát mutatják 0 és 255 között. Az élkereső a szomszédos képpontok különbségét használja. A tíz oszlopos vonáspélda kézzel beállított pontszámokkal szemlélteti a döntést.

A számjegyminták forrása E. Alpaydin és C. Kaynak (1998), [Optical Recognition of Handwritten Digits](https://doi.org/10.24432/C50P49), UCI Machine Learning Repository. [CC BY 4.0 licenc](https://creativecommons.org/licenses/by/4.0/). A mezők értékét 16-tal osztottuk. A tanítóképek és a tesztképek válogatása ugyanezzel a licenccel érhető el.

A két súlyos bevezető példa hibája a két négyzetes eltérés átlaga. Az első súly az egyik átmenet, a második a másik átmenet válaszát állítja. A szemléltetett lépésekben mindkét súly a hátralévő távolság felével közelít az 1-hez.

A tényleges 64 → 24 → 10 háló közvetlenül a 64 tintaarányból dolgozik. Az első réteg ReLU-t, a kimenet softmaxot használ, tanításkor a hibát keresztentrópiával mérjük. A rajz középre kerül, 32 × 32-es képre méretezzük, majd 4 × 4 mezőnként átlagoljuk a fedettséget. A százalékok a modell válaszának megoszlását jelzik. A 13 másik embertől származó tesztadatokon elért 1706 / 1797 találatból nem következik azonos pontosság az érintőképernyős rajzokon.

A `docs/tananyag/tanitas.cjs` az eredeti `optdigits.tra` és `optdigits.tes` fájlokkal futtatható. A véletlenszám-generátor kezdőértéke 20261215. A 3823 tanítókép 20 bejárásakor a csoportméret 32, a tanulási ráta 0,15. A `training-data.js` az első bejárás három egymást követő csoportjának felvétele. A négyeshez kapcsolt két súly +0,5-ös próbája két külön gondolatkísérlet azonos kezdőállapotból. A felismerő végleges súlyait a `digits.js` tartalmazza. A rajzolás ezeket nem módosítja.
