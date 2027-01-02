'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const script = fs.readFileSync(require('node:path').join(__dirname, 'assets/portfolio.js'), 'utf8');
class Element {
  constructor(values = {}) { Object.assign(this, values); this.listeners = {}; this.attrs = {}; this.style = {}; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type, payload = {}) { return Promise.all((this.listeners[type] || []).map(fn => fn(payload))); }
  getBoundingClientRect() { return this.rect || {top: 0, bottom: 740, left: 0, width: 400, height: 400}; }
  setAttribute(k,v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  hasAttribute(k) { return k === 'data-count' && this.dataset?.count !== undefined; }
  focus() { this.focused = true; }
  querySelector(q) { return this.selects?.[q]; }
  querySelectorAll(q) { return this.collections?.[q] || []; }
  contains(node) { return node === this; }
}
async function run(width, reduced) {
  const window = new Element({innerWidth: width, innerHeight: 800}), media = new Element({matches: reduced});
  window.matchMedia = () => media;
  let seq = 0, frames = new Map(), time = 0;
  const requestAnimationFrame = fn => { frames.set(++seq,fn); return seq; };
  const cancelAnimationFrame = id => frames.delete(id);
  const flush = (ms = 16) => { time += ms; const queue = [...frames]; frames.clear(); for (const [, fn] of queue) fn(time); };
  const header = new Element({offsetHeight:64}), summary = new Element(), menu = new Element({open:true,selects:{summary}}), copy = new Element({hidden:true}), status = new Element({textContent:''}), email = new Element({href:'mailto:Liamjeyre@gmail.com'});
  const motion = new Element({hidden:true}), sculpture = new Element(), scene = new Element(), orbit = new Element();
  const ids = ['top','stories','applied-ai','projects','playbook-feature','more-projects','experience','approach','contact'];
  const sections = Object.fromEntries(ids.map((id,i)=>[id,new Element({id,rect:{top:i*900,bottom:i*900+700}})]));
  const waves = [new Element(),new Element()];
  sections.top.collections={'.wave':waves}; sections.contact.collections={'.wave':[new Element(),new Element()]};
  const links=ids.map(id=>new Element({hash:'#'+id}));
  const figures=['15','30+','~20','8'].map((n,i)=>new Element({dataset:{count:String([15,30,20,8][i])},selects:{'.figure-display':new Element({textContent:n})}}));
  const document = new Element({hidden:false, documentElement:{style:{setProperty(){}},classList:{toggle(){}}},selects:{'.site-header':header,'.mobile-menu':menu,'.copy-email':copy,'.copy-status':status,'.contact-copy a[href^="mailto:"]':email,'.motion-control':motion,'.art-frame':scene,'.network-sculpture':sculpture,'.orbit-outer':orbit},collections:{'.nav a[href^="#"], .brand[href^="#"]':links,'.hero, .cta':[sections.top,sections.contact],'[data-count]':figures,'.section, #playbook-feature, .cta, .featured-projects .project, .career-timeline > .experience':[sections.stories,sections.projects,sections.contact]}});
  document.getElementById=id=>sections[id];
  const observers=[];
  class IO { constructor(fn){this.fn=fn;this.seen=[];observers.push(this);} observe(el){this.seen.push(el);} unobserve(el){this.seen=this.seen.filter(x=>x!==el);} }
  class RO { constructor(){} observe(){} }
  window.IntersectionObserver=IO; window.ResizeObserver=RO;
  let clipboard='';
  const navigator={clipboard:{writeText:async text=>{clipboard=text;}}};
  vm.runInNewContext(script,{window,document,navigator,requestAnimationFrame,cancelAnimationFrame,IntersectionObserver:IO,ResizeObserver:RO,console});
  flush(); assert.equal(links[0].attrs['aria-current'],'location');
  assert.equal(motion.hidden,reduced);
  if (!reduced) {
    const first = sculpture.style.transform;
    flush(1000); assert.match(sculpture.style.transform,/translate3d/);
    assert.notEqual(sculpture.style.transform, first);
    const yaw = Number(sculpture.style.transform.match(/rotateY\(([-.0-9]+)deg\)/)[1]);
    const roll = Number(sculpture.style.transform.match(/rotateZ\(([-.0-9]+)deg\)/)[1]);
    assert.ok(Math.abs(yaw) > 15, 'Tilt is clearly visible, including at phone widths');
    assert.ok(Math.abs(roll) > 10, 'Roll is clearly visible, including at phone widths');
    assert.match(orbit.style.transform,/rotate\(29\.00deg\)/);
    await motion.emit('click'); flush();
    assert.equal(sculpture.style.transform,''); assert.equal(orbit.style.transform,''); assert.equal(motion.attrs['aria-pressed'],'true');
    assert.equal(motion.textContent,'Resume motion');
    await motion.emit('click'); flush(); assert.match(sculpture.style.transform,/translate3d/);
    const visibility=observers.find(o=>o.seen.includes(scene));
    visibility.fn([{target:scene,isIntersecting:false}]); flush(); assert.equal(sculpture.style.transform,'');
    assert.equal(frames.size,0);
    visibility.fn([{target:scene,isIntersecting:true}]); flush(); assert.match(sculpture.style.transform,/translate3d/);
  } else assert.equal(sculpture.style.transform,'');
  sections.top.rect={top:-360,bottom:340}; sections.stories.rect={top:100,bottom:850};
  await window.emit('scroll'); flush(); assert.equal(links[1].attrs['aria-current'],'location');
  sections.stories.rect={top:-360,bottom:340}; sections['applied-ai'].rect={top:100,bottom:850};
  await window.emit('scroll'); flush(); assert.equal(links[2].attrs['aria-current'],'location');
  const reveal=observers.find(o=>o.seen.includes(figures[0]));
  reveal.fn(figures.map(target=>({target,isIntersecting:true}))); flush(); flush(700);
  assert.deepEqual(figures.map(x=>x.selects['.figure-display'].textContent),['15','30+','~20','8']);
  await document.emit('keydown',{key:'Escape'}); assert.equal(menu.open,false); assert.equal(summary.focused,true);
  menu.open=true; await menu.emit('click',{target:{closest:()=>({hash:'#projects'})}}); flush();
  assert.equal(menu.open,false); assert.equal(sections.projects.focused,true);
  assert.equal(copy.hidden,false); await copy.emit('click'); assert.equal(clipboard,'Liamjeyre@gmail.com'); assert.equal(status.textContent,'Copied');
  media.matches=true; await media.emit('change'); flush(); assert.equal(waves[0].style.transform,''); assert.equal(sculpture.style.transform,''); assert.equal(motion.hidden,true); assert.equal(frames.size,0);
  console.log('PASS:',width+'px simulated logic,',reduced?'reduced motion':'normal motion','(not a layout test)');
}
(async()=>{for(const width of [360,390,768,1440]) {await run(width,false);await run(width,true);}})().catch(e=>{console.error(e);process.exit(1);});
