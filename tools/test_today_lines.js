// 12/22 고도화(무료 오늘의 운세 ⑦) 시험: /today/·/ko/today/·/ja/today/ 타일 첫 문장이 아래 '이유'와 부딪히지 않는지.
// 밝음·무난 띠 + 경고(충·원진·형·자형·공망) → 경고 있는 날 문장(LW), 쉬어 가기 + 좋은 이유 → LP, '감점' 같은 기계적 문장 0, pageerror 0, 390px 가로 스크롤 0.
// 사용: node tools/test_today_lines.js [사람 수=30]   (playwright 필요)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.dirname(__dirname),N=+process.argv[2]||30;
const srv=http.createServer((q,s)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8');s.end(d)})}).listen(0);
const P=srv.address().port;
const L={'/today/':{lw:/with one (catch|thing to mind) below/,lp:/one bright spot below/,warn:/clashes|wonjin|punishment|gongmang/,pos:/element|six-harmony|peach-blossom|noble-helper|creative energy|Support energy/,lo:'Breather',neu:/neither feeds nor blocks it/,bad:/take points off|undefined|NaN/},
 '/ko/today/':{lw:/아래 조심할 점이 하나/,lp:/아래 좋은 점이 하나/,warn:/충이라|원진|형\(刑\)|자형|공망/,pos:/오행이에요|오행과 같아요|육합|도화|천을귀인|밀어 줘요/,lo:'쉬어 가기',neu:/세게도 약하게도 하지 않는 조용한/,bad:/감점|undefined|NaN/},
 '/ja/today/':{lw:/下に気をつけたい点がひとつ/,lp:/下にいい点がひとつ/,warn:/冲する|怨嗔|刑|空亡/,pos:/五行です|五行と同じ|六合|桃花|天乙貴人|後押し/,lo:'ひと息',neu:/強めも弱めもしない、静か/,bad:/減点|undefined|NaN/}};
let seed=11;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return (seed>>>16)%n};
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:390,height:844}});const fail=[],cnt={};const inc=k=>cnt[k]=(cnt[k]||0)+1;
for(const pth of Object.keys(L)){const c=L[pth];for(let i=0;i<N;i++){const p={y:1965+rnd(45),m:1+rnd(12),d:1+rnd(28),g:rnd(2)?'F':'M',late:rnd(6)===0};
 const page=await ctx.newPage();page.on('pageerror',e=>fail.push(pth+' pageerror '+e.message));
 await page.clock.install({time:new Date(Date.UTC(2027,rnd(12),1+rnd(28),3))});
 await page.addInitScript(v=>{try{localStorage.setItem('rt_today',v)}catch(e){}},JSON.stringify(p));
 await page.goto('http://localhost:'+P+pth);await page.waitForTimeout(250);
 const T=await page.$$eval('.tile',a=>a.map(el=>({tag:el.querySelector('.tag').textContent,line:el.querySelector('p').textContent,why:el.querySelector('.rs').textContent})));
 if(T.length!==4)fail.push(pth+' tiles '+T.length);
 for(const t of T){const w=c.warn.test(t.why),lo=t.tag===c.lo,pos=c.pos.test(t.why)&&!c.neu.test(t.why);
  if(c.bad.test(t.line+t.why))fail.push(pth+' 기계적/깨진 문장: '+t.why);
  if(w&&!lo&&!c.lw.test(t.line))fail.push(pth+' 경고인데 LW 아님: '+t.line+' | '+t.why);
  if(!w&&c.lw.test(t.line))fail.push(pth+' 경고 없는데 LW: '+t.line);
  if(lo&&pos&&!c.lp.test(t.line))fail.push(pth+' 쉬어 가기+좋은 이유인데 LP 아님: '+t.line+' | '+t.why);
  if(c.lw.test(t.line))inc(pth+' LW');if(c.lp.test(t.line))inc(pth+' LP');inc(pth+' tiles');}
 if(await page.evaluate(()=>document.documentElement.scrollWidth)>390)fail.push(pth+' 가로 스크롤');await page.close();}}
await br.close();srv.close();console.log(JSON.stringify(cnt));
if(fail.length){console.log('FAIL',fail.length);fail.slice(0,10).forEach(x=>console.log(' ',x));process.exit(1)}console.log('ALL PASS')})();
