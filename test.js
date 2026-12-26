'use strict';const f=require('node:fs');const a=require('node:assert/strict');const p=require('node:path');
const h=f.readFileSync(p.join(__dirname,'index.html'),'utf8'),r=f.readFileSync(p.join(__dirname,'resume.html'),'utf8');
const links=[...h.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/"[^>]*>Explore live demo/g)].map(x=>x[1]);
a.equal(links.length,8);a.equal(new Set(links).size,8);
for(let s of links)a.ok(h.includes('href="https://github.com/liamwjeyre/'+s+'"'));
for(let s of ['projects','experience','approach','top','main'])a.ok(h.includes('id="'+s+'"'));
a.ok(h.includes('href="resume.html"'));a.ok(r.includes('window.print()'));a.ok(h.includes('final results pending'));a.ok(r.includes('final results pending'));a.ok(h.includes('fictional or synthetic data'));a.ok(r.includes('private contact details'));
console.log('PASS: eight distinct live and source link pairs, navigation anchors, public summary and qualification status.');
