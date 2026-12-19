// usage: node tests/test_ko_today_late.js <root> — 한국어 무료 오늘의 운세 '밤 출생' 체크: 서울 태양시 기준(유료 리포트 엔진과 같은 일주)인지
// ① 페이지 input() 그대로 꺼내 t-engine 일주 = 서울 23:45 엔진 일주(1930~2014 날짜 전수의 1/3) ② 체크 안 함 = 날짜 그대로(정오)
// ③ 브라우저 390px: 체크하고 제출 → '배우자 자리'가 엔진 일지와 같음, pageerror 0
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(process.argv[2]||'.');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const html=fs.readFileSync(path.join(root,'ko/today/index.html'),'utf8');
const src=(html.match(/function input\(p\)\{[^\n]+/)||[])[0];ok(!!src,'input() found');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'today/t-engine.js'),'utf8'),ctx);vm.runInContext(src,ctx);
const T=ctx.window.TIMING;ok(T&&T.pillars,'t-engine loaded');
let n=0,bad=0,badN=0,badY=0,nextDay=0;
for(let t=Date.UTC(1930,0,1);t<Date.UTC(2015,0,1);t+=3*86400000){const d=new Date(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,dd=d.getUTCDate();n++;
 const L=T.pillars(ctx.input({y,m,d:dd,g:'F',late:true})).day,E=T.pillars({y,m,d:dd,h:23,mi:45,tz:'Asia/Seoul',lon:126.98,gender:'F'}).day;if(L!==E)bad++;
 const N=T.pillars(ctx.input({y,m,d:dd,g:'F',late:false})).day,E2=T.pillars({y,m,d:dd,h:12,mi:0,tz:'Asia/Seoul',lon:126.98,gender:'F'}).day;if(N!==E2)badN++;if(T.pillars(ctx.input({y,m,d:dd,g:'F',late:false})).year!==T.pillars({y,m,d:dd,h:12,mi:0,tz:'Asia/Seoul',lon:126.98,gender:'F',hourUnknown:true}).year)badY++;if(L!==N)nextDay++}
ok(!bad,'late = Seoul 23:45 engine day, '+n+' dates, diff '+bad);ok(!badN,'unchecked = date as is (Seoul noon), diff '+badN);ok(!badY,'unchecked year pillar = Seoul noon (paid time-unknown), diff '+badY);
console.log('  체크 시 다음 날 일주인 날짜 '+nextDay+'/'+n+' (서머타임 해만 같은 날)');ok(nextDay/n>0.9,'late mostly next day');
ok(/11시 30분~12시/.test(html),'label says 11:30~12');
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8'});r.end(d)})}).listen(0,async()=>{
 const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const [y,m,d,late] of [[1990,5,5,true],[1987,7,1,true],[1990,5,5,false]]){
  const c=await br.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul',reducedMotion:'reduce'});const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());await pg.goto(B+'/ko/today/');
  await pg.selectOption('#m',String(m));await pg.selectOption('#d',String(d));await pg.selectOption('#y',String(y));await pg.click('[data-g=M]');if(late)await pg.check('#late');await pg.click('.btn[type=submit]');
  await pg.waitForSelector('#out:not([hidden])',{timeout:8000});const seat=await pg.textContent('#seat');
  const E=T.pillars(late?{y,m,d,h:23,mi:45,tz:'Asia/Seoul',lon:126.98,gender:'M'}:{y,m,d,h:12,mi:0,tz:'Asia/Seoul',lon:126.98,gender:'M'}).day;
  ok(seat.includes(E[1]),y+'-'+m+'-'+d+(late?' late':'')+' seat '+seat.trim()+' = engine '+E);
  const fs16=await pg.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('label.late')).fontSize));ok(fs16>=16,'label 16px+');
  ok(!errs.length,'pageerror 0 '+errs.join('|'));await c.close()}
 await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)});
