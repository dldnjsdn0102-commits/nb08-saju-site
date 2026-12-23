// 실험방 1 — 일본어 年運 결제 불가(x/5-ja.js year:false) 동안 year12/ja·year-ko/ja: 年運 상자·잠금 줄 숨김, 準備中 안내 + 未来のパートナー 카드가 공유 위로, 바닥글 年運 링크도 未来のパートナー로. year:true면 그대로.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]||'.');let Y='false';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/x/5-ja.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.X5JA={year:'+Y+'};')}if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL',m)}};
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const y of ['false','true'])for(const u of ['/x/1-year12/ja/','/x/1-year-ko/ja/'])for(const w of [390,320]){Y=y;
  const pg=await br.newPage({viewport:{width:w,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route('**/*',rt=>rt.request().url().startsWith(B)?rt.continue():rt.fulfill({status:204,body:''}));
  await pg.goto(B+u+'?ref=x1_test');await pg.fill('#bd','1992-03-15');await pg.click('#go');await pg.waitForSelector('#fp',{state:'attached'});await pg.waitForTimeout(150);
  const r=await pg.evaluate(()=>{const v=e=>!!(e&&e.offsetParent);const fp=document.getElementById('fp'),sh=document.querySelector('#out .share'),so=document.querySelector('.x1soon');
   return {offer:v(document.querySelector('#out .offer')),buy:v(document.getElementById('buy')),lk:[...document.querySelectorAll('#out li.lk')].some(v),soon:v(so),soonFs:so?parseFloat(getComputedStyle(so).fontSize):0,fpAbove:!!(fp&&sh&&(fp.compareDocumentPosition(sh)&Node.DOCUMENT_POSITION_FOLLOWING)),fpH:fp?fp.getBoundingClientRect().height:0,over:document.documentElement.scrollWidth>innerWidth}});
  const t=y+' '+u+' '+w;
  const ft=await pg.evaluate(()=>{const a=document.getElementById('ftyr');return a?[a.getAttribute('href'),a.textContent]:null});
  if(y==='false')ok(ft&&/#spouse$/.test(ft[0])&&/_ftfp/.test(ft[0])&&ft[1]==='未来のパートナー診断',t+' 바닥글 年運→パートナー '+JSON.stringify(ft));else ok(ft&&/#year$/.test(ft[0])&&ft[1]==='2027年の年運',t+' 바닥글 年運 그대로 '+JSON.stringify(ft));
  if(y==='false'){ok(!r.offer&&!r.buy&&!r.lk,t+' 年運 숨김 '+JSON.stringify(r));ok(r.soon&&r.soonFs>=16,t+' 準備中 안내');ok(r.fpAbove&&r.fpH>=44,t+' fp 공유 위·44px')}
  else{ok(r.offer&&r.buy&&!r.soon,t+' 기본 그대로 '+JSON.stringify(r));ok(await pg.evaluate(()=>{const f=document.getElementById('fp');return !f||!f.offsetParent}),t+' 年運 열림이면 未来のパートナー 카드 숨김')}
  ok(!r.over,t+' overflow');ok(!errs.length,t+' pageerror '+errs);await pg.close()}
 await br.close();srv.close();console.log(fail?'FAIL '+fail+'/'+n:'test_x1_ja_soon: ALL PASS '+n);process.exit(fail?1:0)})();
