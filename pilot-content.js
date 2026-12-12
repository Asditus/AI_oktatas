'use strict';

const PilotContent = {
  publicUrl:'https://asditus.github.io/AI_oktatas/lesson.html',
  scenes:[
    {id:'indulas', time:'00–02 perc', short:'Indulás', title:'Hogyan tanítunk meg egy gépet dönteni?',
      prompt:'Ma ti állítotok be egy döntéshozó gépet.'},
    {id:'robot', time:'02–04 perc', short:'A kihívás', title:'Két érzékelő, két rekesz',
      prompt:'A robot megméri a gyümölcs méretét és színét. Hogyan lesz a két számból döntés?'},
    {id:'reflex', time:'04–07 perc', short:'A reflex', title:'Miért rántod el a kezed?',
      prompt:'Tippelj: melyik út indítja el a kéz mozdulatát?'},
    {id:'idegsejt', time:'07–11 perc', short:'Idegsejt', title:'Mikor tüzel az idegsejt?',
      task:'A', prompt:'Érd el a tüzelést. Utána akadályozd meg úgy, hogy mindkét erősítő hatás bekapcsolva maradjon.',
      hints:['A tüzeléshez legalább 2 pont kell.', 'Az erősítő hatások egyenként egy pontot adnak. A gátló hatás egyet levon.', 'Kapcsold be mindkét erősítő hatást, majd kapcsold be a gátlást is.']},
    {id:'neuron', time:'11–16 perc', short:'Digitális neuron', title:'Állítsd be a digitális neuront!',
      task:'B', prompt:'Csak a második súlyt változtasd meg úgy, hogy a kimenet 1 legyen.',
      hints:['A kapcsoláshoz elég elérni a küszöböt.', 'A második súly most levon az összegből.', 'Próbáld a második súlyt 0-ra állítani.']},
    {id:'valogato', time:'16–22 perc', short:'Válogatás', title:'Tanítsd meg a robotot válogatni!',
      task:'C', prompt:'Állítsd a súlyokat és a küszöböt. Kerüljön mind a hat ismert minta a jó rekeszbe.',
      hints:['Hasonlítsd össze az A2 és a B1 várt és jósolt rekeszét a táblázatban!', 'A második érzékelő súlya kezdetben nulla. Emeld, hogy a szín is számítson.', 'Próbáld mindkét súlyt 1-re, a küszöböt 4-re állítani.']},
    {id:'tanulas', time:'22–25 perc', short:'Tanulás', title:'Hogyan javít a hibán a gép?',
      prompt:'Jósolj! Mi változzon egy hibás jóslat után?'},
    {id:'halozat', time:'25–27 perc', short:'Hálózat', title:'Elég mindig egy egyenes?',
      prompt:'A két B pont egymással átellenben van. Próbáld elválasztani őket az A pontoktól!'},
    {id:'zaro', time:'27–29 perc', short:'Zárás', title:'Három kérdés a végére',
      task:'Z', prompt:'Válaszd ki mindhárom kérdésre a helyes választ.'}
  ],
  questions:{
    idegsejt:[{
      text:'Miért marad el a tüzelés, amikor mindhárom hatás aktív?',
      options:['Az erősítő hatások kikapcsoltak.', 'A gátló hatás a küszöb alá vitte az összeget.', 'Eltűnt az axon.'],
      correct:1, explanation:'1 + 1 − 1 = 1. A tüzeléshez legalább 2 pont kell.'
    }],
    neuron:[{
      text:'Mennyit ad az összeghez az 1-es bemenet, ha a súlya 0?',
      options:['Egyet.', 'A küszöbtől függ.', 'Nullát.'],
      correct:2, explanation:'Az 1 × 0 szorzat nulla. Nulla súllyal a kapcsolat bármely bemenete nulla pontot ér.'
    }],
    zaro:[
      {text:'Egy nagy bemenethez nulla súly tartozik. Mennyit ér?',
        options:['Nulla pontot.', 'Sok pontot.', 'A küszöbtől függ.'],
        correct:0, explanation:'A bemenet és a súly szorzata itt nulla.'},
      {text:'Mikor módosítja a súlyokat a bemutatott robot?',
        options:['Minden új gyümölcsnél.', 'Tanítás közben, ha eltér a jóslat a címkétől.', 'Amikor újra bekapcsoljuk.'],
        correct:1, explanation:'Tanításkor a hibából számítjuk a frissítést. Használatkor a már beállított súlyokkal számolunk.'},
      {text:'Mi segíthet, ha egyetlen egyenes kevés?',
        options:['Minden súly megduplázása.', 'Ugyanaz az egyenes még egyszer.', 'Több, küszöbdöntést végző egység összekapcsolása.'],
        correct:2, explanation:'A részszabályok eredményéből egy újabb egység összetettebb döntést állíthat elő.'}
    ]
  }
};
