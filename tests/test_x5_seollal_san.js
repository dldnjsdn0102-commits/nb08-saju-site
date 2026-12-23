// 세일즈 실험 5 seollal JA — 호칭이면 さん을 또 붙이지 않음(お母さんさん X), EN은 그대로
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;const c=await b.newContext({viewport:{width:390,height:844}});
async function run(u,fill,sel,want){const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.route(/v\.js|workers\.dev|fonts\.|5-ja\.js/,r=>r.fulfill({status:200,body:''}));await p.goto(B+u);
if(fill){await p.fill('#n1',fill);await p.fill('#b1','1990-07-15');await p.click('#go');await p.waitForTimeout(500)}else await p.waitForTimeout(300);
const t=await p.evaluate(s=>document.querySelector(s).textContent,sel);const ok=t.startsWith(want)&&!e.length;if(!ok)f++;console.log(ok?'ok  ':'FAIL',u.slice(0,40),fill,t.slice(0,26),e);await p.close()}
await run('/x/5-seollal/ja/?ref=t','ゆうこ','#out .dd','ゆうこさん、');await run('/x/5-seollal/ja/?ref=t','お母さん','#out .dd','お母さん、');await run('/x/5-seollal/ja/?ref=t','ママ','#out .dd','ママ、');
await run('/x/5-seollal/ja/?ref=x5_seollal_ja_r&f='+encodeURIComponent('お母さん'),'','#inv','お母さんから');await run('/x/5-seollal/ja/?ref=x5_seollal_ja_r&to='+encodeURIComponent('父'),'','#inv','お友だちから');await run('/x/5-seollal/ja/?ref=x5_seollal_ja_r&f='+encodeURIComponent('ゆうこ'),'','#inv','ゆうこさんから');
await run('/x/5-seollal/en/?ref=t','Mom','#out .dd','Wishing you a year full of blessings, Mom.');
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
