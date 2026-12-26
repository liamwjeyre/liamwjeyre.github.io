'use strict';const f=require('node:fs');const a=require('node:assert/strict');const p=require('node:path');
const h=f.readFileSync(p.join(__dirname,'index.html'),'utf8'),r=f.readFileSync(p.join(__dirname,'resume.html'),'utf8');
const links=[...h.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/"[^>]*>Explore live demo/g)].map(x=>x[1]);
a.equal(links.length,8);a.equal(new Set(links).size,8);
for(let s of links)a.ok(h.includes('href="https://github.com/liamwjeyre/'+s+'"'));
for(let s of ['projects','experience','approach','top','main'])a.ok(h.includes('id="'+s+'"'));
a.ok(h.includes('href="resume.html"'));a.ok(r.includes('window.print()'));a.ok(h.includes('final results pending'));a.ok(r.includes('final results pending'));a.ok(h.includes('fictional or synthetic data'));a.ok(r.includes('mailto:'));a.ok(f.statSync(p.join(__dirname,'Liam_Worthington_Eyre_Public_CV.pdf')).size>1000);a.ok(h.includes('2–3 hours per person per week'));a.ok(r.includes('2–3 hours saved per person per week'));a.ok(h.includes('id="stories"'));a.ok(h.includes('id="more-projects"'));
console.log('PASS: eight distinct live and source link pairs, navigation anchors, public summary and qualification status.');
const caseLinks=[...h.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/case-study\.html"[^>]*>Read case study/g)].map(x=>x[1]);
a.equal(caseLinks.length,8);a.deepEqual([...caseLinks].sort(),[...links].sort());
console.log('PASS: each project has a unique direct case-study link.');

const images=[...h.matchAll(/class="project-shot" src="assets\/([^"]+)-cover\.svg"/g)].map(x=>x[1]);
a.equal(images.length,8);a.equal(new Set(images).size,8);a.deepEqual([...images].sort(),[...links].sort());
a.ok(h.includes('href="assets/portfolio.css?v=20261226-recruiter"'));a.ok(h.includes('property="og:image"'));
console.log('PASS: eight individual preview images, external CSS, social metadata and visual system');
