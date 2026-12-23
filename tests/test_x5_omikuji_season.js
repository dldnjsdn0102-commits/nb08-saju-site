// x5 omikuji 시즌 문구(立春·節分·Lunar New Year) 날짜별 확인 — 390px, 한 줄 넘침 없음, pageerror 0
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
const C=[['ja','2026-12-24T12:00:00+09:00','ひと足早い'],['ja','2027-01-03T12:00:00+09:00','お正月'],['ja','2027-01-20T12:00:00+09:00','立春（2/4）から'],['ja','2027-02-03T12:00:00+09:00','節分'],['ja','2027-02-06T12:00:00+09:00','立春を迎えた'],['ja','2027-03-01T12:00:00+09:00','2027年の運だめし'],
['en','2026-12-24T12:00:00+09:00','New Year luck draw'],['en','2027-01-20T12:00:00+09:00','begins Feb 4'],['en','2027-02-06T12:00:00+09:00','Lunar New Year'],['en','2027-03-01T12:00:00+09:00','2027 luck draw']];
for(const [l,t,w] of C){const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.addInitScript(`{const T=${Date.parse(t)};const N=Date.now.bind(Date);const off=T-N();Date.now=()=>N()+off;}`);
await p.goto(B+(l==='ja'?'/x/5-omikuji/':'/x/5-omikuji/en/'));await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const k=document.getElementById('kick');const cs=getComputedStyle(k);return{t:k.textContent,sw:document.documentElement.scrollWidth,h:k.getBoundingClientRect().height,lh:parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.6,fs:parseFloat(cs.fontSize)}});
const ok=!e.length&&r.t.includes(w)&&r.sw<=390;if(!ok)f++;console.log(ok?'ok  ':'FAIL',l,t.slice(0,10),JSON.stringify(r),e);
if(process.env.SHOT&&t.startsWith('2027-01-20'))await p.screenshot({path:process.env.SHOT+'-'+l+'.png',clip:{x:0,y:0,width:390,height:500}});await c.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
