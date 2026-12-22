// usage: node tests/test_friends.js <root>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':'image/webp'});r.end(d)})}).listen(0);
const audit=(ja)=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=[],tiny=[];for(const e of document.querySelectorAll('body *')){if(e.closest('[hidden],.stage:not(.on)'))continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small.push(e.tagName+':'+e.textContent.slice(0,20));}for(const a of document.querySelectorAll('a,button,select,input')){if(a.closest('[hidden]')||a.type==='checkbox')continue;const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny.push(a.tagName+':'+(a.textContent||a.value).slice(0,20))}
 const t=[...document.querySelectorAll('header,main')].map(e=>e.innerText).join('\n');const eng=ja?(t.match(/\b[A-Za-z]{4,}(?: [A-Za-z]{3,})+/g)||[]).filter(x=>!/RED THREAD|English/.test(x)):[];return{over,small,tiny,eng,text:t}};
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
for(const L of ['','ja/'])for(const w of [390,360,1440]){const ja=!!L;const ctx=await br.newContext({viewport:{width:w,height:844},acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
 await pg.goto(B+'/'+L+'friends/');let a=await pg.evaluate(audit,ja);ok(!a.over&&!a.small.length&&!a.tiny.length,L+w+' start audit '+a.small.concat(a.tiny).join('|'));ok(!a.eng.length,L+w+' no English '+a.eng.join('|'));
 await pg.click('#go');ok((await pg.textContent('#err')).length>3,L+w+' empty error');
 await pg.fill('#nm',ja?'ゆい':'Ana');await pg.selectOption('#y','1991');await pg.selectOption('#m','2');await pg.selectOption('#d','12');await pg.click('#go');
 const link=await pg.inputValue('#lnk');ok(/friends\/\?ref=invite#i=/.test(link),L+w+' invite link '+link.slice(-30));
 // friend opens
 await pg.goto(link.replace(/^https?:\/\/[^/]+/,B));await pg.reload();await pg.waitForTimeout(300);
 ok(await pg.isVisible('#inv')&&/(Ana|ゆい)/.test(await pg.textContent('#h1')),L+w+' invite banner');ok(await pg.isHidden('#nameBox'),L+w+' name hidden for friend');
 await pg.selectOption('#y','1996');await pg.selectOption('#m','5');await pg.selectOption('#d','21');await pg.click('#go');
 await pg.waitForTimeout(250);ok(await pg.evaluate(()=>document.getElementById('stg').classList.contains('on')),L+w+' reveal stage');
 if(w===390&&!ja)await pg.screenshot({path:path.join(root,'tests/friends-stage-390.png')});
 await pg.waitForSelector('#out:not([hidden])',{timeout:6000});await pg.waitForTimeout(1800);
 a=await pg.evaluate(audit,ja);ok(+await pg.textContent('#sc')>=38,L+w+' score '+await pg.textContent('#sc'));ok((await pg.$$('#why div')).length>=2,L+w+' reasons');ok(!/undefined|NaN|null/.test(a.text),L+w+' no broken');
 ok(!a.over&&!a.small.length&&!a.tiny.length,L+w+' result audit '+a.small.concat(a.tiny).join('|'));ok(!a.eng.length,L+w+' result no English '+a.eng.join('|'));
 if(w===390)await pg.screenshot({path:path.join(root,'tests/friends-'+(ja?'ja':'en')+'-390.png'),fullPage:true});
 const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:8000}),pg.click('#card')]);const p=await dl.path();ok(fs.statSync(p).size>50000,L+w+' card png');if(w===390)fs.copyFileSync(p,'/tmp/fcard-'+(ja?'ja':'en')+'.png');
 // same pair same score
 const s1=await pg.textContent('#sc');await pg.reload();await pg.selectOption('#y','1996');await pg.selectOption('#m','5');await pg.selectOption('#d','21');await pg.click('#go');await pg.waitForSelector('#out:not([hidden])',{timeout:6000});await pg.waitForTimeout(2200);ok(await pg.textContent('#sc')===s1,L+w+' deterministic');
 ok(!errs.length,L+w+' pageerror 0 '+errs.join('|'));await ctx.close()}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
