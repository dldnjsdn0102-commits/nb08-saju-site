// 세일즈 실험 5 — 무료 결과 '2027 좋은 달' 1줄(x/5-month.js): chemi KO·valentine EN·JA, 390px, 16px+, pageerror 0, 잠긴 2027 줄 바로 위, 두 사람 순서 바꿔도 같은 달, 다시 하기 뒤 1줄, 144쌍 분포
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
const pairs=[['1992-03-04','1994-08-21'],['1988-11-30','1996-05-17'],['2001-01-09','1979-07-23'],['1990-06-15','1990-12-02']];
for(const u of ['/x/5-chemi/','/x/5-valentine/','/x/5-valentine/ja/']){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));await p.goto(B+u+'?ref=x5_test');
 async function run(x,y){await p.fill('#b1',x);await p.fill('#b2',y);for(let i=0;i<3;i++){await p.click('#go');await p.waitForTimeout(600);if(await p.$('#x5m'))break}
  return p.evaluate(()=>{const li=document.getElementById('x5m');if(!li)return null;const nx=li.nextElementSibling;const sm=[...li.querySelectorAll('b,span')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length;
   return{t:li.querySelector('span').textContent,next:nx&&nx.classList.contains('lk')&&/2027/.test(nx.querySelector('b').textContent),sm,n:document.querySelectorAll('#x5m').length,sw:document.documentElement.scrollWidth}})}
 for(const [x,y] of pairs){const r1=await run(x,y);ok(r1,u+' 줄 없음 '+x);if(!r1)continue;const r2=await run(y,x);
  ok(r2&&r1.t===r2.t,u+' 순서 바꾸면 다름 '+x+' '+(r2&&r2.t));ok(r1.next,u+' 위치');ok(r1.sm===0,u+' 16px');ok(r1.n===1,u+' 개수 '+r1.n);ok(r1.sw<=390,u+' 가로');console.log(u,x,y,r1.t.slice(0,40))}
 const d=await p.evaluate(()=>{const c={};let asym=0;for(let a=0;a<12;a++)for(let q=0;q<12;q++){const m=X5M.best(a,q);c[m]=(c[m]||0)+1;if(m!==X5M.best(q,a))asym++}return{c,asym}});
 ok(Object.keys(d.c).length===11&&d.asym===0&&!d.c.null,u+' 분포 '+JSON.stringify(d));ok(errs.length===0,u+' pageerror '+errs);await p.close()}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
