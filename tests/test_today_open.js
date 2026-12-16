// usage: node tests/test_today_open.js <root> — /lic mocked
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':f.endsWith('.webp')?'image/webp':'image/svg+xml'});r.end(d)})}).listen(0);
const K={'AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:true,kind:'d30',n:2,order:'1993-02-12|M|0|love,money',date:'2026-12-16T03:00:00Z'},
 'EEEEEEEE-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:true,kind:'week',n:4,order:'1996-05-21|F|0|love,money,work,helper',date:'2026-12-16T03:00:00Z'},
 'GGGGGGGG-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:true,kind:'week',n:1,order:'',date:'2026-12-16T03:00:00Z'},
 'FFFFFFFF-BBBBBBBB-CCCCCCCC-DDDDDDDD':{ok:false,why:'refunded'}};
const audit=()=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=[],tiny=[];for(const e of document.querySelectorAll('body *')){if(e.closest('[hidden]'))continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small.push(e.tagName+':'+e.textContent.slice(0,20));}for(const a of document.querySelectorAll('a,button,select,input,[role=button]')){if(a.closest('[hidden]')||a.type==='checkbox')continue;const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny.push(a.tagName+':'+a.textContent.slice(0,20))}return{over,small,tiny,text:document.body.innerText}};
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
for(const w of [390,360,1440]){const ctx=await br.newContext({viewport:{width:w,height:844},acceptDownloads:true});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',async r=>{const u=r.request().url();if(u.includes('/lic')){const k=JSON.parse(r.request().postData()).key;return r.fulfill({contentType:'application/json',body:JSON.stringify(K[k]||{ok:false,why:'notfound'})})}return u.startsWith(B)?r.continue():r.abort()});
 await pg.goto(B+'/today/open/');let a=await pg.evaluate(audit);ok(!a.over&&!a.small.length&&!a.tiny.length,w+' key page audit '+a.small.concat(a.tiny).join('|'));
 await pg.fill('#key','abc');await pg.click('#go');ok(/four blocks/.test(await pg.textContent('#kerr')),w+' bad format msg');
 await pg.fill('#key','11111111-22222222-33333333-44444444');await pg.click('#go');await pg.waitForTimeout(300);ok(/could not find/.test(await pg.textContent('#kerr')),w+' notfound msg');
 await pg.fill('#key','FFFFFFFF-BBBBBBBB-CCCCCCCC-DDDDDDDD');await pg.click('#go');await pg.waitForTimeout(300);ok(/refunded/.test(await pg.textContent('#kerr')),w+' refunded msg');
 // d30, 2 topics
 await pg.fill('#key','aaaaaaaa-bbbbbbbb-cccccccc-dddddddd');await pg.click('#go');await pg.waitForSelector('#out:not([hidden])');await pg.waitForTimeout(1200);
 a=await pg.evaluate(audit);ok(/next 30 days/i.test(a.text)&&/Your best 3 days for love/.test(a.text),w+' d30 love shown');ok(!/undefined|NaN|null/.test(a.text),w+' d30 no broken');
 ok((await pg.$$('.cal button')).length===30,w+' 30 calendar cells');ok((await pg.$$('[data-tab]')).length===2,w+' 2 tabs');
 ok(!a.over&&!a.small.length&&!a.tiny.length,w+' d30 audit '+a.small.concat(a.tiny).join('|'));
 // best day == engine
 const eng=await pg.evaluate(()=>{const L=window.TIMING.days({y:1993,m:2,d:12,h:12,mi:0,tz:'UTC',lon:0,gender:'M',hourUnknown:true},'money',[2026,12,16],30);return L.slice().sort((a,c)=>c.s-a.s||a.date.localeCompare(c.date))[0]});
 await pg.click('[data-tab=money]');await pg.waitForTimeout(500);const sc=await pg.textContent('.bd .sc');ok(sc==String(eng.s),w+' money best score = engine '+eng.s);
 await pg.click('.cal button >> nth=4');ok(/Best hours/.test(await pg.textContent('#dayd')),w+' tap day detail');
 if(w===390)await pg.screenshot({path:path.join(root,'tests/open-d30-390.png'),fullPage:true});
 const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#ics')]);const p=await dl.path();const ics=fs.readFileSync(p,'utf8');
 ok(/BEGIN:VCALENDAR/.test(ics)&&(ics.match(/BEGIN:VEVENT/g)||[]).length===6,w+' ics 6 events');
 ok(/#k=AAAAAAAA/.test(pg.url()),w+' url hash keeps key');
 // reload → auto opens
 await pg.reload();await pg.waitForSelector('#out:not([hidden])',{timeout:4000}).catch(()=>{});ok(await pg.evaluate(()=>!document.getElementById('out').hidden),w+' reload reopens');
 // week, 4 topics
 await pg.goto(B+'/today/open/#k=EEEEEEEE-BBBBBBBB-CCCCCCCC-DDDDDDDD');await pg.reload();await pg.waitForSelector('#out:not([hidden])');await pg.waitForTimeout(1200);
 a=await pg.evaluate(audit);ok(/Your week/.test(a.text)&&(await pg.$$('.bars [data-i]')).length===7&&(await pg.$$('[data-tab]')).length===4,w+' week 4 topics');ok(!a.over&&!a.small.length&&!a.tiny.length,w+' week audit '+a.small.concat(a.tiny).join('|'));
 if(w===390)await pg.screenshot({path:path.join(root,'tests/open-week-390.png'),fullPage:true});
 // no order → birth form
 await ctx.clearCookies();await pg.evaluate(()=>localStorage.clear());await pg.goto(B+'/today/open/');await pg.fill('#key','GGGGGGGG-BBBBBBBB-CCCCCCCC-DDDDDDDD');await pg.click('#go');await pg.waitForSelector('#bf:not([hidden])');
 await pg.click('#bf .btn');ok(/month, day and year/.test(await pg.textContent('#berr')),w+' birth form validation');
 await pg.selectOption('#bm','7');await pg.selectOption('#bd','4');await pg.selectOption('#by','1990');await pg.click('#bf [data-g=F]');await pg.click('#bf .btn');ok(/pick 1 topic/i.test(await pg.textContent('#berr')),w+' topic required');
 await pg.click('#bpicks [data-t=work]');await pg.click('#bf .btn');await pg.waitForSelector('#out:not([hidden])');ok(/best 2 days for work/i.test(await pg.textContent('#bh')),w+' fallback opens work week');
 ok(!errs.length,w+' pageerror 0 '+errs.join('|'));await ctx.close()}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
