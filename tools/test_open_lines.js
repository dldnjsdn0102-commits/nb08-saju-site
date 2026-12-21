// 12/22 고도화(유료 이번 주·30일 화면 /today/open/·/ja/today/open/) 시험: 카드 첫 문장이 아래 '이유'·점수와 부딪히지 않는지.
// 베스트 날 + 경고(충·원진·형·자형·공망) → '주의점 하나' 문장, 베스트인데 쉬어 가기 점수(<44) → '조용한 기간 중 최고' 문장,
// 쉬어 가는 날 카드인데 점수가 무난 이상(44+) → '가장 낮지만 무난' 문장 + 이유 표시, 충 이유는 주제별 뜻, pageerror 0, 390px 가로 스크롤 0.
// 사용: node tools/test_open_lines.js [사람 수=20]   (playwright 필요, 서버 /lic 응답은 가짜로 대신함)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.dirname(__dirname),N=+process.argv[2]||20;
const srv=http.createServer((q,s)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');s.end(d)})}).listen(0);
const P=srv.address().port;
const L={'/today/open/':{lang:'',dow:/with one catch noted below/,doq:/best of a quiet stretch/,lowok:/lowest score in this stretch, but still a steady/,warn:/clashes|wonjin|punishment|gongmang/,clashOk:/clashes with your [^;]+; /,bad:/undefined|NaN|also carries/},
 '/ja/today/open/':{lang:'|ja',dow:/下に注意点がひとつ/,doq:/静かな期間の中でいちばんいい日/,lowok:/いちばん低いスコアですが、ふだん通り/,warn:/冲し|怨嗔|刑|空亡/,clashOk:/冲し、/,bad:/undefined|NaN|その月の気も/}};
let seed=5;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return (seed>>>16)%n};
const band=s=>s>=62?2:s>=44?1:0;
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:390,height:844}});const fail=[],cnt={};const inc=k=>cnt[k]=(cnt[k]||0)+1;
for(const pth of Object.keys(L)){const c=L[pth];for(let i=0;i<N;i++){for(const kind of ['week','month']){
 const y=1965+rnd(45),m=1+rnd(12),d=1+rnd(28),g=rnd(2)?'F':'M',late=rnd(6)===0?1:0;const p2=n=>String(n).padStart(2,'0');
 const date='2027-'+p2(1+rnd(12))+'-'+p2(1+rnd(28))+'T03:00:00Z';
 const order=y+'-'+p2(m)+'-'+p2(d)+'|'+g+'|'+late+'|love,money,work,helper'+c.lang;
 const page=await ctx.newPage();page.on('pageerror',e=>fail.push(pth+' pageerror '+e.message));
 await page.route('**/lic',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,kind,n:4,date,order})}));
 await page.route('**/v.js',r=>r.fulfill({contentType:'text/javascript',body:''}));
 await page.goto('http://localhost:'+P+pth+'#k=AAAAAAAA-BBBBBBBB-CCCCCCCC-DDDDDDD'+i%10);await page.waitForSelector('#out:not([hidden])',{timeout:8000}).catch(()=>fail.push(pth+' 열리지 않음'));
 const tabs=await page.$$('[data-tab]');for(let ti=0;ti<Math.max(1,tabs.length);ti++){if(tabs.length)await tabs[ti].click();await page.waitForTimeout(40);
  const B=await page.$$eval('#best .bd',a=>a.map(el=>({s:+el.querySelector('.sc').textContent,line:el.querySelectorAll('p')[0].textContent,why:el.querySelector('.why').textContent})));
  const W=await page.$$eval('#low > div',a=>a.map(el=>({s:+el.querySelector('b').textContent.split('·').pop(),txt:el.textContent,why:(el.querySelector('.why')||{}).textContent||''})));
  if(B.length!==(kind==='week'?2:3))fail.push(pth+' best 수 '+B.length);if(W.length!==2)fail.push(pth+' low 수 '+W.length);
  for(const x of B){const w=c.warn.test(x.why),b=band(x.s),r=x.why.replace(/^(Why: |理由：)/,'');
   if(c.bad.test(x.line)||c.bad.test(r)||/undefined|NaN/.test(x.why))fail.push(pth+' 깨진/어색한 문장: '+x.line+' | '+x.why);
   if(b===0&&!c.doq.test(x.line))fail.push(pth+' 쉬어 가기 점수인데 DOQ 아님: '+x.s+' '+x.line);
   if(b>0&&w&&!c.dow.test(x.line))fail.push(pth+' 경고인데 DOW 아님: '+x.line+' | '+x.why);
   if(b>0&&!w&&(c.dow.test(x.line)||c.doq.test(x.line)))fail.push(pth+' 경고 없는데 DOW/DOQ: '+x.line);
   if(/clash|冲/.test(x.why)&&!c.clashOk.test(x.why))fail.push(pth+' 충 이유에 뜻 없음: '+x.why);
   inc(pth+' best');if(c.dow.test(x.line))inc(pth+' DOW');if(c.doq.test(x.line))inc(pth+' DOQ')}
  for(const x of W){const b=band(x.s);if(!x.why)fail.push(pth+' low 이유 없음');if(/undefined|NaN/.test(x.txt))fail.push(pth+' low 깨짐 '+x.txt);
   if(b>0&&!c.lowok.test(x.txt))fail.push(pth+' 무난 점수인데 쉬어 가기 조언: '+x.txt);if(b===0&&c.lowok.test(x.txt))fail.push(pth+' 쉬어 가기 점수인데 LOWOK: '+x.txt);
   inc(pth+' low');if(c.lowok.test(x.txt))inc(pth+' LOWOK')}}
 if(await page.evaluate(()=>document.documentElement.scrollWidth)>390)fail.push(pth+' 가로 스크롤');await page.close()}}}
await br.close();srv.close();console.log(JSON.stringify(cnt));
if(fail.length){console.log('FAIL',fail.length);fail.slice(0,12).forEach(x=>console.log(' ',x));process.exit(1)}console.log('ALL PASS')})();
