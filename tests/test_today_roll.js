// usage: node tests/test_today_roll.js <root> — 탭을 열어 둔 채 자정을 넘기면 '오늘'이 새 날짜로 바뀌는지(영·한·일)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream'});r.end(d)})}).listen(0);
const BIRTH={y:1988,m:7,d:23,g:'F'};
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
for(const [lang,url] of [['en','/today/'],['ko','/ko/today/'],['ja','/ja/today/']]){
 for(const tz of ['Asia/Seoul','America/Los_Angeles']){
 const ctx=await br.newContext({viewport:{width:390,height:844},timezoneId:tz});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
 await pg.clock.install({time:new Date(tz==='Asia/Seoul'?'2027-03-10T14:57:00Z':'2027-03-11T07:57:00Z')});  // 그 시간대 현지 3/10 23:57
 await pg.goto(B+url);
 await pg.selectOption('#m',String(BIRTH.m));await pg.selectOption('#d',String(BIRTH.d));await pg.selectOption('#y',String(BIRTH.y));await pg.click('[data-g='+BIRTH.g+']');await pg.click('.btn[type=submit]');
 await pg.clock.runFor(4000);await pg.waitForSelector('#out:not([hidden])',{timeout:6000});
 const tile=()=>pg.evaluate(()=>[...document.querySelectorAll('.tile')][1].querySelector('.ring b').textContent);
 const eng=D=>pg.evaluate(([D,b])=>window.TIMING.today({y:b.y,m:b.m,d:b.d,h:12,mi:0,tz:'UTC',lon:0,gender:b.g,hourUnknown:true},'money',D).s,[D,BIRTH]);
 const h=()=>pg.textContent('#h2day');
 let h1=await h();ok(/10/.test(h1),lang+' '+tz+' 3/10 shown: '+h1);ok(await tile()==String(await eng([2027,3,10])),lang+' '+tz+' tile = engine 3/10');
 // 자정 넘김 → 탭 다시 보기
 await pg.clock.runFor(6*60*1000);await pg.evaluate(()=>{window.dispatchEvent(new Event('focus'))});await pg.clock.runFor(500);
 let h2=await h();ok(/11/.test(await pg.textContent('#dt'))&&/11/.test(h2)&&!/10/.test(h2),lang+' '+tz+' after midnight shows 3/11: '+h2);ok(await tile()==String(await eng([2027,3,11])),lang+' '+tz+' tile = engine 3/11');
 // '내일 보기' 누른 채 다음 날 → 오늘로 돌아오고 버튼 글씨도 원래대로
 const t0=await pg.textContent('#tmr');await pg.click('#tmr');await pg.clock.runFor(1000);const t1=await pg.textContent('#tmr');ok(/12/.test(await h()),lang+' '+tz+' tomorrow = 3/12');
 await pg.clock.runFor(24*3600*1000);await pg.evaluate(()=>{window.dispatchEvent(new Event('focus'))});await pg.clock.runFor(500);
 ok(/12/.test(await h())&&(await pg.textContent('#tmr'))===t0&&t0!==t1,lang+' '+tz+' tomorrow mode resets to today 3/12, button "'+t0+'"');
 // 같은 날 다시 보기는 화면 그대로(다시 그리지 않음)
 await pg.evaluate(()=>{window.__m=document.getElementById('h2day');window.__m.dataset.x='1'});await pg.evaluate(()=>{window.dispatchEvent(new Event('focus'))});
 ok(await pg.evaluate(()=>document.getElementById('h2day').dataset.x==='1'),lang+' '+tz+' same day: no re-render');
 ok(!errs.length,lang+' '+tz+' pageerror 0 '+errs.join('|'));await ctx.close()}}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
