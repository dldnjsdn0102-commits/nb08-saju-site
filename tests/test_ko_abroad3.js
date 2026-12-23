// node tests/test_ko_abroad3.js <base url> — /ko/mbti/·/ko/akyeon/ 태어난 곳 '해외' → 시각 모름 세 기둥(카드 704), 390px
const {chromium}=require('playwright');const base=process.argv[2];
(async()=>{const b=await chromium.launch();let fail=0;
for(const pg of ['mbti','akyeon']){for(const sc of ['abroad','abroad-back']){
 const c=await b.newContext({viewport:{width:390,height:844},locale:'ko-KR'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 let body=null;await p.route(/workers\.dev/,r=>{if(r.request().url().includes('/pay/start')){body=r.request().postData();return r.fulfill({status:200,contentType:'application/json',body:'{"ok":false,"err":"test"}'})}return r.fulfill({status:204,body:''})});
 await p.route(/sajudelo\.com\/v\.js/,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
 await p.goto(base+'/ko/'+pg+'/',{waitUntil:'load'});
 await p.fill('#nm','테스트');await p.fill('#bd','1990-05-06');await p.fill('#bt','08:30');await p.selectOption('#bp','x');
 if(sc==='abroad-back')await p.selectOption('#bp','126.98');
 const st=await p.evaluate(()=>({bu:document.getElementById('bu').checked,btd:document.getElementById('bt').disabled,hint:(document.getElementById('abroad3')||{}).textContent||'',hh:(document.getElementById('abroad3')||{hidden:true}).hidden}));
 await p.click('#pvb');await p.waitForTimeout(600);
 const pv=await p.evaluate(()=>({shown:!document.getElementById('pv').hidden&&document.getElementById('pv').textContent.length>40,err:document.getElementById('e-bp').textContent,t:document.getElementById('pv').textContent.slice(0,40)}));
 await p.evaluate(()=>{document.getElementById('f').hidden=false;document.getElementById('em').value='qa@example.com';document.getElementById('ph').value='01000000000';document.getElementById('ag').checked=true});
 await p.click('#go');await p.waitForTimeout(400);
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
 let code='';try{code=JSON.parse(body).code}catch(e){}
 let ok=pv.shown&&!pv.err&&sw<=390&&errs.length===0;
 if(sc==='abroad')ok=ok&&st.bu&&st.btd&&/세 기둥/.test(st.hint)&&!st.hh&&/^1990-05-06\|unknown\|Asia\/Seoul\|126\.98\|/.test(code);
 else ok=ok&&!st.bu&&!st.btd&&st.hh&&/^1990-05-06\|08:30\|Asia\/Seoul\|126\.98\|/.test(code);
 if(!ok)fail++;console.log(ok?'PASS':'FAIL',pg,sc,JSON.stringify(st),JSON.stringify(pv),code.replace(/\|[^|]*테스트.*/,'|…'),errs.join(';').slice(0,100));
 if(pg==='mbti'&&sc==='abroad'){await p.evaluate(()=>window.scrollTo(0,document.getElementById('bp').getBoundingClientRect().top+scrollY-200));await p.screenshot({path:'shot_abroad3.png'})}
 await c.close()}}
console.log(fail?'FAIL '+fail:'ALL PASS');await b.close();process.exit(fail?1:0)})();
