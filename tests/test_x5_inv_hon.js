// 세일즈 실험 5 — 받은 화면 호칭: 케미 KO '자기님이'·'친구님이' X → '자기가'·'친구가', valentine JA 'お友だちさん' X
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;const c=await b.newContext({viewport:{width:390,height:844}});
const C=[['/x/5-chemi/?ref=x5_chemi_r&p=8&y=2&n=','지민','지민님이 우리'],['/x/5-chemi/?ref=x5_chemi_r&p=8&y=2&n=','자기','자기가 우리'],['/x/5-chemi/?ref=x5_chemi_r&p=8&y=2&n=','오빠','오빠가 우리'],['/x/5-chemi/?ref=x5_chemi_r&p=8&y=2&n=','형','형이 우리'],['/x/5-chemi/?ref=x5_chemi_r&p=8&y=2','','친구가 우리'],
['/x/5-valentine/ja/?ref=x5_val_ja_r&p=8&y=2&n=','ゆうこ','ゆうこさんから'],['/x/5-valentine/ja/?ref=x5_val_ja_r&p=8&y=2&n=','ゆうこちゃん','ゆうこちゃんから'],['/x/5-valentine/ja/?ref=x5_val_ja_r&p=8&y=2','','お友だちから']];
for(const [u,n,want] of C){const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.route(/v\.js|workers\.dev|fonts\.|5-ja\.js|5-rt\.js/,r=>r.fulfill({status:200,body:''}));
await p.goto(B+u+(n?encodeURIComponent(n):''));await p.waitForTimeout(400);const t=await p.evaluate(()=>document.getElementById('inv').textContent);const ok=t.startsWith(want)&&!e.length;if(!ok)f++;console.log(ok?'ok  ':'FAIL',n||'(없음)',t.slice(0,24),e);await p.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
