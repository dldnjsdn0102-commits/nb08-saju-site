// usage: node tests/test_ja_today.js <root>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':'image/webp'});r.end(d)})}).listen(0);
const K={'AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:true,kind:'d30',n:2,order:'1991-02-12|M|0|love,money|ja',date:'2026-12-16T03:00:00Z'},'EEEEEEEE-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:true,kind:'week',n:4,order:'1996-05-21|F|0|love,money,work,helper|ja',date:'2026-12-16T03:00:00Z'}};
const audit=()=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=[],tiny=[];for(const e of document.querySelectorAll('body *')){if(e.closest('[hidden],.stage:not(.on)'))continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small.push(e.tagName+':'+e.textContent.slice(0,20));}for(const a of document.querySelectorAll('a,button,select,input,[role=button]')){if(a.closest('[hidden]')||a.type==='checkbox')continue;const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny.push(a.textContent.slice(0,20))}
 const t=[...document.querySelectorAll('main,header,form')].filter(e=>!e.closest('[hidden]')).map(e=>e.innerText).join('\n');const eng=(t.match(/\b[A-Za-z]{4,}(?: [A-Za-z]{3,})+/g)||[]).filter(x=>!/RED THREAD|Gumroad|Red Thread|Google|Android|iPhone|English/.test(x));return{over,small,tiny,eng,text:t}};
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
for(const w of [390,360,1440]){const ctx=await br.newContext({viewport:{width:w,height:844},acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',async r=>{const u=r.request().url();if(u.includes('/lic')){const k=JSON.parse(r.request().postData()).key;return r.fulfill({contentType:'application/json',body:JSON.stringify(K[k]||{ok:false,why:'notfound'})})}return u.startsWith(B)?r.continue():r.abort()});
 await pg.goto(B+'/ja/today/');await pg.selectOption('#y','1991');await pg.selectOption('#m','2');await pg.selectOption('#d','12');await pg.click('[data-g=M]');await pg.click('.btn[type=submit]');
 await pg.waitForSelector('#out:not([hidden])',{timeout:6000});await pg.waitForTimeout(1600);
 let a=await pg.evaluate(audit);ok(!a.over&&!a.small.length&&!a.tiny.length,w+' ja today audit '+a.small.concat(a.tiny).join('|'));ok(!a.eng.length,w+' ja today no English '+a.eng.slice(0,5).join('|'));ok(!/undefined|NaN|null/.test(a.text),w+' ja today no broken');
 await pg.click('#picks [data-t=money]');const href=await pg.getAttribute('#buy','href');ok(/order=1991-02-12%7CM%7C0%7Clove%2Cmoney%7Cja/.test(href),w+' ja order code has |ja');
 if(w===390)await pg.screenshot({path:path.join(root,'tests/ja-today-390.png'),fullPage:true});
 // en open page redirects ja order
 await pg.goto(B+'/today/open/');await pg.fill('#key','AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDDD');await pg.click('#go');await pg.waitForURL(/\/ja\/today\/open\//,{timeout:5000}).catch(()=>{});ok(/\/ja\/today\/open\//.test(pg.url()),w+' en open → ja redirect');
 await pg.waitForSelector('#out:not([hidden])',{timeout:6000});await pg.waitForTimeout(1200);
 a=await pg.evaluate(audit);ok(/30日/.test(a.text)&&(await pg.$$('.cal button')).length===30,w+' ja d30 shown');ok(!a.over&&!a.small.length&&!a.tiny.length,w+' ja open audit '+a.small.concat(a.tiny).join('|'));ok(!a.eng.length,w+' ja open no English '+a.eng.slice(0,5).join('|'));ok(!/undefined|NaN|null/.test(a.text),w+' ja open no broken');
 if(w===390)await pg.screenshot({path:path.join(root,'tests/ja-open-390.png'),fullPage:true});
 await pg.goto(B+'/ja/today/open/#k=EEEEEEEE-BBBBBBBB-CCCCCCCC-DDDDDDDD');await pg.reload();await pg.waitForSelector('#out:not([hidden])');ok((await pg.$$('.bars [data-i]')).length===7,w+' ja week bars');
 ok(!errs.length,w+' pageerror 0 '+errs.join('|'));await ctx.close()}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
