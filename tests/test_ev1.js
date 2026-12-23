// node tests/test_ev1.js <patched order.html>
const {chromium}=require('playwright');const fs=require('fs');
const body=fs.readFileSync(process.argv[2],'utf8');let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();
for(const W of [390,360]){const ctx=await b.newContext({viewport:{width:W,height:664},userAgent:'Mozilla/5.0 HeadlessChrome QA'});
await ctx.route(/gumroad\.com|\/v\/|\/out\//,r=>r.abort());
await ctx.route(/sajudelo\.com\/order\.html/,r=>r.fulfill({body,contentType:'text/html; charset=utf-8'}));
for(const q of ['','#everything','#pick3']){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://sajudelo.com/order.html?ref=qa'+q,{waitUntil:'networkidle'});await p.waitForTimeout(300);
 const r=await p.evaluate(()=>({t:document.body.innerText,sw:document.documentElement.scrollWidth,W:innerWidth,pl:document.getElementById('pl').textContent,
  small:[...document.querySelectorAll('#pick small')].filter(e=>e.offsetHeight&&parseFloat(getComputedStyle(e).fontSize)<13).length}));
 ok(!errs.length,'err '+q+errs);ok(r.sw<=r.W,'overflow '+q);ok(!r.small,'small '+q);
 if(q==='')ok(/Future Partner is not included/.test(r.t)&&/sold on its own/.test(r.t)&&/\$103/.test(r.t)&&/\$39/.test(r.t)&&/\$24/.test(r.t),'list text');
 if(q==='#everything')ok(/Future Partner is not included/.test(r.pl),'ev pl');
 if(q==='#pick3'){const bx=await p.$$('input[name=p3]');ok(bx.length>=6,'p3 boxes '+bx.length);for(let i=0;i<3;i++)await bx[i].check();
  const v=await p.evaluate(()=>[...document.querySelectorAll('input[name=p3]:checked')].map(x=>x.value).join(','));ok(v.split(',').length===3,'pick3 '+v);
  const vals=await p.evaluate(()=>[...document.querySelectorAll('input[name=p3]')].map(x=>x.value));ok(!vals.includes('spouse'),'spouse not in pick3 '+vals);}
 if(W===390&&q==='')await p.screenshot({path:'shot_ev1.png',fullPage:true});
 await p.close();}
await ctx.close();}
console.log('PASS',pass,'FAIL',fail);await b.close();process.exit(fail?1:0)})();
