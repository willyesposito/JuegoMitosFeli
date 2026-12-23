// Saca los signos tallados de la sala de la Balanza, tal como los dibuja el juego, y deja signos.png en la carpeta donde se corre. Ver README.md
const { chromium } = require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const x=await b.newContext({serviceWorkers:'block'});
await x.route('**/p.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));await x.route('**/balanza.js',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:await q.text()+'\nexport{signos};'})});
const p=await x.newPage();await p.goto((process.argv[2]||'http://localhost:8130')+'/p.html');const d=await p.evaluate(async()=>{const m=await import('/modulos/carta3d/balanza.js');const c=m.signos().image,o=document.createElement('canvas');o.width=512;o.height=1024;const g=o.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,1024);g.drawImage(c,0,0);return o.toDataURL()});
fs.writeFileSync('signos.png',Buffer.from(d.split(',')[1],'base64'));await b.close()})()
