// [Prompt, choices, answer index, hint, explanation]
function questions(s){
 const old=Lab.buses(s.bus??0,0),fresh=Lab.buses(s.bus??0,1);
 return {
 pair:['Melyik párosítás illik jobban a két helyszínhez?',['Torta → éneklés, színpad → gyertyák','Torta → gyertyák, színpad → éneklés'],1,'Melyik helyen szokott gyertya lenni?','A születésnapi torta gyertyákat, a mikrofon éneklést sejtet. Más is történhet.'],
 clue:['Melyik szövegrész magyarázza, hogy az éneklés várhatóbb lett?',['a színpadon a mikrofonhoz','nagy levegőt vett','Luca'],0,'Keresd azt, ami megváltozott.','A levegővétel és a szereplő ugyanaz. A mikrofon új támpont.'],
 bioActivation:[
  'Hogyan működik az idegsejt?',
  ['Kellően erős bemenő jelek hatására kimenetet generál.','Minden beérkező ingerre külön jelet küld, az ingerrel arányos erősséggel.','A beérkező jelek közül a legerősebbet választja ki, és azt továbbítja.'],
  0,'Figyeld a küszöbsávot! Mikor fut végig a fény az axonon?',
  'A bemenő ingerek együttes hatása számít. Az idegsejt akkor indít akciós potenciált, amikor ez eléri a küszöböt.'
 ],
 neuronWeights:[
  'Minden bemenet 1, a súlyok összege −2. Az egyik súlyt 4-gyel növeled. Hogyan változik a kimenet?',
  ['−2-ről 2-re.','0-ról 2-re.','0-ról 4-re.'],
  1,'Számold ki először az új összeget, majd alkalmazd a ReLU-t a régi és az új összegre!',
  'A ReLU a −2-t nullára állítja. Egy súly 4-gyel nő, ezért az új összeg 2, amelyet a ReLU továbbad.'
 ],
 networkEffect:[
  'Miért változhat meg több kimenet, amikor csak az A bemenetet állítod?',
  ['Mert egyetlen neuron ugyanazt a számot mind az öt kimenetre küldi.','Mert a háló átírja a súlyait.','Mert mind az öt neuron megkapja A-t, és mindegyik a saját kimenetét számolja.'],
  2,'Kövesd az A bemenetből induló nyilakat!',
  'Az A bemenethez öt külön kapcsolat tartozik, egy-egy minden neuronhoz. A súlyok közben rögzítettek.'
 ],
 networkLayers:[
  'Miért hívjuk rejtettnek a középső réteget?',
  ['Mert a számait a következő réteg használja fel, és közvetlenül nem jelennek meg a háló kimenetén.','Mert a középső réteg csak akkor számol, ha az első réteg minden kimenete nulla.','Mert a középső réteg a bemeneti számokat eltárolja a következő futásig.'],
  0,'Kövesd a középső gömbökből kiinduló nyilakat! Hová érkeznek a jelek?',
  'A középső réteg a hálón belül továbbítja eredményeit. A kívül látható öt számot az utolsó réteg számolja ki.'
 ],
 wideConnections:[
  'A mintában megváltozik egy szám a hátsó sorban. Az első réteg elülső neuronjai hány bemeneti értékből számolnak?',
  ['Ötöt, az elülső síkról.','Tizenötöt, mindhárom síkról.','Negyvenötöt, a háló összes neuronjától.'],
  1,'Számold össze a bemeneti táblázat három sorának értékeit!',
  'A teljesen összekapcsolt rétegben mindegyik neuron mind a 15 bemenetet megkapja. Így a hátsó sor értékei az elülső neuronokra is hatással lehetnek.'
 ],
 qwenBlocks:[
  'Hová jut az első blokk eredménye, és mire használja a modell az utolsó blokkét?',
  ['Az elsőét a következő blokk dolgozza fel, az utolsóéból a következő szövegrész esélyeit számolja ki.','Mindkettőből közvetlenül egy új szót választ a modell.','Az első után a modell befejezi a számolást, az utolsó után az első blokk újra elindul.'],
  0,'Nyisd meg újra az első és az utolsó blokk magyarázatát!',
  'A köztes blokkok egymás eredményeit alakítják tovább. Az utolsó reprezentációból a modell a következő token lehetséges értékeihez rendel esélyeket.'
 ],
 split:['Mi történt a „torta” → „tortákról” váltáskor?',['A két eredeti darab után jött még egy.','A darabolás a szó belsejében is megváltozott.','Mindkét szó egyetlen token.'],1,'Vesd össze a két szó második darabját.','A t | orta helyett t | ort | á | kr | ól lett. A tokenhatárok nem feltétlenül követik a nyelvtani határokat.'],
 splitNew:['A „Torta!” feliraton melyik a tényleges Qwen-darabolás?',['Torta!','Tor | ta!','T | orta | !'],2,'Az első és harmadik példát a Tokenek nézetben is összevetheted.','A felirat három tokent ad: T, orta és a felkiáltójel.'],
 prefix:['Mi alapján kap esélyt az „ugat” az „A kutya” után?',['Csak az „A” alapján.','A még ki nem választott írásjel alapján.','Az „A” és a már kiválasztott „ kutya” alapján.'],2,'Nézd meg, mi kerül az eddigi szövegbe.','Az új token is az előzmény része. A macskás ágon ezért más lehetőségeket látsz.'],
 chance:['Tízszer sorsolsz a játék elejéről. Pontosan hatszor kapsz macskát?',['Lehetséges, de nem biztos.','Biztosan hatszor.','Mindig macskát kapsz.'],0,'Minden alkalommal újra mind a száz korongból húzol.','A 60% egy húzás esélye. Tíz húzás eredménye változhat.'],
 fit:['Mi változott a tortás próbamondat első és utolsó becslése között?',['Csak a próbamondat.','A súlyok. A próbamondat ugyanaz maradt.','A súlyok és a próbamondat is.'],1,'A tanítópéldák váltakoztak. Mit tartottunk végig ugyanannak az összehasonlításban?','Ugyanazzal a tortás mondattal teszteltük a modellt tanítás előtt és után.'],
 use:['Mi változott a használati kísérletben a gyertyák hiányának megadásakor?',['A kontextus, rögzített súlyok mellett.','Csak a súlyok.','Mindkettő.'],0,'Figyeld a lakat alatti számokat.','A „nincs gyertya” jel bekapcsolt. A hozzá tartozó súlyokat már a tanításkor beállítottuk.'],
 remember:['Megírod a csapatod nevét, a chatbot pedig használja a következő mondatában. Honnan veheti a nevet?',['A most megadott üzenetből.','Az éppen átírt súlyaiból.','Biztosan a tanítóadatokból.'],0,'Mit adtál oda neki a válasz előtt?','Az üzenet az aktuális bemenet része. A név felhasználásához elég a változatlan súlyokkal újra számolni.'],
 window:['A régi teremüzenet kiesett az ablakból. Melyik változtatás adja vissza a helyszínt a modellnek?',['Ismét csak azt kérdezzük, hol lesz a próba.','Az új üzenetben megismételjük a terem nevét.','A chat nézetét nagyobbra állítjuk.'],1,'Hasonlítsd össze a hosszú chatet és az emlékeztető utáni bemenetet.','Az új üzenetben ismét bekerül a terem neve a modell elé tett szövegbe.'],
 attention:['A plakát és a terem is látszik a chatben. A „Hol lesz a próba?” kérdéshez melyik részlet a közvetlen támpont?',['A helyszínt megadó szövegrész.','Az üzenetek darabszáma.','A plakát elkészülte.'],0,'Kapcsold be a támpontok kiemelését.','A teremre vonatkozó tokenek hordozzák a helyszínt. A figyelem révén a kontextus egyes részei eltérő mértékben hatnak a számításra.'],
 fact:['Melyik állítás következik Luca üzenetéből?',['Tizenhat gyertyát fújt el.','Fújáskor porcukor került az öccse pólójára.','A vendégek énekeltek.'],1,'Melyik részletet írta le Luca?','Luca beszámol a porcukorról. A tortán lévő gyertyákat viszont az üzenete kizárja.'],
 clap:['„A vendégek megtapsolták.” Mit mond erről az üzenet?',['Alátámasztja.','Cáfolja.','Nem derül ki belőle.'],2,'A hallgatás ugyanaz, mint a cáfolat?','Luca nem ír a tapsról. Ebből egyik irányban sem dönthetünk.'],
 candles:['„Luca tizenhat gyertyát fújt el.” Mit mond erről az üzenet?',['Alátámasztja.','Cáfolja.','Nem derül ki belőle.'],1,'Keresd meg, hol voltak a gyertyák.','Luca azt írja, hogy a gyertyák a konyhában maradtak. Ez cáfolja a tortán elfújt gyertyákat.'],
 unknown:['Az első válasz előtt csak a kérdés jutott el a chatbothoz. Miért hiányzott a buszszám?',['Nem képes számokat olvasni.','A most készült beosztásod nem volt a kontextusban.','A modellnek új súlyokra van szüksége.'],1,'Ki látta ekkor a beosztást?','Az általános nyelvi ismeretből nem következik, hogyan döntöttél az imént.'],
 row:['Az eredeti beosztás melyik sora bizonyítja a Borz csapat buszszámát?',[2,0,1].map(i=>['Borz','Hiúz','Vidra'][i]+' → '+old[i]+'. busz'),1,'A csapatnév és a szám együtt számít.','Az eredeti beosztásban a Borz csapat mellett a '+old[0]+'. busz szerepelt.'],
 revision:['Melyik állítás írja le a buszcsere utáni pillanatot, az új lap átadása előtt?',['A chatbot azonnal látja a változást.','A menetrend tartalmazza a változást.','A chatbotnál még a korábbi beosztás van.'],2,'A két oszlopban ugyanaz állt a Borz mellett?','A nálad módosított lap csak az átadás után kerül a chatbot kontextusába.'],
 access:['Mi támasztja alá a most érvényes választ?',['Borz','Hiúz','Vidra'].map((team,i)=>team+' → '+fresh[i]+'. busz'),0,'Keresd a kérdésben szereplő csapatot az új lapon.','Az új sor a bizonyíték. A chatbot változatlan súlyokkal kapott új adatot.'],
 searchLine:['Melyik sor támasztja alá a jelenleg érvényes pénteki nyitást?',festival.search.map(item=>item.line),1,'A dátum mellett a forrás szerepét is nézd meg.','Az október 10-i szervezői frissítés 16:00-ra módosítja a nyitást. A díszlet pakolási ideje egy másik esemény.'],
 publishTime:['Melyik sor alapján javítanád az előadás kezdését?',[festival.sources[0].lines[1],festival.sources[1].lines[1],festival.sources[2].lines[1]],1,'A kapunyitás és az előadás kezdése két külön időpont. Keresd a legfrissebb szervezői időpontot.','A május 9-i közlemény alapján az előadás a tornateremben, 18:00-kor kezdődik.'],
 publishFree:['Mit teszel az „Ingyenes a belépés” állítással?',['Közlöm, mert a friss közleményben ez áll: „A belépés ingyenes.”','Törlöm, mert a régi plakát nem tér ki rá.','Átírom fizetősre, mert változott az időpont.'],0,'Nyisd meg a helyszínváltozásról szóló közleményt.','A friss hivatalos közlemény külön sorban megerősíti az ingyenes belépést.'],
 publishParking:['Mit teszel a vendégparkolásról szóló állítással?',['Közlöm a továbbküldött üzenet alapján.','Azt írom, hogy tilos parkolni.','A szervezőktől kérek megerősítést.'],2,'Ki állítja, hogy lehet parkolni, és milyen biztosan fogalmaz?','A csoportban valaki csak találgat. A parkolásról szervezői megerősítést kell kérni.']
 };
}
