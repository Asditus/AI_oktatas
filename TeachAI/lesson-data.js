'use strict';
// A single timeline for the header, teacher notes, navigation and printed guide.
const LessonData=[
  {
    id:'kep',minute:0,title:'Képpontok',heading:'Mit lát a gép?',name:'Egy számjegyből 144 szám',
    intro:'Te rögtön felismerted a kettest. Hogyan lehetne elküldeni úgy, hogy csak számokat írhatsz le?',
    why:'A kép 12 sorból és 12 oszlopból áll. Minden mező egy képpont, más néven pixel. Nyolc biten 256 fényesség fér el a fekete 0-tól a fehér 255-ig. A vonal szélén csak a mező egy részét fedi tinta, ezért szürke.',
    guide:'Mit láttok először? Bontsátok a tollvonást képpontokra. Vegyetek mintát egy teljesen fekete mezőről, és másoljátok a jelölt résbe. Miért szürkék a vonal szélei? Mi már a hiányos rajzot is felismertük. Mivel?'
  },{
    id:'agy',minute:3,title:'Agy',heading:'Mivel ismerted fel?',name:'Az agytól egyetlen sejtig',
    intro:'Másképp írjuk a kettest, mégis elolvassuk egymásét. Ezt tanulás közben az agyunkban együtt dolgozó idegsejtek teszik lehetővé.',
    why:'A látás és a felismerés több agyterület együttműködése. A nagyítás léptékváltást szemléltet. A sejtek elágazásait mért idegsejt alapján rajzoltuk, a sejtek közti kapcsolatok szemléltető példák.',
    guide:'Ki ír hurkot a kettes aljára? Miért ismerjük fel mindkét változatot? A nagyítóval lépjetek be a sejtek közé, majd válasszátok ki a kiemelt sejtet. A jelölés egy ablak a szövetre, nincs külön „kettesközpont”.'
  },{
    id:'sejt',minute:5,title:'Idegsejt',heading:'Mikor indul el a jel?',name:'Verseny a lecsengéssel',
    intro:'Az idegsejt elágazó nyúlványain, a dendriteken jelek érkeznek. Egyetlen gyenge inger hatása hamar lecseng.',
    why:'Az egymáshoz közeli serkentő ingerek hatása időben összeadódhat. Amikor a feszültség eléri a küszöböt, akciós potenciál indul az axonon. Valódi idegsejt gátló jeleket is kaphat.',
    guide:'Érintsétek meg egyszer a C pontot. Nézzétek meg a jelzőt. Most többször gyorsan, majd ugyanannyiszor lassan. Miért számít az időzítés? A digitális modellben az időzítést elhagyjuk, de megmarad több bemenet és egy kimenet.'
  },{
    id:'suly',minute:8,title:'Digitális neuron',heading:'Ki tudod szűrni a zajt?',name:'Tartsd a kimenetet 6-on',
    intro:'Öt érzékelőből egy hibás. A neuron minden jelet megszoroz egy súllyal, majd összeadja az eredményeket. Negatív összegből itt 0 lesz.',
    why:'A súly az adott bemenet hatását szabályozza. A negatív súly levon, a nulla súly kiiktatja a jelet. A ReLU egyirányú kapu. A pozitív összeget változatlanul továbbengedi, a negatív helyett nullát ad. Ebben a modellben az állandó eltolás is nulla.',
    guide:'Melyik bemenet változik? A C ponton válasszátok ki a hibás érzékelőt. Csak C súlyát növeljétek −1-ről 0-ra. A négy stabil jel együtt 6. Futtassátok le a próbát három különböző zajjal. Mikor lehet mégis hasznos a negatív súly?'
  },{
    id:'el',minute:12,title:'Élkeresés',heading:'Hol ér véget a tintavonal?',name:'Két pixel, egy érzékelő',
    intro:'Balról jobbra olvasunk. A tinta sötét, a papír világos. Ahol kilépünk a vonalból, ott hirtelen megnő a fényesség. Ez az egyik él.',
    why:'A neuron a jobb pixelből kivonja a balt. A két súly −1 és +1. A ReLU a sötétedéskor kapott negatív jelet nullára vágja. Amikor ugyanezt a szűrőt végigcsúsztatjuk a képen, mindenütt ugyanazokat a súlyokat használjuk. Ez a konvolúciós hálók egyik alapötlete.',
    guide:'Húzzátok a két ablakot a 8. sorban a tinta jobb szélére. A 8. párnál 98-ról 249-re ugrik a fényesség, a válasz 151. A 4. párnál 234-ről 84-re esik, a válasz 0. Hogyan látnánk a másik szélt is?'
  },{
    id:'halok',minute:15,title:'Háló',heading:'Hová tűnt a bal szél?',name:'Építs kétirányú élkeresőt',
    intro:'A már működő A ág csak a világosodást látja. Köss mellé egy második érzékelőt! A következő réteg egyetlen neuronnal összeadja a két választ.',
    why:'A és B ugyanazt a két fényességet ellenkező sorrendben vonja ki egymásból. Kapuk nélkül az összeadás mindig nullát ad. A két ReLU még az összeadás előtt levágja a negatív részt. Így a háló bármelyik irányú változást jelzi, az egyenletes háttéren pedig csendben marad.',
    guide:'Melyik érzékelő hiányzik? A B ág a sötétedést méri. Kössétek be, majd a két kaput kapcsoljátok ki és vissza. Próbáljátok ki a vonal mindkét oldalát. A háttér a kontroll. A kézi szűrő súlyait mi választottuk. Ki állít be több ezer súlyt?'
  },{
    id:'tanitas',minute:19,title:'Tanítás',heading:'Merre csökken a hiba?',name:'Tanítsd be a két súlyt',
    intro:'Két példán tudjuk a helyes választ. A golyó helyét két súly adja. Minél nagyobbat téved a háló, annál magasabban van a golyó.',
    why:'Az első példában csak az első, a másodikban csak a második bemenet aktív. Mindkét kívánt válasz 1. A hiba a négyzetes eltérések átlaga. A gradiens a legmeredekebb emelkedést mutatja. A gradiensmódszer az ellenkező irányba lép. A tanulási ráta szabja meg, mekkorát.',
    guide:'Húzzátok a golyót lejjebb, majd azonos rajtból válasszátok a B irányt. A közepes lépés kétszer már elég. Próbáljátok ki a nagyot is. A valódi hálóban a hibából visszafelé számítjuk ki, melyik súly mennyit számít. Ez a visszaterjesztés.'
  },{
    id:'iras',minute:24,title:'Felismerés',heading:'Mit olvas ki a háló?',name:'Most te írsz',
    intro:'Ez egy betanított háló. A rajzodból 64 tintaarányt mér. A 24 belső neuron válaszából tíz számjegyet pontoz.',
    why:'A háló 3823 kézírásmintán tanult. Más emberek 1797 rajzából 1706-ot olvasott helyesen. A magas pontszám egy adott képen sem garancia a helyes válaszra. Itt a jellemzőket a háló tanulta meg. A korábbi kézi élszűrő külön példa volt.',
    guide:'Fogadjátok el a téves saját tippeket is. A Téves kettes egy másik ember valódi kézírása. A második sor harmadik mezőjét besötétítve az első tipp 1-ről 2-re vált. A bemenet változott, a súlyok maradtak. Miben különbözik ettől a tanítás?'
  },{
    id:'qwen',minute:28,title:'Kitekintés',heading:'Mi jön a 4 után?',name:'Két sor, ugyanaz a modell',
    intro:'A számjegyolvasó tíz számot pontozott. A Qwen nyelvi modell szövegdarabokat, tokeneket pontoz. Egy számjegy is lehet egy token.',
    why:'A figyelem révén a korábbi tokenek is hatnak a folytatásra. A lapok a Qwen2.5-0.5B-Instruct 24 blokkját jelölik. Közel 490 millió paramétere van, a számjegyolvasónknak 1810. A paraméterek tanult számok, például súlyok. Ebből nem olvasható ki a neuronok száma.',
    guide:'Mindkét sor végén 4, vessző és szóköz áll. Az elsőben az 5, a másodikban a 3 kapta a legtöbb pontot. Az előzmény változott. A felvétel két külön futást mutat ugyanazokkal a súlyokkal. Zárásként kérj egy példát bemenetváltozásra és egyet tanításra.'
  }
];
if(typeof module!=='undefined')module.exports=LessonData;
