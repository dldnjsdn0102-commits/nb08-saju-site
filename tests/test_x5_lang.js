// 세일즈 실험 5 — 맨 위 언어 바꾸기 버튼(.lg a): 링크 200·44px·16px·390px 넘침 0·브라우저 언어 쪽 강조·pageerror 0
// 있는 쪽만 검사(gift·seollal은 공개 뒤 자동 포함). BASE=http://localhost:8765 node tests/test_x5_lang.js
const {chromium}=require('playwright');const fs=require('fs');
const P=[['x/5-omikuji/en/',['ja']],['x/5-omikuji/',['en']],['x/5-valentine/',['ja','ko']],['x/5-valentine/ja/',['en','ko']],['x/5-chemi/',['en','ja']],
 ['x/5-gift/',['ja','ko']],['x/5-gift/ja/',['en','ko']],['x/5-gift/ko/',['en','ja']],['x/5-seollal/',['en','ja']],['x/5-seollal/en/',['ko','ja']],['x/5-seollal/ja/',['ko','en']]];
const LOC={en:'en-US',ja:'ja-JP',ko:'ko-KR'};
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let bad=0,n=0;
for(const [path,langs] of P){if(!B.startsWith('http://localhost')||!fs.existsSync(path+'index.html')){if(B.startsWith('http://localhost'))continue}
 for(const lc of langs){const c=await b.newContext({viewport:{width:390,height:844},locale:LOC[lc]});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/sajudelo\.com\/v\.js|workers\.dev|fonts\.g/,r=>r.fulfill({status:200,body:''}));
  const res=await p.goto(B+'/'+path);if(res.status()!==200){await c.close();continue}n++;
  const r=await p.evaluate(()=>({a:[...document.querySelectorAll('.lg a')].map(a=>({l:a.dataset.l||a.getAttribute('lang'),t:a.textContent,hi:a.className==='hi',h:a.getBoundingClientRect().height,fs:parseFloat(getComputedStyle(a).fontSize),href:a.getAttribute('href')})),sw:document.documentElement.scrollWidth}));
  let ok=!errs.length&&r.sw<=390&&r.a.length===langs.length&&r.a.every(x=>x.h>=44&&x.fs>=16&&/\?ref=x5_[a-z0-9_]+$/.test(x.href)&&!/→/.test(x.t));
  ok=ok&&r.a.filter(x=>x.hi).length===1&&r.a.find(x=>x.hi).l===lc;
  for(const x of r.a){const s=(await p.request.get(B+x.href)).status();if(s!==200){ok=false;console.log('  link',x.href,s)}}
  if(!ok)bad++;console.log(ok?'ok  ':'BAD ',path,lc,JSON.stringify(r.a.map(x=>[x.t,x.hi,x.href])),errs);await c.close();}}
console.log(n+' cases',bad?'FAIL':'ALL PASS');await b.close();process.exit(bad?1:0)})();
