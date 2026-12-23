// 세일즈 실험 5 설날 KO — 가족 호칭이면 '님'을 붙이지 않음(엄마님 X), 받은 화면 '엄마가 … 보냈어요'
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
const c=await b.newContext({viewport:{width:390,height:844}});
for(const [nm,want] of [['지민','지민님, 새해'],['엄마','엄마, 새해'],['할머니','할머니, 새해'],['어머님','어머님, 새해'],['','새해 복 많이']]){const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/v\.js|workers\.dev|fonts\./,r=>r.fulfill({status:200,body:''}));await p.goto(B+'/x/5-seollal/?ref=t');await p.fill('#n1',nm);await p.fill('#b1','1990-07-15');await p.click('#go');await p.waitForTimeout(500);
const t=await p.evaluate(()=>document.querySelector('#out .dd').textContent);const ok=t.startsWith(want)&&!e.length;if(!ok)f++;console.log(ok?'ok  ':'FAIL',JSON.stringify(nm),t.slice(0,24),e);await p.close()}
for(const [q,want] of [['f=%EC%97%84%EB%A7%88&to=%ED%95%A0%EB%A8%B8%EB%8B%88','엄마가 할머니께'],['f=%EC%A7%80%EB%AF%BC','지민님이 설날'],['f=%ED%98%95','형이 설날'],['to=%EC%95%84%EB%B9%A0','가족이 아빠께']]){const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/v\.js|workers\.dev|fonts\./,r=>r.fulfill({status:200,body:''}));await p.goto(B+'/x/5-seollal/?ref=x5_seollal_r&'+q);await p.waitForTimeout(300);
const t=await p.evaluate(()=>document.getElementById('inv').textContent);const ok=t.startsWith(want)&&!e.length;if(!ok)f++;console.log(ok?'ok  ':'FAIL',q.slice(0,12),t.slice(0,30),e);await p.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
