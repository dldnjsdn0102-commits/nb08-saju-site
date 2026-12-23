// 사이트 404(세일즈 실험 5 x5-404): 틀린 주소 바로잡기 + 언어별 안내. python3 tools/serve404.py 대신 404를 흉내 내는 라우트로 시험
const {chromium}=require('playwright');const fs=require('fs');const H=fs.readFileSync(__dirname+'/../404.html','utf8');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
const C=[['/x/5chemi','ko','/x/5-chemi/?ref=x5_chemi_404'],['/X/5-Chemi','ko','/x/5-chemi/?ref=x5_chemi_404'],['/chemi','ko','/x/5-chemi/?ref=x5_chemi_404'],['/x5-omikuji','ja','/x/5-omikuji/?ref=x5_omikuji_404'],['/omikuji/en','en','/x/5-omikuji/en/?ref=x5_omikuji_en_404'],
['/X/5-valentine/?ref=ig','en','/x/5-valentine/?ref=ig'],['/x/5-seollal','ko',null],['/GUIDE/','en','/guide/'],['/nothing-here','ko',null],['/ja/nothing','ja',null],['/en/zz','en',null]];
for(const [u,lang,want] of C){const c=await b.newContext({viewport:{width:390,height:844},locale:lang==='ja'?'ja-JP':lang==='en'?'en-US':'ko-KR'});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.route(/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.route(r=>{const x=new URL(r);return x.host==='localhost:8765'&&!/^\/x\/5-(chemi|omikuji|valentine)\/|^\/guide\/$|^\/favicon/.test(x.pathname)},r=>r.request().method()==='HEAD'?r.fulfill({status:404,body:''}):r.fulfill({status:404,contentType:'text/html',body:H}));
await p.goto(B+u);await p.waitForTimeout(1200);const url=p.url().replace(B,'');
const r=await p.evaluate(()=>({h:(document.querySelector('h1')||{}).textContent||'',btn:[...document.querySelectorAll('a.b')].map(a=>Math.round(a.getBoundingClientRect().height)),fs:document.querySelector('p')?parseFloat(getComputedStyle(document.querySelector('p')).fontSize):0,sw:document.documentElement.scrollWidth,vis:getComputedStyle(document.body).visibility,my:(()=>{const a=document.getElementById('my');return a?[a.getAttribute('href'),Math.round(a.getBoundingClientRect().height)]:null})()}));
let ok=!e.length;if(want)ok=ok&&url===want;else ok=ok&&r.vis==='visible'&&r.btn.length>=2&&r.btn.every(h=>h>=44)&&r.fs>=16&&r.sw<=390&&r.my&&r.my[1]>=44&&r.my[0]===(lang==='ja'?'/ja/my/?ref=404':lang==='en'?'/my/?ref=404':'/ko/my/?ref=404')&&(lang==='ja'?/ページ/.test(r.h):lang==='en'?/find/.test(r.h):/페이지/.test(r.h));
if(!ok)f++;console.log(ok?'ok  ':'FAIL',u,'→',url,want?'':JSON.stringify(r),e);if(!want&&process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-'+lang+'.png'});await c.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
