// 실험방 1 — 공유 받은 사람(ref ..._r + fs/fm)에게만 '둘이 함께 보는 궁합' 링크(…_rc)가 보이는지: node tests/test_x1_recv_compat.js .
// 12/24 브랜치 x1-recv-compat(12/25 판정 뒤 합침). 일본어는 恋愛＋相性 ¥3,980이 일본어 가격 범위(¥980~2,980) 밖이라 넣지 않음.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL',m)}};
const C=[['/x/1-year-ko/?ref=x1_yearko_r&fs=3',1,'/ko/compat/?ref=x1_yearko_rc'],['/x/1-year-ko/?ref=x1_yearko_r&fs=7',1,'/ko/compat/?ref=x1_yearko_rc'],['/x/1-year-ko/?ref=x1_yearko',0],['/x/1-year-ko/',0],
 ['/x/1-year-ko/en/?ref=x1_yearko_en_r&fs=2',1,'/order.html?ref=x1_yearko_en_rc#compat'],['/x/1-year-ko/en/?ref=x1_yearko_en',0],
 ['/x/1-year12/?ref=x1_year12_r&fm=3-8',1,'/order.html?ref=x1_year12_rc#compat'],['/x/1-year12/?ref=x1_year12_r&fm=0-1',1,'/order.html?ref=x1_year12_rc#compat'],['/x/1-year12/',0],
 ['/x/1-year12/ja/?ref=x1_year12_ja_r&fm=3-8',0],['/x/1-year-ko/ja/?ref=x1_yearko_ja_r&fs=2',0]];
const days=['1992-07-14','1985-01-30','2001-09-09','1977-04-18'];
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const [u,want,href] of C)for(const d of days){const ctx=await br.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/*',rt=>rt.request().url().startsWith(B)?rt.continue():rt.fulfill({status:204,body:''}));
  await pg.goto(B+u);await pg.fill('#bd',d);await pg.click('#go');await pg.waitForSelector('#buy');
  const a=await pg.$$eval('a[href*="_rc"]',as=>as.map(a=>({h:a.getAttribute('href'),fs:parseFloat(getComputedStyle(a).fontSize),hh:a.getBoundingClientRect().height,w:document.documentElement.scrollWidth})));
  ok(a.length===want,u+' '+d+' link count '+a.length);if(want&&a[0]){ok(a[0].h===href,u+' href '+a[0].h);ok(a[0].fs>=16,u+' 16px');ok(a[0].hh>=44,u+' 44px');ok(a[0].w<=390,u+' overflow')}
  ok(errs.length===0,u+' pageerror '+errs);await ctx.close()}
 await br.close();srv.close();console.log(fail?('FAIL '+fail+'/'+n):('ALL PASS '+n));process.exit(fail?1:0)})();
