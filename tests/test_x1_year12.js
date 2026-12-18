// 실험방 1 — /x/1-year12/ 검사: node tests/test_x1_year12.js . [shotdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.'),shots=process.argv[3]||'';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const w of [390,360]){
 const ctx=await br.newContext({viewport:{width:w,height:844}});const pg=await ctx.newPage();const errs=[],beacons=[];
 pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',rt=>{const u=rt.request().url();if(u.startsWith(B))return rt.continue();if(u.includes('/v?'))beacons.push(new URL(u).searchParams.get('p')+'|'+new URL(u).searchParams.get('u'));if(u.includes('sajudelo.com/v.js'))return rt.fulfill({path:path.join(root,'v.js'),contentType:'text/javascript'});return rt.fulfill({status:204,body:''})});
 await pg.goto(B+'/x/1-year12/?ref=x1_year12');await pg.fill('#bd','1996-02-13');await pg.click('#go');await pg.waitForSelector('#buy');
 ok((await pg.$$('.m.hot')).length===2,'2 hot months');ok((await pg.$$('.m.lk')).length===10,'10 locked');
 ok((await pg.getAttribute('#buy','href')).includes('ref=x1_year12'),'buy ref');
 const chk=async tag=>{const m=await pg.evaluate(()=>{const o={over:document.documentElement.scrollWidth>innerWidth,small:[],btn:[]};
  document.querySelectorAll('p,li,label,.hint,.btn,input,select,.m b,.m span,footer').forEach(e=>{if(e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<16)o.small.push(e.className||e.tagName)});
  document.querySelectorAll('.btn,button,input[type=date],select').forEach(e=>{if(e.offsetParent&&e.getBoundingClientRect().height<44)o.btn.push(e.id||e.className)});return o});
  ok(!m.over,tag+' overflow');ok(!m.small.length,tag+' small '+m.small);ok(!m.btn.length,tag+' btn '+m.btn)};
 await chk('res'+w);if(shots)await pg.screenshot({path:shots+'/x1y-'+w+'.png',fullPage:true});
 // 다른 생일 → 결과 다름(최소 몇 개)
 const set=new Set();for(const d of ['1988-03-04','1991-07-19','1999-11-30','2003-05-05','1979-09-09']){await pg.fill('#bd',d);await pg.click('#go');await pg.waitForSelector('#buy');set.add(await pg.textContent('.hl li'))}
 ok(set.size>=3,'variety '+set.size);
 await pg.fill('#bd','');await pg.click('#go');ok(await pg.isVisible('#e-bd'),'empty error');
 await pg.click('#buy').catch(()=>{});await pg.waitForTimeout(300);
 ok(!errs.length,'pageerror '+errs);ok(beacons.some(b=>b.startsWith('/x/1-year12/preview|x1_year12')),'beacon preview '+beacons);
 await ctx.close()}
 await br.close();srv.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
