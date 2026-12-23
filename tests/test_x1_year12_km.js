// 실험방 1 — year12(EN·JA) 무료 '밝은 두 달'·'사랑 달'이 리포트와 같은 K_MONTHS 값인지: node tests/test_x1_year12_km.js .
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');
// 12/23 22:4x: 일본어 年運 판매 스위치(x/5-ja.js)는 year:true로 고정(달 계산 검사). 準備中 길은 test_x1_ja_soon.js.
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/x/5-ja.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('window.X5JA={year:true};')}if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL',m)}};
const MF=['January','February','March','April','May','June','July','August','September','October','November','December'];
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 const days=['1996-04-12','1988-03-04','1991-07-19','1999-11-30','2003-05-05','1979-09-09','1965-12-31','2012-01-01','1930-06-15','1984-08-08','1993-10-21','2000-02-29'];
 for(const lang of ['en','ja']){const ctx=await br.newContext({viewport:{width:390,height:844}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/*',rt=>{const u=rt.request().url();if(u.startsWith(B))return rt.continue();return rt.fulfill({status:204,body:''})});
  await pg.goto(B+'/x/1-year12/'+(lang==='ja'?'ja/':'')+'?ref=x1_year12');ok(await pg.evaluate(()=>typeof K_MONTHS==='function'),lang+' K_MONTHS loaded');
  for(const d of days)for(const g of ['F','M'])for(const late of [false,true]){
   await pg.fill('#bd',d);await pg.check('input[name=g][value='+g+']');if(late)await pg.check('#late');else await pg.uncheck('#late');await pg.click('#go');await pg.waitForSelector('#buy');
   const got=await pg.$$eval('.m.hot',e=>e.map(x=>x.parentNode?Array.from(x.parentNode.children).indexOf(x):-1));
   const [y,m,dd]=d.split('-').map(Number);
   const exp=await pg.evaluate(a=>{const K=K_MONTHS(a);const L=K.months.map(o=>o.L);let lv=0;L.forEach((v,i)=>{if(v>L[lv])lv=i});return {best:K.best.map(x=>x-1).sort((p,q)=>p-q),lv}},{y,m,d:dd,h:late?23:12,mi:late?30:0,tz:'UTC',lon:0,gender:g,hourUnknown:!late});
   ok(JSON.stringify(got)===JSON.stringify(exp.best),lang+' '+d+g+late+' best '+got+' vs '+exp.best);
   {const t=await pg.textContent('.hl');ok(lang==='en'?t.includes('Best month for love: '+MF[exp.lv]):t.includes('恋愛にいちばんいい月：'+(exp.lv+1)+'月'),lang+' '+d+g+' love '+(exp.lv+1))}
  }
  ok(!errs.length,lang+' pageerror '+errs);await ctx.close()}
 await br.close();srv.close();console.log(fail?'FAIL '+fail+'/'+n:'ALL PASS '+n);process.exit(fail?1:0)})();
