// 실험5 — 궁합 검색 페이지 6쪽 밸런타인 케미 링크(x5c): 390px·44px·16px·pageerror 0·2/16 숨김
const {chromium}=require('playwright');const B=process.env.BASE||'http://localhost:8765';
const P=require('child_process').execSync('git -c core.quotepath=off grep -l "<!-- x5c -->" -- guide ja free ko/guide friends',{encoding:'utf8'}).trim().split('\n').map(f=>'/'+f.replace(/index\.html$/,'')).filter(u=>!/2027-(정미년-뜻|재물운-달)/.test(u));/* 설날 줄(숨김→1/15)은 test_x5_tojeong */const SEASON=/day-animal|korean-zodiac-2027|lucky-color|money-2027|career-move|moving-2027|exam-luck|business-startup|born-in|tai-sui|2027-(丁未|引越|起業|転職|金運|いつから|人間関係|年男)|without-birth-time|生まれた時間|how-to-read|saju-vs-|nobleman|career-aptitude|天乙貴人/;
(async()=>{const b=await chromium.launch();let fail=0;
for(const day of ['2026-12-24','2027-01-10','2027-02-16'])for(const u of P){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const t=new Date(day+'T03:00:00Z').getTime();
 await p.addInitScript(t=>{const D=Date;const off=t-D.now();class F extends D{constructor(...x){x.length?super(...x):super(D.now()+off)}static now(){return D.now()+off}};window.Date=F},t);
 await p.route(/sajudelo\.com\/v\.js|workers\.dev|googletagmanager|google-analytics/,r=>r.fulfill({status:200,body:''}));
 await p.goto(B+encodeURI(u),{waitUntil:'load'});await p.waitForTimeout(300);
 if(u.includes('day-animal')){await p.selectOption('#y','1995');await p.selectOption('#m','7');await p.selectOption('#d','2');await p.evaluate(()=>document.getElementById('f').requestSubmit());await p.waitForTimeout(800)}
 const r=await p.evaluate(()=>{const e=document.querySelector('p.x5c a');if(!e)return{gone:true,sw:document.documentElement.scrollWidth};const R=e.getBoundingClientRect();return{h:R.height,fs:parseFloat(getComputedStyle(e).fontSize),href:e.getAttribute('href'),vis:!!e.offsetParent,sw:document.documentElement.scrollWidth}});
 const ok=errs.length===0&&r.sw<=390&&(day>'2027-02-15'?r.gone:(r.vis&&r.h>=44&&r.fs>=16&&((SEASON.test(decodeURI(u))&&day<'2027-01-08')?/5-omikuji\/(en\/)?\?ref=x5_omikuji_(en|ja)_(g_|dayanimal)/:/(5-valentine\/(ja\/)?\?ref=x5_val_(ja_)?(g_|dayanimal)|5-chemi\/\?ref=x5_chemi_g_)/).test(r.href)));
 if(!ok||day==='2027-01-10')console.log(ok?'ok  ':'FAIL',day,decodeURI(u),JSON.stringify(r),errs.slice(0,1));if(!ok)fail++;
 if(process.env.SHOTDIR&&day<'2027'&&(u.includes('ja/')||u.includes('saju-compat'))){await p.evaluate(()=>document.querySelector('p.x5c').scrollIntoView({block:'center'}));await p.screenshot({path:process.env.SHOTDIR+'/c'+u.replace(/\//g,'_')+'.png'})}
 await p.close()}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
