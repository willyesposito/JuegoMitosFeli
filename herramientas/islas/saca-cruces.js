// Saca las piezas de los lugares de La Encrucijada (y el pilar, la antorcha y los cipreses) y deja un cruce-<id>.json por lugar en la carpeta donde se corre. Ver README.md
const { chromium } = require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const x=await b.newContext({serviceWorkers:'block'});await x.route('**/p.html',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}));
await x.route('**/encrucijada.js',async r=>{const q=await r.fetch();let t=await q.text();t=t.replace(/return junta\(L\);/g,'return L;');await r.fulfill({response:q,body:t+'\nexport{LUGARES,hecate,antorcha,arbol,mueve};'})});
const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto((process.argv[2]||'http://localhost:8130')+'/p.html');
const o=await p.evaluate(async()=>{const m=await import('/modulos/carta3d/encrucijada.js'),o={},f=a=>Array.from(a,v=>+v.toFixed(5));
const F=await import('/modulos/carta3d/formas.js');
const saca=L=>L.map(q=>{if(q.listo){F.mueve([q],q.lugar)}const g=q.g,n=g.attributes.position.count;let c=q.c,X=g.attributes.aC;if(X)return {p:f(g.attributes.position.array),aC:f(X.array),aX:f(g.attributes.aX.array)};return{p:f(g.attributes.position.array),c:c.length>3?f(c):c,m:q.m,e:q.e}});
for(const id in m.LUGARES){const d=m.LUGARES[id];o['cruce-'+id]={luz:d.foco,color:d.color,piezas:saca(d.crea())}}
o['cruce-pilar']={luz:[.1,1.75,.55],color:[2.3,1.15,.5],piezas:saca(m.hecate())};o['cruce-poste']={luz:[0,1.75,.25],color:[2.3,1.15,.5],piezas:saca(m.antorcha())};
const A=m.arbol;o['cruce-arboles']={luz:[0,1.2,-6],color:[.5,.4,.7],piezas:saca([[-3.0,-5.4,2.7,1],[-2.5,-7.2,2.3,2],[-3.6,-8.2,3.2,3],[2.9,-5.8,2.9,4],[3.5,-7.4,2.5,5],[2.6,-8.6,2.4,6],[-4.8,-5.0,3.0,7],[5.0,-5.2,3.1,8],[-6.6,-7,3.3,9],[6.9,-7.4,3.2,10]].flatMap(a=>A(...a)))};return o});
for(const id in o){fs.writeFileSync(`${id}.json`,JSON.stringify(o[id]));console.log(id,o[id].piezas.length,o[id].piezas.filter(q=>q.aC||q.c.length>3).length)}await b.close()})()
