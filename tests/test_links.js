// node tests/test_links.js <root> — /links/·/ja/links/ 390·360: 넘침 0·버튼 44px+·글씨 15px+·링크 대상 존재·pageerror 0
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.end(fs.readFileSync(f))}).listen(8799);
(async()=>{const b=await chromium.launch();
for(const pg of ['/links/','/ja/links/'])for(const w of [390,360]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith('http://localhost:8799')?r.continue():r.fulfill({status:204,body:''}));
await p.goto('http://localhost:8799'+pg);await p.waitForTimeout(300);
const i=await p.evaluate(()=>({ow:document.documentElement.scrollWidth,iw:innerWidth,a:[...document.querySelectorAll('a')].map(a=>({h:a.getBoundingClientRect().height,f:parseFloat(getComputedStyle(a).fontSize),u:a.getAttribute('href')}))}));
ok(i.ow<=i.iw,`${pg} ${w} overflow ${i.ow}/${i.iw}`);ok(i.a.every(a=>a.h>=44),`${pg} ${w} tap ≥44 ${i.a.map(a=>Math.round(a.h))}`);ok(i.a.every(a=>a.f>=15),`${pg} ${w} font`);
for(const a of i.a){const u=a.u.split('?')[0];const f=path.join(root,u.endsWith('/')?u+'index.html':u);ok(fs.existsSync(f),`${pg} target ${u}`)}
ok(!errs.length,`${pg} ${w} pageerror`);if(w===390)await p.screenshot({path:'/tmp/links'+pg.replace(/\//g,'_')+'.png',fullPage:true});await p.close()}
await b.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
