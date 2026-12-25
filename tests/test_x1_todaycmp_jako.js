// usage: (cd <site> && python3 -m http.server 8791 &) ; node tests/test_x1_todaycmp_jako.js
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
for(const lg of ['ja','ko']){
const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));const bc=[];
await p.route(/workers\.dev/,r=>{bc.push(r.request().url());r.fulfill({status:204})});await p.route(/googleapis|gstatic/,r=>r.abort());
const fill=async()=>{await p.selectOption('#m','6');await p.selectOption('#d','15');await p.selectOption('#y','1996');await p.click('[data-g=F]');await p.click('.btn[type=submit]');await p.waitForTimeout(3300)};
await p.goto(`http://localhost:8791/${lg}/today/`);await fill();ok(await p.$eval('#cmp',e=>e.hidden),lg+' 보낸 사람 비교 숨김');
await p.evaluate(()=>{window.RTCard.share=function(b,n,t,u){window.__u=u}});await p.click('#shr');await p.waitForTimeout(1500);const u=await p.evaluate(()=>window.__u);ok(new RegExp(`/${lg}/today/\\?ref=x1_todaycmp_${lg}&f=\\d{8}-\\d+-\\d+-\\d+-\\d+$`).test(u),lg+' 공유 주소 '+u);
const c2=await b.newContext({...devices['iPhone 13']});const q=await c2.newPage();q.on('pageerror',e=>er.push(e.message));const bc2=[];
await q.route(/workers\.dev/,r=>{bc2.push(r.request().url());r.fulfill({status:204})});await q.route(/googleapis|gstatic/,r=>r.abort());
const ru=u.replace('https://sajudelo.com','http://localhost:8791').replace(/f=(\d{8})-\d+-\d+-\d+-\d+/,'f=$1-72-40-55-60');
await q.goto(ru);await q.waitForTimeout(400);const ft=await q.innerText('#fr');console.log(ft);ok(/72/.test(ft),lg+' 배너');
await q.selectOption('#m','3');await q.selectOption('#d','2');await q.selectOption('#y','1994');await q.click('[data-g=M]');await q.click('.btn[type=submit]');await q.waitForTimeout(3300);
ok(!(await q.$eval('#cmp',e=>e.hidden)),lg+' 비교 보임');console.log(await q.innerText('#cmp'));
await q.$eval('#cmp',e=>e.scrollIntoView());await q.screenshot({path:'/tmp/x1tc-'+lg+'.png'});
const rcH=await q.$eval('#cmp',e=>{const a=e.querySelector('#cmpRc');return a?a.getAttribute('href'):null});ok(lg==='ko'?rcH==='/ko/compat/?ref=x1_todaycmp_ko_rc':rcH==='/ja/order.html?ref=x1_todaycmp_ja_rc#year',lg+' 다음 상품 링크 '+rcH);ok(bc2.filter(x=>x.includes('recv-'+lg)).length===1&&bc2.filter(x=>x.includes('cmp-'+lg)).length===1,lg+' 비컨 1·1');
for(const w of [320,390]){await q.setViewportSize({width:w,height:800});ok(!(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),lg+' '+w+'px 넘침 없음')}
const fs=await q.$$eval('#cmp td,#cmp p,#fr li',es=>Math.min(...es.map(e=>parseFloat(getComputedStyle(e).fontSize))));ok(fs>=16,lg+' 글씨 '+fs);
ok(er.length===0,lg+' pageerror 0 '+er.join(';'));}
console.log(fails?'FAILS '+fails:'ALL PASS');await b.close();})();
