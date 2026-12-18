// node tests/test_hi1.js <사이트 루트> <shots 폴더> — /spouse/ hi1 미리보기 검사(390·360·1440)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]),shots=path.resolve(process.argv[3]||'.');
const CT={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':CT[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8772);
(async()=>{const b=await chromium.launch();let fail=0;const log=(ok,m)=>{if(!ok)fail++;console.log(ok?'PASS':'FAIL',m)};
 for(const w of [390,360,1440]){const p=await b.newPage({viewport:{width:w,height:w>1000?900:844}});await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8772/spouse/',{waitUntil:'load'});await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const f=document.querySelector('.hi1-preview'),im=f&&f.querySelector('img');const small=[...document.querySelectorAll('.hi1-preview, .hi1-preview *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<16).length;
   const a=f&&f.querySelector('a').getBoundingClientRect();const buy=document.querySelector('a.buy').getBoundingClientRect();
   return {n:document.querySelectorAll('.hi1-preview').length,loaded:im&&im.complete&&im.naturalWidth===540,imgW:im&&im.getBoundingClientRect().width,small,aH:a&&a.height,over:document.documentElement.scrollWidth>innerWidth,buyTop:Math.round(buy.top+scrollY)}});
  log(r.n===1,`${w} 미리보기 1개`);log(r.loaded,`${w} 그림 로드`);log(r.small===0,`${w} 16px 미만 0`);log(r.aH>=44,`${w} 샘플 링크 ${Math.round(r.aH)}px`);log(!r.over,`${w} 가로 넘침 0`);log(errs.length===0,`${w} pageerror 0`);
  console.log(`  ${w}: 그림 폭 ${Math.round(r.imgW)}px, 구매 버튼 위치 ${r.buyTop}px`);
  await p.screenshot({path:path.join(shots,`hi1-${w}.png`),fullPage:false});if(w<1000){await p.evaluate(()=>scrollTo(0,document.querySelector('.hi1-preview').getBoundingClientRect().top+scrollY-20));await p.screenshot({path:path.join(shots,`hi1-${w}-fig.png`)})}await p.close()}
 await b.close();srv.close();console.log(fail?'FAILED '+fail:'ALL PASS');process.exit(fail?1:0)})();
