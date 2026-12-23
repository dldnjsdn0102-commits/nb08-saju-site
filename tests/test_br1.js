// br1: 한국어 주문 화면 생년월일 범위 검사(보드 737). 사용: node tests/test_br1.js [기본 http://127.0.0.1:8765]
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://127.0.0.1:8765';
const PAGES=['ko/','ko/akyeon/','ko/business/','ko/career/','ko/compat/','ko/everything/','ko/love/','ko/mbti/','ko/wealth/','ko/year/'];
const CASES=[['2030-01-01',true],['1899-05-05',true],['2026-12-20',true],['1929-12-31',true],['2013-01-01',true],['1930-01-01',false],['2012-12-31',false],['1988-07-15',false]];
(async()=>{const b=await chromium.launch();let fail=0,n=0;
for(const pg of PAGES){for(const [bd,bad] of CASES){const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE))r.continue();else r.abort()});
 await p.goto(BASE+'/'+pg,{waitUntil:'domcontentloaded'});
 await p.evaluate(v=>{const e=document.getElementById('bd');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));const n=document.getElementById('nm');if(n&&!n.value)n.value='테스트'},bd);
 // 무료 미리보기 버튼이 있으면 그것으로, 없으면 form submit
 const hasPv=await p.$('#pvb');
 if(hasPv) await p.click('#pvb',{force:true}); else await p.evaluate(()=>document.getElementById('f').requestSubmit());
 await p.waitForTimeout(150);
 const t=await p.evaluate(()=>{const e=document.getElementById('e-bd');return e?e.textContent:''});
 const got=t.includes('1930년~2012년');n++;
 const ok=(got===bad)&&errs.length===0; if(!ok){fail++;console.log('FAIL',pg,bd,'msg=',JSON.stringify(t),'errs=',errs.slice(0,2))}
 await c.close()}}
await b.close();console.log(fail?`FAIL ${fail}/${n}`:`ALL PASS ${n}/${n}`);process.exit(fail?1:0)})();
