// node tests/test_fr1.js <patched order.html>  — 실사이트에서 order.html만 바꿔 끼워 검사
const {chromium}=require('playwright');const fs=require('fs');
const body=fs.readFileSync(process.argv[2],'utf8');let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();
for(const W of [390,360]){
const ctx=await b.newContext({viewport:{width:W,height:664},userAgent:'Mozilla/5.0 HeadlessChrome QA'});
await ctx.route(/gumroad\.com|\/v\/|\/out\//,r=>r.abort());
await ctx.route(/sajudelo\.com\/order\.html/,r=>r.fulfill({body,contentType:'text/html; charset=utf-8'}));
const st=async(q)=>{const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://sajudelo.com/order.html'+q,{waitUntil:'networkidle'});await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const pk=document.getElementById('pick');return {ph:document.getElementById('ph').textContent,pickVis:pk.offsetHeight>0,
  formTop:document.getElementById('form').getBoundingClientRect().top,fr1:!!document.querySelector('.fr1'),sw:document.documentElement.scrollWidth,W:innerWidth,
  prod:(document.querySelector('input[name=prod]:checked')||{}).value,btn:document.querySelector('#form button[type=submit]').textContent}});
 return {p,r,errs};};
let {p,r,errs}=await st('?ref=g1qa#free');
ok(r.ph==='Your free chart preview','free title '+W);ok(!r.pickVis,'pick hidden '+W);ok(r.formTop<664*1.5,'form near top '+r.formTop);ok(r.fr1,'fr1 btn');ok(r.prod==='pdf','prod pdf');ok(r.btn==='Show my free preview','btn');ok(r.sw<=r.W,'overflow '+r.sw);ok(!errs.length,'err '+errs);
if(W===390)await p.screenshot({path:'shot_free_390.png'});
// full free flow
await p.fill('#nm','Ana');await p.selectOption('#mo','7');await p.selectOption('#dd','14');await p.fill('#yy','1990');await p.fill('#tm','08:30');await p.check('input[name=sx][value=F]');
await p.fill('#city','Chicago');await p.waitForTimeout(400);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(300);
const cb=await p.$$('#form input[type=checkbox]');
await p.click('#form button[type=submit]');await p.waitForTimeout(800);
await p.waitForTimeout(1500);let s2=await p.evaluate(()=>{const e=document.getElementById('s2');return e?!e.hidden:'doc'});if(s2==='doc'){const t=await p.evaluate(()=>document.body.innerText.slice(0,400));ok(/Ana/.test(t),'preview direct: '+t.slice(0,150));console.log('preview text:',(await p.evaluate(()=>(document.body.innerText.match(/[^\n]*(element|Wood|Fire)[^\n]*/gi)||[]).slice(0,4).join(' | '))).replace(/\n/g,' / '));if(W===390)await p.screenshot({path:'shot_preview_390.png'});s2=false;}else ok(s2,'confirm shown '+W);
if(!s2){const e=await p.evaluate(()=>[...document.querySelectorAll('.err:not([hidden])')].map(x=>x.id+':'+x.textContent));console.log('errs shown',e)}

if(s2){const bs=await p.$$('#s2 button');let clicked=false;for(const x of bs){const t=(await x.textContent());if(/preview|correct|right|yes/i.test(t)&&await x.isVisible()){await x.click();clicked=t;break}}
 await p.waitForTimeout(2500);const t=await p.evaluate(()=>document.body.innerText.slice(0,300));ok(/Ana|Day Master|pillar|chart/i.test(t),'preview rendered: '+clicked+' | '+t.slice(0,120));
 if(W===390)await p.screenshot({path:'shot_preview_390.png'});}
await p.close();
({p,r,errs}=await st('?ref=g1qa#free'));await p.click('.fr1');const v=await p.evaluate(()=>({vis:document.getElementById('pick').offsetHeight>0,ph:document.getElementById('ph').textContent}));ok(v.vis&&v.ph==='Choose your reading','expand');await p.close();
for(const q of ['#year','#compat','','?pv=1#free','#pdf']){({p,r,errs}=await st(q));ok(!r.fr1&&r.ph!=='Your free chart preview','unchanged '+q);ok(r.pickVis,'pick vis '+q);ok(!errs.length,'err '+q);await p.close();}
await ctx.close();}
console.log('PASS',pass,'FAIL',fail);await b.close();process.exit(fail?1:0)})();
