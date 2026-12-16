// usage: node tests/test_sp1.js <root>  — serves root locally, blocks external requests
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':'image/svg+xml'});r.end(d)})}).listen(0);
(async()=>{const port=srv.address().port,B='http://127.0.0.1:'+port;const br=await chromium.launch();
for(const w of [390,360,1280]){const pg=await br.newPage({viewport:{width:w,height:844}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
 await pg.goto(B+'/spouse/');
 const m=await pg.evaluate(()=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=0,tiny=0;for(const e of document.querySelectorAll('body *')){if(!e.childNodes.length)continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small++;}for(const a of document.querySelectorAll('a,button,summary')){const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny++}return{over,small,tiny,buy:[...document.querySelectorAll('a.buy')].map(a=>a.getAttribute('href'))}});
 ok(!m.over,w+' no overflow');ok(m.small===0,w+' text>=16px ('+m.small+')');ok(m.tiny===0,w+' tap>=44 ('+m.tiny+')');ok(m.buy.every(h=>h==='/order.html#spouse'),w+' buy links');ok(!errs.length,w+' pageerror 0 '+errs.join('|'));
 if(w!==1280)await pg.screenshot({path:'tests/sp-'+w+'.png',fullPage:true});
 // free preview
 await pg.goto(B+'/spouse/');await pg.selectOption('#pm','3');await pg.selectOption('#pd','14');await pg.selectOption('#py','1996');await pg.fill('#pt','08:20');await pg.fill('#pc','Seoul, South Korea');
 await pg.click('[data-s=F]');await pg.click('[data-g=m]');await pg.click('#pv .go');await pg.waitForSelector('#pres:not([hidden])',{timeout:5000}).catch(()=>{});
 const pv=await pg.evaluate(()=>({t:document.getElementById('pres').innerText,over:document.documentElement.scrollWidth>innerWidth+1}));
 ok(/Look and first impression/.test(pv.t)&&/first-meeting year\s*\n?\s*20(2[7-9]|3[0-2])/.test(pv.t),w+' preview shows look + year');ok(!/undefined|NaN|null/.test(pv.t),w+' preview no broken values');ok(!pv.over,w+' preview no overflow');
 const exp=await pg.evaluate(()=>window.SPOUSE.spouseReport({y:1996,m:3,d:14,h:8,mi:20,tz:'Asia/Seoul',lon:126.98,gender:'F',lang:'en',sp:{g:'m',a:null}}));
 ok(pv.t.includes(exp.items[0].v)&&pv.t.includes(String(exp.firstMeetYM[0])),w+' preview = engine values');
 await pg.click('#pv .go');ok(!errs.length,w+' preview pageerror 0 '+errs.join('|'));
 if(w===390)await pg.screenshot({path:'tests/preview-390.png',fullPage:false});
 // validation
 await pg.goto(B+'/spouse/');await pg.click('#pv .go');ok(await pg.evaluate(()=>!document.getElementById('per').hidden),w+' empty form shows error');

 // order page
 await pg.goto(B+'/order.html#spouse');await pg.waitForTimeout(300);
 const o=await pg.evaluate(()=>({sp:!document.getElementById('spbox').hidden,h:document.getElementById('ph').textContent,chk:document.querySelector('input[value=spouse]').checked,over:document.documentElement.scrollWidth>innerWidth+1,pay:document.getElementById('pay').textContent}));
 ok(o.sp&&o.chk&&/Future Partner/.test(o.h),w+' order#spouse shows portrait box');ok(!o.over,w+' order no overflow');ok(/soon/i.test(o.pay),w+' checkout closed until Gumroad product ('+o.pay+')');
 await pg.goto(B+'/order.html#love');await pg.waitForTimeout(200);ok(await pg.evaluate(()=>document.getElementById('spbox').hidden),w+' love hides portrait box');
 ok(!errs.length,w+' order pageerror 0 '+errs.join('|'));
 if(w===390){await pg.goto(B+'/order.html#spouse');await pg.waitForTimeout(200);await pg.locator('#spbox').scrollIntoViewIfNeeded();await pg.screenshot({path:'tests/order-sp-390.png'})}
 await pg.close()}
// checkout code suffix: open checkout by forcing CHECKOUT_URL via OPEN copy
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
