'use strict';const f=require('node:fs');const a=require('node:assert/strict');const p=require('node:path');
const h=f.readFileSync(p.join(__dirname,'index.html'),'utf8'),r=f.readFileSync(p.join(__dirname,'resume.html'),'utf8');
const archive=f.readFileSync(p.join(__dirname,'project-archive.html'),'utf8');
const all=h+archive;
const links=[...all.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/"[^>]*>View project/g)].map(x=>x[1]);
a.equal(links.length,8);a.equal(new Set(links).size,8);
for(let s of links)a.ok(all.includes('href="https://github.com/liamwjeyre/'+s+'"'));
for(let s of ['projects','experience','approach','top','main'])a.ok(h.includes('id="'+s+'"'));
a.ok(h.includes('href="resume.html"'));
a.ok(r.includes('window.print()'));
a.ok(h.includes('final results pending'));
a.ok(r.includes('final results pending'));
a.ok(h.includes('fictional or synthetic data'));
a.ok(r.includes('mailto:'));
a.ok(f.statSync(p.join(__dirname,'Liam_Worthington_Eyre_Public_CV.pdf')).size>1000);
a.ok(h.includes('2 to 3 hours per person per week'));
a.ok(r.includes('2 to 3 hours saved per person per week'));
a.ok(h.includes('id="stories"'));
a.ok(h.includes('id="more-projects"'));
console.log('PASS: eight distinct live and source link pairs, navigation anchors, public summary and qualification status.');
const caseLinks=[...all.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/case-study\.html"[^>]*>Case study/g)].map(x=>x[1]);
a.equal(caseLinks.length,8);a.deepEqual([...caseLinks].sort(),[...links].sort());
console.log('PASS: each project has a unique direct case-study link.');

const images=[...all.matchAll(/class="project-shot" src="assets\/([^"]+)-detail\.webp"/g)].map(x=>x[1]);
a.equal(images.length,8);a.equal(new Set(images).size,8);a.deepEqual([...images].sort(),[...links].sort());
a.ok(h.includes('href="assets/portfolio.css?v=20270102-evidence-first"'));a.ok(h.includes('property="og:image"'));
console.log('PASS: eight individual cropped screenshot references, external CSS, social metadata and visual system');

// The redesign must preserve the project URLs and keyboard/no-JS navigation contracts.
for(const s of ['contact','playbook-feature','career-highlights']) a.ok(h.includes('id="'+s+'"'));
for(const n of images) a.ok(f.statSync(p.join(__dirname,'assets',n+'-detail.webp')).size>1000);
a.ok(h.includes('href="#main"')); a.ok(h.includes('I lead support teams and build <em>AI that helps them.</em>'));
a.ok(h.indexOf('id="projects"')<h.indexOf('id="playbook-feature"')&&h.indexOf('id="playbook-feature"')<h.indexOf('id="more-projects"'));
a.ok(h.includes('<details class="earlier-experience">')); a.ok(h.includes('role="status"'));
console.log('PASS: new hero, playbook order, preserved skip link, genuine crop assets, contact and native disclosure.');

a.ok(h.includes('id="applied-ai"'));
a.ok(h.indexOf('id="stories"')<h.indexOf('id="applied-ai"')&&h.indexOf('id="applied-ai"')<h.indexOf('id="projects"'));
a.ok(h.includes('class="motion-control"'));
a.ok(f.statSync(p.join(__dirname,'assets','cinematic-network.svg')).size>1000);
console.log('PASS: independent applied-AI section precedes prototypes, new sculpture and motion control present.');

a.ok(h.includes('class="motion-pref-note"'));
a.ok(h.includes('assets/portfolio.js?v=20270102-safari-motion-v3'));

const css=f.readFileSync(p.join(__dirname,'assets','portfolio.css'),'utf8');
const svg=f.readFileSync(p.join(__dirname,'assets','cinematic-network-motion.svg'),'utf8');
a.ok(css.includes('@keyframes portfolio-float'));
a.ok(css.includes('@keyframes portfolio-orbit'));
a.ok(svg.includes('<animateTransform'));
a.ok(h.includes('data-animated-src="assets/cinematic-network-motion.svg"'));
console.log('PASS: independent native CSS and SVG motion, static fallback, versioned assets.');

a.equal([...h.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/"[^>]*>View project/g)].length,3);
a.equal([...archive.matchAll(/href="https:\/\/liamwjeyre\.github\.io\/([^"\/]+)\/"[^>]*>View project/g)].length,5);
a.ok(h.includes('href="project-archive.html"'));
a.ok(h.includes('href="#stories">See my work'));
for(const n of ['shopify-knowledge-search.html','shopify-performance-evidence.html','shopify-leadership-continuity.html']) {
  a.ok(h.includes('href="'+n+'"'));const casePage=f.readFileSync(p.join(__dirname,n),'utf8');
  a.ok(casePage.includes('Professional case study'));a.ok(casePage.includes('href="index.html#stories"'));
}
a.ok(h.includes('Coursework completed; final results pending'));
a.ok(r.includes('Coursework completed; final results pending'));
console.log('PASS: three professional case-study destinations, three featured projects plus five in the archive, updated confirmed degree status.');
