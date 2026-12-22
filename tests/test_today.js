// usage: node tests/test_today.js <root>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':f.endsWith('.webp')?'image/webp':'image/svg+xml'});r.end(d)})}).listen(0);
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
const audit=()=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=[],tiny=[];for(const e of document.querySelectorAll('body *')){if(e.closest('[hidden],.stage:not(.on)'))continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small.push(e.tagName+':'+e.textContent.slice(0,20));}for(const a of document.querySelectorAll('a,button,summary,select')){if(a.closest('[hidden]'))continue;const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny.push(a.textContent.slice(0,20))}return{over,small,tiny}};
for(const w of [390,360,1440]){const ctx=await br.newContext({viewport:{width:w,height:844}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
 await pg.goto(B+'/today/');let a=await pg.evaluate(audit);ok(!a.over,w+' no overflow');ok(!a.small.length,w+' text>=16 '+a.small.join('|'));ok(!a.tiny.length,w+' tap>=44 '+a.tiny.join('|'));
 await pg.click('.btn[type=submit]');ok(/month, day and year/.test(await pg.textContent('#err')),w+' empty error');
 await pg.selectOption('#m','2');await pg.selectOption('#d','30');await pg.selectOption('#y','1995');await pg.click('[data-g=F]');await pg.click('.btn[type=submit]');ok(/does not have 30/.test(await pg.textContent('#err')),w+' bad date error');
 await pg.selectOption('#d','12');await pg.selectOption('#y','1991');await pg.click('[data-g=M]');await pg.click('.btn[type=submit]');
 await pg.waitForTimeout(400);ok(await pg.evaluate(()=>document.getElementById('stg').classList.contains('on')),w+' reveal stage shows');
 if(w===390)await pg.screenshot({path:'tests/today-stage-390.png'});
 await pg.waitForSelector('#out:not([hidden])',{timeout:6000});await pg.waitForTimeout(1600);
 const r=await pg.evaluate(()=>({t:document.getElementById('out').innerText,n:document.querySelectorAll('.tile.on').length,stage:document.getElementById('stg').classList.contains('on')}));
 ok(r.n===4&&!r.stage,w+' 4 tiles revealed');ok(!/undefined|NaN|null/.test(r.t),w+' no broken values');ok(/Best hours: \d/.test(r.t)&&/Why: /.test(r.t),w+' why + hours');
 const d=new Date();const exp=await pg.evaluate(D=>window.TIMING.today({y:1991,m:2,d:12,h:12,mi:0,tz:'UTC',lon:0,gender:'M',hourUnknown:true},'money',D),[d.getFullYear(),d.getMonth()+1,d.getDate()]);
 ok(r.t.includes('Money')&&(await pg.evaluate(()=>[...document.querySelectorAll('.tile')][1].querySelector('.ring b').textContent))==String(exp.s),w+' money tile = engine ('+exp.s+')');
 a=await pg.evaluate(audit);ok(!a.over,w+' result no overflow');ok(!a.small.length,w+' result text>=16 '+a.small.join('|'));ok(!a.tiny.length,w+' result tap>=44 '+a.tiny.join('|'));
 await pg.click('#picks [data-t=money]');await pg.click('#picks [data-t=helper]');ok(/save \$4\.98/.test(await pg.textContent('#pNote')),w+' month 3 picks save');
 await pg.click('[data-p=w]');ok(/save \$2\.98/.test(await pg.textContent('#pNote')),w+' week 3 picks save');
 const href=await pg.getAttribute('#buy','href');ok(href.startsWith('https://deloshop.gumroad.com/l/red-thread-this-week?wanted=true&variant=3%20topics&order=1991-02-12%7CM%7C0%7Clove%2Cmoney%2Chelper'),w+' buy link '+href);ok(/\$5\.99/.test(await pg.textContent('#buy')),w+' buy label');
 await pg.click('#tmr');await pg.waitForTimeout(800);ok(/^Tomorrow/.test(await pg.textContent('#h2day')),w+' tomorrow');
 if(w===390){await pg.click('#tmr');await pg.waitForTimeout(900);await pg.evaluate(()=>document.getElementById('out').scrollIntoView());await pg.screenshot({path:'tests/today-390.png',fullPage:true})}
 if(w===1440)await pg.screenshot({path:'tests/today-1440.png',fullPage:true});
 // remembered on reload
 await pg.reload();await pg.waitForTimeout(400);ok(await pg.evaluate(()=>!document.getElementById('out').hidden),w+' remembers birth date');
 ok(!errs.length,w+' pageerror 0 '+errs.join('|'));await ctx.close()}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
