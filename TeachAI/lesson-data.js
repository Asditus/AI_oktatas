'use strict';
// A chapter is a jump target. A frame is one press of Space. Only four frames
// call for a change on the phones. There is deliberately no shared session.
const LessonData=(()=>{
 const games=[
   {id:'kep',title:'Javítsd ki a kettest!'},
   {id:'agy',title:'Az agytól a sejtig'},
   {id:'suly',title:'A hibás érzékelő'},
   {id:'iras',title:'Most te írsz'}
 ];
 const chapters=[
   {id:'kep',minute:0,title:'A postán',note:'A QR után várd meg, hogy mindenki lássa a kettest. A borítékok maguktól váltanak. A szürke mezőt a tollvonás csak részben fedi. Az ép rács maradjon kint a javítás közben.',steps:[
     ['belepes','Hogyan olvassa el a gép a kézírásodat?'],
     ['posta','Merre induljon a levél?'],
     ['kettes','Mi az első számjegy?'],
     ['nagyitas','Mit lát a számítógép?'],
     ['intenzitas','Minden képponthoz egy szám tartozik'],
     ['tinta','Honnan kerül ide a szürke?'],
     ['szurke','Egy négyzet, egyetlen érték'],
     ['javitas','Javítsátok ki a kettest!','kep']
   ]},
   {id:'rekesz',minute:5,title:'Tíz rekesz',note:'Várj egy-egy ütemet a négyesek között. A két kettesnél kérdezd meg, elég lenne-e egyetlen mintát eltárolni. Mivel ismerjük fel őket?',steps:[
     ['negy1','Melyik rekeszbe kerül?'],['negy2','És ez?'],['negy3','Még ez is?'],['negy4','És ez a macskakaparás?'],
     ['osztaly','Tíz rekesz · klasszifikáció'],
     ['egyezes','Elég egyetlen kettest eltárolni?'],
     ['elteres','Mi a közös bennük?']
   ]},
   {id:'agy',minute:7,title:'Az agytól a sejtig',note:'Nagyítsanak egészen a sejtig. A részeket a nevük elmondásakor fedd fel. A C végén először egyetlen ingert kérj. Várd meg a lecsengést, csak azután jöjjön a sorozat.',steps:[
     ['agy','Mivel ismerjük fel a kettest?','agy'],
     ['sejt','Egyetlen idegsejt'],['test','A sejttest'],['mag','A sejtmag'],['dendrit','Hol érkeznek a jelek?'],['axon','Merre halad tovább a jel?'],
     ['egyszer','Érintsétek meg egyszer a C-t!'],['gyorsan','Most többször, jó gyorsan!']
   ]},
   {id:'suly',minute:10,title:'A digitális neuron',note:'A sejtből öt bemenetet, egy összegzőt és egy kimenetet tartunk meg. A nullás súly előtt hagyj időt a tippekre. A telefonon a három próbának ugyanazt kell adnia.',steps:[
     ['atalakul','Hogyan modellezhetünk egy idegsejtet?'],
     ['pozitiv','A súly megszorozza a jelet'],['negativ','És ha a súly negatív?'],['nulla','Mi történik nulla súlynál?'],['nullvalasz','Ez a bemenet most nem számít'],
     ['atenged','A pozitív összeget továbbengedjük'],['lezar','A többi helyett nullát adunk tovább'],
     ['zaj','Legyen mindig 6 a kimenet!','suly']
   ]},
   {id:'halok',minute:13,title:'Két képpontból háló',note:'Tegyék le a telefonokat. A jobb képpontból kivonjuk a balt. A másik él előtt kérdezd meg, melyik két súlyt cserélnék fel. A következő réteg mindig azonos helyen kapott jeleket ad össze.',steps:[
     ['bekotes','Mit köthetünk az érzékelők helyére?'],
     ['papir','Két fehér képpont'],['belep','Belépünk a tintába'],['kilep','Kilépünk a tintából'],
     ['pasztaz','Hol ér véget a tollvonás?'],
     ['masik','Hogyan találjuk meg a másik szélét?'],['csere','Cseréljük fel a két súlyt!'],
     ['ketoldal','Ugyanaz a két érzékelő a másik szélen'],
     ['egyutt','Egy neuron kimenete lehet egy másik bemenete'],['jobb','Ugyanez a jobb szélen'],['hatter','Mi történik a fehér papíron?'],
     ['ivek','Milyen számokat írtam ide?'],['talp','És most?'],
     ['fuggoleges','Mi történik fentről lefelé?'],
     ['vonal','Több szomszédos oszlopban is ugyanott'],
     ['pontok','Melyik rekesz kapja a legtöbb pontot?'],['dontes','Egy vonás kétféle hatása']
   ]},
   {id:'tanitas',minute:17,title:'Ki állítja be a súlyokat?',note:'A két tiszta átmenetnél az elvárt válasz egy. Az első súly csak az első példán segít. A ködben a helyi lejtést érezzük. A négyesnél mindig ugyanabból a beállításból indulj.',steps:[
     ['cel','Két példa, két ismert válasz'],['elallit','Állítsuk mindkét súlyt nullára!'],
     ['elsosuly','Melyik szélt kapjuk vissza?'],['hiba','Mekkora a két eltérés együtt?'],
     ['volgy','Hová szeretnénk eljutni?'],['kod','Merre indulnátok a ködben?'],
     ['lepes1','Egy kis lépés lefelé'],['lepes2','Nézzük meg újra, merre lejt!'],
     ['negyes','Melyik súlyon érdemes változtatni?'],['aktiv','Ha érkezik jel'],['nemaktiv','Ha a beérkező jel nulla'],
     ['tipp','A háló tippel'],['cimke','A helyes választ ismerjük'],
     ['vissza','Melyik súly hogyan hat a hibára?'],['sok','Sok példa, apró változtatások']
   ]},
   {id:'iras',minute:21,title:'Felismeri a te kézírásodat is?',note:'A valódi háló 64 tintaarányból dolgozik. Az összes súlyt és a neurononkénti eltolásokat is tanítottuk. Legkésőbb a 25. percben ugorj az élő rajzhoz. Állj meg egy vonás közepén, hagyj legalább két perc szabad rajzolást.',steps:[
     ['ujkep','Nézzük meg a valódi számjegyolvasót!'],['nyolc','Mennyi tinta van egy mezőben?'],
     ['egy','Egyetlen neuron mind a 64 számot megkapja'],
     ['huszonnegy','Ugyanaz a kép, 24 különböző válasz'],
     ['sulypar','Ugyanaz a bemenet, más súlyok'],['tiz','A 24 választ mind a tíz kimenet megkapja'],
     ['tanitokepek','Mivel próbálnátok ki?'],['teszt','Ezekkel a kézírásokkal még nem találkozott'],
     ['eredmeny','Hányat olvasott helyesen?'],
     ['rajz','Felismeri a te kézírásodat is?','iras']
   ]}
 ];
 const frames=chapters.flatMap((c,i)=>c.steps.map(([id,title,phone],k)=>({
   id,title,phone,k,chapter:c,index:i,route:'#ora/'+c.id+(k?'/'+id:'')
 })));
 return {chapters,frames,games};
})();
if(typeof module!=='undefined')module.exports=LessonData;
