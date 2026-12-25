// usage: (cd <site> && python3 -m http.server 8791 &) ; node tests/test_x1_todaycmp.js  — 세일즈 실험 1 todaycmp(오늘의 운세 친구 비교)
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const c=await b.newContext({...devices['iPhone 13'],permissions:['clipboard-read','clipboard-write']});
// sender
let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const bc=[];
await p.route(/workers\.dev/,r=>{bc.push(r.request().url());r.fulfill({status:204})});await p.route(/googleapis|gstatic/,r=>r.abort());
await p.goto('http://localhost:8791/today/');await p.selectOption('#m','6');await p.selectOption('#d','15');await p.selectOption('#y','1996');await p.click('text=A woman');await p.click('text=Show my day');await p.waitForTimeout(3200);
ok(await p.$eval('#cmp',e=>e.hidden),'보낸 사람: 비교 칸 숨김');ok(!(await p.$('#fr')),'보낸 사람: 친구 배너 없음');
const url=await p.evaluate(()=>{/* call cmpUrl indirectly: read via share text */return null});
// compute expected scores
const sc=await p.$$eval('.tile .ring + div h3',hs=>hs.length);ok(sc===4,'타일 4');
const scores=await p.$$eval('.tile',ts=>ts.map(t=>t.querySelector('[data-to]')?t.innerText.split('\n')[0]:''));
// receiver with f of today
const d=new Date();const k=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
const c2=await b.newContext({...devices['iPhone 13']});const q=await c2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));const bc2=[];
await q.route(/workers\.dev/,r=>{bc2.push(r.request().url());r.fulfill({status:204})});await q.route(/googleapis|gstatic/,r=>r.abort());
await q.goto(`http://localhost:8791/today/?ref=x1_todaycmp&f=${k}-72-40-55-60`);await q.waitForTimeout(400);
ok(!!(await q.$('#fr')),'받은 사람: 친구 배너');const ft=await q.innerText('#fr');ok(/with you/.test(ft)&&/72/.test(ft),'배너 오늘·점수: '+ft.replace(/\n/g,' / '));
await q.screenshot({path:'/tmp/'+Date.now()+'.png'});
await q.selectOption('#m','3');await q.selectOption('#d','2');await q.selectOption('#y','1994');await q.click('text=A man');await q.click('text=Show my day');await q.waitForTimeout(3200);
ok(!(await q.$eval('#cmp',e=>e.hidden)),'받은 사람: 비교 칸 보임');const ct=await q.innerText('#cmp');console.log(ct);
await q.$eval('#cmp',e=>e.scrollIntoView());await q.screenshot({path:'/tmp/'+Date.now()+'.png'});
ok(bc2.filter(u=>u.includes('todaycmp%2Frecv')).length===1,'recv 비컨 1');ok((await q.getAttribute('#cmpRc','href'))==='/order.html?ref=x1_todaycmp_rc#compat','궁합 링크(EN $14)');ok(bc2.filter(u=>u.includes('todaycmp%2Fcmp')).length===1,'cmp 비컨 1');
await q.click('#tmr');await q.waitForTimeout(500);ok(await q.$eval('#cmp',e=>e.hidden),'내일 보기: 비교 숨김(날짜 다름)');await q.click('#tmr');await q.waitForTimeout(500);ok(!(await q.$eval('#cmp',e=>e.hidden)),'오늘로 돌아오면 다시 보임');
// reload: stored birthday auto + FR
await q.reload();await q.waitForTimeout(3500);console.log('reload cmp hidden',await q.$eval('#cmp',e=>e.hidden), 'out hidden',await q.$eval('#out',e=>e.hidden));
ok(bc2.filter(u=>u.includes('todaycmp%2Frecv')).length===1,'새로고침 recv 중복 없음');
// old date
const q2=await c2.newPage();q2.on('pageerror',e=>e2.push(e.message));await q2.route(/workers\.dev|googleapis|gstatic/,r=>r.abort());
await q2.goto('http://localhost:8791/today/?ref=x1_todaycmp&f=20261201-50-50-50-50');await q2.waitForTimeout(3500);const t2=await q2.innerText('#fr');ok(/December 1/.test(t2),'지난 날짜 배너: '+t2.split('\n')[0]);ok(await q2.$eval('#cmp',e=>e.hidden),'지난 날짜: 비교 숨김');
// bad f
await q2.goto('http://localhost:8791/today/?f=<script>-1');await q2.waitForTimeout(300);ok(!(await q2.$('#fr')),'잘못된 f 무시');
await q2.goto('http://localhost:8791/today/?f=20261224-999-1-1-1');await q2.waitForTimeout(300);ok(!(await q2.$('#fr')),'범위 밖 점수 무시');
// overflow 390/320
for(const w of [320,390]){await q.setViewportSize({width:w,height:800});const ov=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok(!ov,w+'px 넘침 없음')}
const fs=await q.$$eval('#cmp td,#cmp p,#fr li',es=>Math.min(...es.map(e=>parseFloat(getComputedStyle(e).fontSize))));ok(fs>=16,'글씨 '+fs);
const bh=await q.$eval('#cmpShare',e=>e.getBoundingClientRect().height);ok(bh>=44,'버튼 '+bh);
ok(errs.length===0&&e2.length===0,'pageerror 0 '+errs.concat(e2).join(';'));
console.log(fails?'FAILS '+fails:'ALL PASS');await b.close();})();
