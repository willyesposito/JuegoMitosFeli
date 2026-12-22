// Saca las piezas de cada isla de la portada, tal como las arma el juego, y deja un <id>.json por isla en la carpeta donde se corre. Ver README.md
const { chromium } = require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const x=await b.newContext({viewport:{width:500,height:400},serviceWorkers:'block'});
await x.route('**/p.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));
await x.route('**/portada.js',async r=>{const q=await r.fetch();await r.fulfill({response:q,body:await q.text()+'\nexport{LUGARES};'})});
const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto((process.argv[2]||'http://localhost:8130')+'/p.html');
const o=await p.evaluate(async()=>{const {LUGARES}=await import('/modulos/carta3d/portada.js'),o={};const f=a=>Array.from(a,v=>+v.toFixed(5));
const saca=L=>L.map(q=>({p:f(q.g.attributes.position.array),c:q.c.length>3?f(q.c):q.c,m:q.m,e:q.e}));
for(const id in LUGARES){const d=LUGARES[id]();o[id]={luz:d.luz,color:d.color,piezas:saca(d.L)}}return o});
for(const id in o){fs.writeFileSync(`${id}.json`,JSON.stringify(o[id]));console.log(id,o[id].piezas.length,o[id].piezas.reduce((s,q)=>s+q.p.length/9,0))}await b.close()})()
