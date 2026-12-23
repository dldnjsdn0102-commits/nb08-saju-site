// node tests/test_kd1.js <base url> [pages...]  — 시나리오 4개 × 페이지, 390px
const {chromium}=require('playwright');
const base=process.argv[2];const pages=process.argv.slice(3).length?process.argv.slice(3):['','love','year','compat','wealth','career','business','everything','mbti','akyeon'];
(async()=>{const b=await chromium.launch();let fail=0;
for(const pg of pages){for(const sc of ['blank','default','default2','changed','dateonly','unknown']){
 const c=await b.newContext({viewport:{width:390,height:844},locale:'ko-KR'});const p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));let pay=0;
 await p.route(/workers\.dev/,r=>{if(r.request().url().includes('/pay/start')){pay++;return r.fulfill({status:200,contentType:'application/json',body:'{"ok":false,"err":"test"}'})}return r.fulfill({status:204,body:''})});
 await p.route(/sajudelo\.com\/v\.js/,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
 await p.goto(base+'/ko/'+(pg?pg+'/':''),{waitUntil:'load'});
 await p.evaluate(()=>{const f=document.getElementById('f');f.hidden=false;});

 // 채우기
 if(sc!=='blank')await p.evaluate(()=>{for(const id of ['nm','nm2']){const e=document.getElementById(id);if(e){e.value='테스트'}}
  for(const s of document.querySelectorAll('select')){if(!s.value||s.value==='x'){const o=[...s.options].find(o=>o.value&&o.value!=='x');if(o)s.value=o.value}}
  const em=document.getElementById('em');if(em)em.value='qa@example.com';const ph=document.getElementById('ph');if(ph)ph.value='01000000000';
  const ag=document.getElementById('ag');if(ag)ag.checked=true;const b2=document.getElementById('bd2');if(b2&&!b2.value){b2.value='1992-07-08';b2.dispatchEvent(new Event('change'))}
  for(const i of document.querySelectorAll('#f input[type=checkbox]'))if(/^ag/.test(i.id))i.checked=true;});
 const hasBd2=await p.evaluate(()=>{const e=document.getElementById('bd2');return !!(e&&e.value)});
 if(sc==='changed'){await p.fill('#bd','1990-05-06');await p.fill('#bt','08:30');if(hasBd2){await p.fill('#bd2','1992-07-08');await p.fill('#bt2','21:10')}}
 if(sc==='dateonly'){await p.fill('#bd','1990-05-06');if(hasBd2)await p.fill('#bd2','1992-07-08')}
 if(sc==='unknown'){await p.fill('#bd','1990-05-06');await p.check('#bu');if(hasBd2){await p.fill('#bd2','1992-07-08');await p.check('#bu2')}}
 await p.click('#go');await p.waitForTimeout(400);
 const errt=await p.evaluate(()=>[...document.querySelectorAll('.err')].filter(e=>!e.hidden&&e.textContent).map(e=>e.id+':'+e.textContent).join(' ')+' msg:'+((document.getElementById('msg')||{}).textContent||''));if(process.env.DBG)console.log(errt);
 const st=await p.evaluate(()=>{const m=document.getElementById('kd1msg');const r=m&&m.getBoundingClientRect();return {box:!!(m&&!m.hidden),txt:m?m.textContent:'',fs:m?parseFloat(getComputedStyle(m).fontSize):0,sw:document.documentElement.scrollWidth}});
 let ok;
 const errn=await p.evaluate(()=>[...document.querySelectorAll('.err')].filter(e=>!e.hidden&&e.textContent.trim()).length);
 if(sc==='blank'){ok=!st.box&&pay===0&&errn>=2}
 if(sc==='default'){ok=st.box&&pay===0&&/1995/.test(st.txt)&&/12:00/.test(st.txt)&&st.fs>=16&&(!hasBd2||(/내 생년월일/.test(st.txt)&&!/번째 사람/.test(st.txt)))}
 if(sc==='default2'){await p.click('#go');await p.waitForTimeout(400);ok=st.box&&pay===1}
 if(sc==='changed'||sc==='unknown'){ok=!st.box&&pay===1}
 if(sc==='dateonly'){ok=st.box&&pay===0&&!/1995/.test(st.txt)&&/12:00/.test(st.txt)}
 ok=ok&&st.sw<=390&&errs.length===0;
 if(!ok)fail++;console.log((ok?'PASS':'FAIL'),'/ko/'+pg,sc,'pay='+pay,'box='+st.box,st.sw,errs.join(';').slice(0,100),st.txt.slice(0,90));
 if(pg==='compat'&&sc==='default')await p.screenshot({path:'shot_compat.png'});
 if(pg==='love'&&sc==='default')await p.screenshot({path:'shot_love.png'});
 await c.close()}}
// 무료 미리 보기: 기본값 그대로면 결과 위 한 줄, 바꾸면 없음
for(const pg of ['','mbti','akyeon']){for(const sc of ['default','changed']){
 const c=await b.newContext({viewport:{width:390,height:844},locale:'ko-KR'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/workers\.dev/,r=>r.fulfill({status:204,body:''}));await p.route(/sajudelo\.com\/v\.js/,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
 await p.goto(base+'/ko/'+(pg?pg+'/':''),{waitUntil:'load'});
 await p.evaluate(()=>{const n=document.getElementById('nm');if(n)n.value='테스트';for(const id of ['bp','spg','spa']){const s=document.getElementById(id);if(s&&!s.value){const o=[...s.options].find(o=>o.value&&o.value!=='x');if(o)s.value=o.value}}
  for(const id of ['nm2']){const e=document.getElementById(id);if(e)e.value='상대'}});
 if(pg==='akyeon'){await p.evaluate(()=>{const e=document.getElementById('bd2');if(e&&!e.value){e.value='1992-07-08'}})}
 if(sc==='changed')await p.fill('#bd','1990-05-06');
 await p.click('#pvb');await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const n=document.getElementById('kd1pv');const o=document.getElementById('pv')||document.getElementById('pres');return {note:!!n,shown:!!(o&&!o.hidden&&o.textContent.trim()),fs:n?parseFloat(getComputedStyle(n).fontSize):0,sw:document.documentElement.scrollWidth,t:o?o.textContent.slice(0,60):''}});
 const ok=r.shown&&(sc==='default'?(r.note&&r.fs>=16):!r.note)&&r.sw<=390&&errs.length===0;if(!ok)fail++;
 console.log(ok?'PASS':'FAIL','preview /ko/'+pg,sc,JSON.stringify(r),errs.join(';').slice(0,100));
 if(pg==='mbti'&&sc==='default')await p.screenshot({path:'shot_mbti_pv.png'});
 await c.close()}}
console.log(fail?'FAIL '+fail:'ALL PASS');await b.close();process.exit(fail?1:0)})();
