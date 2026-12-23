// 세일즈 실험 5 omikuji '今日の一言/Today's line'(x/5-omikuji/daily.js): JA·EN 390px, 200명 × 오늘·내일, pageerror 0, 16px+, 링크 44px+, 가로 넘침 0, 연속 일수
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
for(const [path,lang] of [['/x/5-omikuji/','ja'],['/x/5-omikuji/en/','en']]){
 const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[],bea=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js/,r=>r.fulfill({status:200,body:''}));await p.route(/workers\.dev/,r=>{bea.push(decodeURIComponent((r.request().url().match(/[?&]p=([^&]*)/)||[])[1]||''));r.fulfill({status:200,body:''})});
 // 어제 방문 기록을 심어 연속 2일 확인
 await p.addInitScript(()=>{try{const y=new Date(Date.now()+9*3600e3-864e5).toISOString().slice(0,10);if(!localStorage.getItem('x5omi_seed')){localStorage.setItem('x5omi_days',JSON.stringify([y]));localStorage.setItem('x5omi_seed','1')}}catch(e){}});
 await p.goto(B+path+'?ref=x5_test');
 await p.fill('#bd','1993-06-15');await p.click('#go');await p.waitForSelector('#x5d',{timeout:5000});
 const c=await p.evaluate(()=>{const x=document.getElementById('x5d');const st=document.querySelector('.stage');const a=document.getElementById('x5d-a');
  const small=[...x.querySelectorAll('h2,p,a,b,small')].filter(e=>e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<16).length;
  return{after:st.nextElementSibling===x,small,ah:a.getBoundingClientRect().height,href:a.getAttribute('href'),sw:document.documentElement.scrollWidth,txt:x.innerText,n:document.querySelectorAll('#x5d').length}});
 const sh=await p.evaluate(()=>{const a=document.getElementById('x5d-s');const r=a.getBoundingClientRect();return{h:a.href,ht:r.height}});const su=new URL(sh.h);
 ok(sh.ht>=44&&(lang==='ja'?/line\.me/.test(su.host):su.host==='www.threads.net'),lang+' 한마디 공유 '+sh.h);ok(new URL(su.searchParams.get('url')).searchParams.get('ref')===(lang==='ja'?'x5_omikuji_dl':'x5_omikuji_en_dl'),lang+' 한마디 공유 ref');
 ok(c.after,lang+' 위치');ok(c.small===0,lang+' 16px 미만 '+c.small);ok(c.ah>=44,lang+' 링크 높이 '+c.ah);ok(c.sw<=390,lang+' 가로 '+c.sw);ok(c.n===1,lang+' 상자 수');
 ok(/(2日続けて|2 days in a row)/.test(c.txt),lang+' 연속 2일');ok(c.href===(lang==='ja'?'/ja/today/?ref=x5_omikuji_daily':'/today/?ref=x5_omikuji_en_daily'),lang+' href');
 // 다시 뽑기 → 다른 날짜로 다시 결과: 상자 1개, 내용 갱신
 await p.click('#again');await p.fill('#bd','1988-02-03');await p.click('#go');await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>document.querySelectorAll('#x5d').length)===1,lang+' 다시 뽑기 후 상자 1개');
 // 200명 × 오늘·내일·모레: 열 가지 十神 모두 나오고 문장 비지 않음
 const d=await p.evaluate(()=>{const ST='甲乙丙丁戊己庚辛壬癸',seen={};let bad=0,chg=0;const base=Date.now()+9*3600e3;
  for(let i=0;i<200;i++){const y=1960+(i*7)%50,m=1+(i*5)%12,dd=1+(i*11)%28;const v=y+'-'+String(m).padStart(2,'0')+'-'+String(dd).padStart(2,'0');const R=OM.calc(v,i%9===0);if(!R){bad++;continue}
   const gs=[0,1,2].map(k=>{const t=new Date(base+k*864e5);const P=TIMING.pillars({y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate(),h:12,mi:0,tz:'UTC',lon:0,hourUnknown:true});return X5D.god(R.ds,ST.indexOf(P.day[0]))});
   gs.forEach(g=>{seen[g]=(seen[g]||0)+1;const t=X5D.TX[g];if(!t||!t[0]||!t[1])bad++});if(gs[0]!==gs[1])chg++}
  return{seen,bad,chg}});
 console.log(lang,'十神',JSON.stringify(d.seen),'bad',d.bad,'오늘≠내일',d.chg);
 ok(Object.keys(d.seen).length===10&&d.bad===0&&d.chg===200,lang+' 200명 분포');
 ok(bea.some(x=>/\/daily-repeat$/.test(x)),lang+' 비콘 daily-repeat '+bea.join(','));
 ok(errs.length===0,lang+' pageerror '+errs.join('|'));
 if(process.env.SHOT)await p.locator('#x5d').screenshot({path:process.env.SHOT+'-'+lang+'.png'});
 await ctx.close()}

// 특별한 날 표시: 1/1·2/4는 JA·EN, 1/11은 JA만
for(const [day,ja,en] of [['2027-01-01','【元日】','New Year’s Day'],['2027-02-04','【立春】','Ipchun'],['2027-01-11','【成人の日】',null],['2027-01-20',null,null]]){
 for(const [path,lang] of [['/x/5-omikuji/','ja'],['/x/5-omikuji/en/','en']]){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
  await p.addInitScript(t=>{const n0=Date.now.bind(Date);const off=t-n0();Date.now=()=>n0()+off},Date.parse(day+'T03:00:00Z'));
  await p.goto(B+path);await p.fill('#bd','1993-06-15');await p.click('#go');await p.waitForSelector('#x5d',{timeout:5000});
  const t=await p.textContent('#x5d p');const want=lang==='ja'?ja:en;
  ok(want?t.includes(want):!(/【|New Year’s Day|Ipchun|Valentine/.test(t)),lang+' '+day+' 특별한 날 '+t);ok(errs.length===0,lang+day+' pageerror');await p.close()}}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
