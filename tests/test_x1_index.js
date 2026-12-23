// x1 검색 노출(12/24): 실험 6쪽 기본 주소는 색인(canonical 자기 주소), ref만 붙으면 색인, 받은 링크(fs 등)·#이 붙으면 noindex. 사용: (사이트 폴더에서 python3 -m http.server 8765) node tests/test_x1_index.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0,n=0;
const P=['/x/1-year12/','/x/1-year12/ja/','/x/1-year-ko/','/x/1-year-ko/ja/','/x/1-year-ko/en/','/x/1-mbti-pair/'];
for(const pg of P)for(const [qs,exp] of [['',0],['?ref=x1_test',0],['?ref=x1_test_r&fs=abc',1],['#x',1]]){n++;const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();let e=0;p.on('pageerror',()=>e++);await p.route(/workers\.dev/,r=>r.fulfill({status:204,body:''}));await p.goto('http://localhost:8765'+pg+qs);await p.waitForTimeout(300);
const r=await p.evaluate(()=>[document.querySelectorAll('meta[name=robots]').length,(document.querySelector('link[rel=canonical]')||{}).href]);
if((r[0]>0?1:0)!==exp||e||r[1]!=='https://sajudelo.com'+pg){bad++;console.log('BAD',pg,qs,r,e)}await c.close()}
console.log(bad?'FAIL '+bad:'ALL PASS '+n);await b.close();process.exit(bad?1:0)})();
