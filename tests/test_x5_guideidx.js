// 세일즈 실험 5 — 가이드 목록 3쪽(/ja/guide/·/guide/·/ko/guide/) 시즌 링크 1줄(x5gi): 날짜별 주소·ref, 390px, 16px, 44px, pageerror 0, 같은 쪽 실험1 링크 없음
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
const C=[['/ja/guide/','2026-12-24','/x/5-omikuji/?ref=x5_omikuji_ja_gidx'],['/ja/guide/','2027-01-10','/x/5-valentine/ja/?ref=x5_val_ja_gidx'],['/ja/guide/','2027-02-20',null],
 ['/guide/','2026-12-24','/x/5-omikuji/en/?ref=x5_omikuji_en_gidx'],['/guide/','2027-01-10','/x/5-valentine/?ref=x5_val_gidx'],['/guide/','2027-02-20',null],
 ['/ko/guide/','2026-12-24','/x/5-chemi/?ref=x5_chemi_gidx'],['/ko/guide/','2027-02-15','/x/5-chemi/?ref=x5_chemi_gidx'],['/ko/guide/','2027-02-16',null]];
for(const [path,day,want] of C){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 const t=Date.parse(day+'T03:00:00Z');await p.addInitScript(t=>{const n0=Date.now.bind(Date);const off=t-n0();Date.now=()=>n0()+off},t);
 await p.goto(B+path);await p.waitForTimeout(300);
 const c=await p.evaluate(()=>{const e=document.querySelector('.x5gi a');const r=e&&e.getBoundingClientRect();return{h:e&&e.getAttribute('href'),ht:r&&r.height,fs:e&&parseFloat(getComputedStyle(e).fontSize),sw:document.documentElement.scrollWidth,x1:document.querySelectorAll('a[href*="/x/1-"]').length,n:document.querySelectorAll('.x5gi').length}});
 if(want){ok(c.h==='https://sajudelo.com'+want,path+day+' href '+c.h);ok(c.ht>=44&&c.fs>=16,path+day+' 크기 '+c.ht+'/'+c.fs);ok(c.n===1,path+' 개수')}else ok(c.n===0,path+day+' 숨김');
 ok(c.sw<=390,path+' 가로 '+c.sw);ok(c.x1===0,path+' 실험1 링크 '+c.x1);ok(errs.length===0,path+' pageerror '+errs);console.log(path,day,c.h,c.ht);await p.close()}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
