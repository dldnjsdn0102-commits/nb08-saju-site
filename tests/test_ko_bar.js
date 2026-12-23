// 12/24 한국어점검: 한국어 주문 페이지 8곳 하단 바 '내 결과 받기'가 실제로 입력칸까지 움직이는지(사주 MBTI처럼 폼이 숨은 페이지 포함), 320·390px 넘침·pageerror 0. 사용: node tests/test_ko_bar.js http://127.0.0.1:8765
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;
for(const u of ['/ko/','/ko/year/','/ko/love/','/ko/compat/','/ko/wealth/','/ko/career/','/ko/business/','/ko/mbti/'])for(const w of [320,390]){const p=await b.newPage({viewport:{width:w,height:740}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(/v\.js|workers\.dev/,r=>r.abort());
await p.goto((process.argv[2]||'http://127.0.0.1:8765')+u);await p.mouse.wheel(0,900);await p.waitForTimeout(400);const on=await p.evaluate(()=>document.querySelector('.bk-bar')?.classList.contains('on'));
const y0=await p.evaluate(()=>scrollY);if(on){await p.click('.bk-bar a');await p.waitForTimeout(1200)}const y1=await p.evaluate(()=>scrollY);const act=await p.evaluate(()=>document.activeElement?.id);
const ov=await p.evaluate(()=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>W+1}).length});
const ok=errs.length==0&&ov==0&&(!on||(y1!=y0||act));if(!ok)bad++;console.log(ok?'PASS':'FAIL',u,w,'on',on,y0,'->',y1,act,'ov',ov,errs);await p.close()}
console.log(bad?'FAILED '+bad:'ALL PASS');await b.close()})();
