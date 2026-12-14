'use strict';
// Rebuild the existing one-page emergency guide from the actual chapter list.
const {launch}=require('../tests/lesson-driver.cjs');
const {chapters}=require('../TeachAI/lesson-data.js');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
(async()=>{
 const dir='docs/tananyag/';
 const plan=await fs.readFile(dir+'oramenet.md','utf8');
 const rows=[...plan.matchAll(/^## (\d+)–(\d+)\. perc · (.+)$/gm)];
 assert.equal(rows.length,chapters.length);
 const url='https://asditus.github.io/AI_oktatas/';
 const qr=await fs.readFile('assets/qr-vision.svg','utf8');
 const phone=['01 · Kettes','','02 · Idegsejt','03 · Érzékelő','','','04 · Rajz'];
 const browser=await launch();
 try{
   const p=await browser.newPage();
   await p.setContent(`<!doctype html><html lang="hu"><meta charset="utf-8"><title>TeachAI · A digitális neuron</title>
   <style>@page{size:A4;margin:13mm}body{margin:0;color:#16382e;font:10.7pt/1.36 "Segoe UI",sans-serif}h1{font:29pt Georgia;margin:7pt 0}
   header{display:flex;align-items:center;justify-content:space-between}svg{width:37mm;display:block}
   a{color:#176045;text-decoration:none;font-weight:bold}section{display:grid;grid-template-columns:16mm 39mm 1fr;border-top:1px solid #a1c7bb;padding:9pt 0;gap:2mm}
   b,time{color:#18634c;font-weight:650}footer{background:#e2eee8;padding:10pt;margin-top:8pt}
   p{margin:10pt 0 15pt}small{display:block;color:#a94c22;font-size:9.2pt;margin-top:4pt;font-weight:bold}</style>
   <header><div><b>TeachAI · 11-12. évfolyam · 30 perc</b><h1>A digitális neuron</h1>
   <a href="${url}TeachAI/#ora/kep">Vetítés</a> · Telefonon <a href="${url}d/">asditus.github.io/AI_oktatas/d/</a></div>
   <a href="${url}d/">${qr}</a></header>
   <p><b>Szóköz</b> tovább · <b>←</b> vissza · <b>M</b> fejezetek · <b>Q</b> QR-kód · <b>F</b> teljes képernyő · <b>T</b> időmérő<br>
   A telefonon a diákok a szóbeli jelzésedre lépnek. A négy telefonos váltást a vetítés alja jelzi.</p>
   ${chapters.map(({minute,title,id,note},i)=>{
     assert.equal(+rows[i][1],minute);
     const range=rows[i].slice(1,3).map(n=>n.padStart(2,'0')).join('-');
     return `<section><time>${range}</time><div><a href="${url}TeachAI/#ora/${id}">${title}</a>${phone[i]?`<small>${phone[i]}</small>`:''}</div><div>${note}</div></section>`;
   }).join('')}
   <footer><b>4 perc tartalék.</b> Időcsúszáskor nyomd meg az <b>R</b> gombot a vetítésben, vagy nyisd meg az <a href="${url}TeachAI/#ora/iras/rajz">élő rajzot</a>. A diákok válasszák a 04-es feladatot. A rajz marad a zárókép.</footer></html>`);
   const pdf=(await p.pdf({preferCSSPageSize:true,printBackground:true,tagged:true})).toString('latin1');
   assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length,1);
   for(const c of chapters)assert(pdf.includes('#ora/'+c.id));
   await fs.writeFile(dir+'oravezeto.pdf',Buffer.from(pdf.replace(/D:\d{14}/g,'D:20261214000000'),'latin1'));
   console.log('TeachAI · A4, 7 chapters, 4 phone cues');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
