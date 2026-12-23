// node tests/test_ts1.js <base>  — 6쪽 × 키 4종: 첫 말풍선이 고정 메뉴에 안 가리는지
const {chromium}=require('playwright');const base=process.argv[2];
(async()=>{const b=await chromium.launch();let fail=0;
for(const pg of ['love','year','compat','wealth','career','business'])for(const h of [667,740,844,932]){
 const c=await b.newContext({viewport:{width:390,height:h},locale:'ko-KR'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 await p.goto(base+'/ko/'+pg+'/taste.html',{waitUntil:'load'});await p.waitForTimeout(2500);
 const m=await p.evaluate(()=>{const n=document.querySelector('nav');const s=[...document.querySelectorAll('.say')].find(e=>e.getBoundingClientRect().height>0);
  const a=document.querySelector('.yeon.art');return {nav:Math.round(n.getBoundingClientRect().top),st:s?Math.round(s.getBoundingClientRect().top):-1,sb:s?Math.round(s.getBoundingClientRect().bottom):-1,art:a?Math.round(a.getBoundingClientRect().height):-1,sw:document.documentElement.scrollWidth}});
 const ok=m.st>0&&m.st+90<=m.nav&&m.sw<=390&&!errs.length&&m.art>=220;if(!ok)fail++;
 console.log(ok?'PASS':'FAIL',pg,h,JSON.stringify(m),errs.join(';').slice(0,80));
 if(pg==='love'&&h===667)await p.screenshot({path:'ts1_love_667.png'});await c.close()}
console.log(fail?'FAIL '+fail:'ALL PASS');await b.close()})();
