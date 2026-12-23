// 실험방 1 — 다섯 실험 페이지 공통 손님 길 검사: node tests/test_x1_funnel.js .
// 견본 날짜 알림 · 생일 이어 쓰기(rt_today) · 받은 사람 카드 · 결제 버튼 ref 이어 주기 · 앱 안 브라우저 이미지 대체 · 390px 넘침/pageerror
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');
// 12/23 20:5x: 일본어 年運 판매 스위치(x/5-ja.js)는 이 시험에서 year:true로 고정(기본 길 검사). 準備中 길은 tests/test_x1_ja_soon.js.
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/x/5-ja.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.X5JA={year:true};')}if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(200,{'content-type':'text/html'});return r.end('<html>stub</html>')}
 r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
const IG='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.0';
const P=[
 {u:'/x/1-year12/',base:'x1_year12',recv:'?ref=x1_year12_r&fm=3-8',sub:'x1_year12_g_career-move-2027'},
 {u:'/x/1-year12/ja/',base:'x1_year12_ja',recv:'?ref=x1_year12_ja_r&fm=1-6',sub:'x1_year12_ja_g_teibi'},
 {u:'/x/1-year-ko/',base:'x1_yearko',recv:'?ref=x1_yearko_r&fs=4',sub:'x1_yearko_g_x'},
 {u:'/x/1-year-ko/ja/',base:'x1_yearko_ja',recv:'?ref=x1_yearko_ja_r&fs=2',sub:'x1_yearko_ja_g_tsuhensei'},
 {u:'/x/1-year-ko/en/',base:'x1_yearko_en',recv:'?ref=x1_yearko_en_r&fs=6',sub:'x1_yearko_en_g_eating-god'},
 {u:'/x/1-money27/',base:'x1_money27',recv:'?ref=x1_money27_r&fs=2',sub:'x1_money27_g_wealth-star'},
 {u:'/x/1-money27/ko/',base:'x1_money27_ko',recv:'?ref=x1_money27_ko_r&fs=2',sub:'x1_money27_ko_g_x'},
 {u:'/x/1-mbti-pair/',base:'x1_mbtipair',recv:'?f=INFP&n=a&ref=x1_mbtipair_r',sub:'x1_mbtipair_shop',mb:1}];
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 const mk=async(o={})=>{const c=await br.newContext({viewport:{width:390,height:844},acceptDownloads:true,...o});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('**/*',rt=>rt.request().url().startsWith(B)?rt.continue():rt.fulfill({status:204,body:''}));return [c,p]};
 const fill=async(p,x,date)=>{if(x.mb){await p.fill('#nm','하늘');await p.selectOption('#bp','126.98')}if(date)await p.fill('#bd',date)};
 const go=x=>x.mb?'#pvb':'#go';const shown=p=>p.evaluate(()=>{const o=document.querySelector('#out:not([hidden]),#pv:not([hidden])');return !!(o&&o.innerText.trim().length>20)});
 for(const x of P){
  // 1 견본 날짜: 첫 클릭 알림, 두 번째 결과
  let [c,p]=await mk();await p.goto(B+x.u);await fill(p,x);await p.click(go(x));await p.waitForTimeout(150);
  ok(!(await shown(p))&&await p.evaluate(()=>!document.getElementById('e-bd').hidden),x.u+' sample warn');
  await p.click(go(x));await p.waitForTimeout(150);ok(await shown(p),x.u+' sample second click');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=390),x.u+' overflow');ok(!p.errs.length,x.u+' pageerror '+p.errs);await c.close();
  // 2 이어 쓰기: rt_today 값은 알림 없이 바로 결과
  [c,p]=await mk();await c.addInitScript(()=>localStorage.setItem('rt_today',JSON.stringify({y:1990,m:7,d:4,g:'M',late:false})));
  await p.goto(B+x.u);ok(await p.inputValue('#bd')==='1990-07-04',x.u+' prefill');await fill(p,x);await p.click(go(x));await p.waitForTimeout(150);ok(await shown(p),x.u+' prefill first click');await c.close();
  // 3 받은 사람 카드 + 결제 버튼 ref
  [c,p]=await mk();await p.goto(B+x.u+x.recv);ok(await p.evaluate(()=>!!document.querySelector('.frc,#inv:not([hidden])')),x.u+' recv card');
  ok(await p.evaluate(s=>document.querySelector(s).getBoundingClientRect().bottom,go(x))<=(x.mb?960:844),x.u+' recv button position');await c.close();
  [c,p]=await mk();await p.goto(B+x.u+'?ref='+x.sub);await fill(p,x,'1997-05-12');await p.click(go(x));await p.waitForTimeout(150);
  if(x.mb)ok((await p.getAttribute('#buy','href')).includes('ref='+x.sub),x.u+' buy ref');
  else{await p.click('#buy');await p.waitForTimeout(200);ok(p.url().includes('ref='+x.sub),x.u+' buy ref '+p.url())}
  await c.close();
  [c,p]=await mk();await p.goto(B+x.u+'?ref=zz');await fill(p,x,'1997-05-12');await p.click(go(x));await p.waitForTimeout(150);
  ok((await p.getAttribute('#buy','href')).includes('ref='+x.base),x.u+' buy base ref');await c.close();
  // 4 앱 안 브라우저: 이미지 화면 띄우기
  [c,p]=await mk({userAgent:IG});await p.goto(B+x.u);await fill(p,x,'1997-05-12');await p.click(go(x));await p.waitForTimeout(1000);
  const hasShi=!!(await p.$('#shi'));ok(hasShi,x.u+' image button');if(hasShi)await p.click('#shi');const ov=hasShi&&await p.waitForSelector('div[role=dialog] img',{timeout:8000}).then(()=>true).catch(()=>false);ok(ov,x.u+' inapp overlay');
  if(ov){await p.click('div[role=dialog] button');ok(await p.evaluate(()=>!document.querySelector('div[role=dialog]')),x.u+' overlay close')}await c.close();
 }
 // 7 일본어 年運 결제 불가 동안: JA 결과 아래 未来のパートナー診断(¥1,980, 공개 중) 연결 — ref·#spouse·44px 이상·버튼보다 아래
 for(const x of P.filter(q=>q.u.includes('/ja/'))){const [c,p]=await mk();await p.goto(B+x.u);await p.fill('#bd','1992-03-15');await p.click('#go');await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{const a=document.getElementById('fp'),b=document.getElementById('buy');if(!a)return null;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return {h:a.getAttribute('href'),ht:ra.height,below:ra.top>rb.bottom,fs:Math.min(...[...a.querySelectorAll('span,b')].map(e=>parseFloat(getComputedStyle(e).fontSize)))}});
  ok(r&&r.h==='/ja/order.html?ref='+x.base+'_fp#spouse',x.u+' fp href '+(r&&r.h));{const yr=await p.evaluate(()=>!window.X5JA||window.X5JA.year!==false);/* 12/23 23:4x 年運 열림이면 #fp 숨김(x1fpoff) */if(yr)ok(r&&r.ht===0,x.u+' fp 숨김(年運 열림) '+JSON.stringify(r));else ok(r&&r.ht>=44&&r.below&&r.fs>=16,x.u+' fp size/pos '+JSON.stringify(r))}
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=390),x.u+' fp overflow');ok(!p.errs.length,x.u+' fp pageerror '+p.errs);await c.close()}
 // 8 Enter로 보기: 생일 칸에서 Enter → 결과(견본 날짜면 알림 먼저)
 for(const x of P){const [c,p]=await mk();await p.goto(B+x.u);await fill(p,x);await p.focus('#bd');await p.keyboard.press('Enter');await p.waitForTimeout(150);
  ok(!(await shown(p))&&await p.evaluate(()=>!document.getElementById('e-bd').hidden),x.u+' enter sample warn');
  await p.fill('#bd','1992-03-15');await p.focus('#bd');await p.keyboard.press('Enter');await p.waitForTimeout(200);ok(await shown(p),x.u+' enter shows');ok(!p.errs.length,x.u+' enter pageerror '+p.errs);await c.close()}
 // 9 결제 버튼 누르고 뒤로 오면 결과 다시 보임(미리보기 비컨은 다시 안 셈)
 for(const x of P){const [c,p]=await mk();const bc=[];await p.goto(B+x.u);await fill(p,x,'1992-03-15');await p.click(go(x));await p.waitForTimeout(200);
  p.on('request',q=>{if(q.url().includes('/v?'))bc.push(new URL(q.url()).searchParams.get('p'))});await p.click('#buy');await p.waitForTimeout(300);await p.goBack();await p.waitForTimeout(500);
  ok(await shown(p),x.u+' back restore');ok(!bc.some(v=>/preview/.test(v||'')),x.u+' back no preview beacon '+bc);ok(!p.errs.length,x.u+' back pageerror '+p.errs);await c.close()}
 await br.close();srv.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
