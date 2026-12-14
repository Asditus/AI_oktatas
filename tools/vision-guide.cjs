'use strict';
// A single printed sheet, with the same station links and times as the written plan.
const {launch}=require('../tests/lesson-driver.cjs');
const fs=require('node:fs/promises');
const assert=require('node:assert/strict');
(async()=>{
 const dir='docs/tananyag/';
 const plan=await fs.readFile(dir+'oramenet.md','utf8');
 const rows=[...plan.matchAll(/^\| (\d\d–\d\d) \| \[(.+?)\]\(.*?#ora\/(\w+)\) \| (.+?) \|$/gm)];
 assert.equal(rows.length,9);
 const url='https://asditus.github.io/AI_oktatas/';
 const qr=await fs.readFile('assets/qr-vision.svg','utf8');
 const browser=await launch();
 try{
   const p=await browser.newPage();
   await p.setContent(`<!doctype html><html lang="hu"><meta charset="utf-8"><title>TeachAI · Hogyan olvas a gép?</title>
   <style>@page{size:A4;margin:13mm}body{margin:0;color:#16382e;font:11pt/1.35 "Segoe UI",sans-serif}h1{font:29pt Georgia;margin:8pt 0}
   header{display:flex;align-items:center;justify-content:space-between}svg{width:37mm;display:block}
   a{color:#176045;text-decoration:none;font-weight:bold}section{display:grid;grid-template-columns:16mm 33mm 1fr;border-top:1px solid #a1c7bb;padding:7pt 0;gap:2mm}
   b,time{color:#18634c;font-weight:650}footer{background:#e2eee8;padding:10pt;margin-top:8pt}</style>
   <header><div><b>TeachAI · 11–12. évfolyam · 30 perc</b><h1>Hogyan olvas a gép?</h1>
   <a href="${url}TeachAI/#ora/kep">Tanári nézet</a> · Diákoknak <a href="${url}d/">asditus.github.io/AI_oktatas/d/</a></div>
   <a href="${url}d/">${qr}</a></header>
   <p>Belépés az óra előtt. Indítsd a 30 perces órát! Mondd be a sorszámot, kérj tippet, majd kézjelet a megoldásnál. Mindenki kész? Kérj indoklást, aztán jelezd a váltást.</p>
   ${rows.map(([,time,title,id,task])=>`<section><time>${time}</time><a href="${url}TeachAI/#ora/${id}">${title}</a><div>${task}</div></section>`).join('')}
   <footer><b>Ha kevés az idő</b> · Hagyd el a nagy lépés ellenpróbáját és a második saját rajzot. Kérdezd meg, mikor változtattunk a képen, és mikor a háló súlyain.</footer></html>`);
   const pdf=(await p.pdf({preferCSSPageSize:true,printBackground:true,tagged:true})).toString('latin1');
   assert.equal(pdf.match(/\/Type\s*\/Page\b/g)?.length,1);
   for(const [,,,id] of rows)assert(pdf.includes('#ora/'+id));
   await fs.writeFile(dir+'oravezeto.pdf',Buffer.from(pdf.replace(/D:\d{14}/g,'D:20261214000000'),'latin1'));
   console.log('TeachAI · A4, 9 stations');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
