// usage: node tests/test_en_late.js <root> — 영어 '밤 11시~자정 출생' 체크 안내(12/23 고도화)
// 유료 엔진(nb08-pipeline engine.js: 출생지 경도 태양시, 23시 자시=다음 날)과 같은 일주가 되도록 안내문이 말하는 규칙:
//   체크 = 23:00~23:59 표준시(서머타임 아님), 한국 출생은 23:30 이후만. 체크 안 함 = 서머타임 23시대·한국 23:00~23:29
// ① 6개 도시 × 1960~2005 × 23:00~23:59(15분 간격) — 안내대로 고른 체크 값의 카드 일주 = 엔진 일주 (예전 '모두 체크' 기준 불일치 수와 비교)
// ② 6개 페이지 라벨 문구 ③ 390px: 라벨 16px 이상, 가로 넘침 0, pageerror 0
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');const PIPE=process.env.PIPE||path.join(root,'../nb08-pipeline');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const E=require(path.join(PIPE,'engine.js'));
const html=fs.readFileSync(path.join(root,'free/day-animal/index.html'),'utf8');const D={exports:{}};new Function('module','require',html.match(/<script>([\s\S]*?)<\/script>/)[1])(D,()=>null);
const S='甲乙丙丁戊己庚辛壬癸',B='子丑寅卯辰巳午未申酉戌亥';
const cities=[['Seoul','Asia/Seoul',126.98,1],['New York','America/New_York',-74.0],['Los Angeles','America/Los_Angeles',-118.24],['London','Europe/London',-0.13],['Sydney','Australia/Sydney',151.21],['Chicago','America/Chicago',-87.63]];
const isDst=(y,m,d,tz)=>{const u=E.localToUtc(y,m,d,23,0,tz);const jan=E.tzOffsetMin(Date.UTC(y,0,1),tz),jul=E.tzOffsetMin(Date.UTC(y,6,1),tz);return E.tzOffsetMin(u,tz)>Math.min(jan,jul)};
let tot=0,bad=0,oldBad=0;
for(const [nm,tz,lon,kr] of cities){let cb=0;for(let y=1960;y<=2005;y+=3)for(const m of [1,3,4,7,10,11,12])for(const d of [5,20])for(const mi of [10,20,40,50]){
 const tick=!isDst(y,m,d,tz)&&(!kr||mi>=30);const p=D.exports.dayPillar(y,m,d,tick);const r=E.compute({y,m,d,h:23,mi,tz,lon,gender:'M'});tot++;
 if(S[p.s]+B[p.b]!==r.pillars.day){bad++;cb++;if(process.env.DBG&&cb<4)console.log("   ",nm,y,m,d,"23:"+mi,"tick",tick,"card",S[p.s]+B[p.b],"eng",r.pillars.day,r.debug.solarTime)}const po=D.exports.dayPillar(y,m,d,true);if(S[po.s]+B[po.b]!==r.pillars.day)oldBad++;}
 console.log('  '+nm+' mismatch '+cb)}
// 한국 1987·88 서머타임, 1960 이전 등 드문 해는 위 표본에서 isDst로 처리됨. 경도 30분 이내 오차(서울 23:30~23:31)만 남을 수 있음
// 남는 차이(알려진 드문 경우): 한국 1954~61 UTC+8:30 시절(23:00~23:29도 다음 날), 영국 1968~71 연중 서머타임(British Standard Time)
ok(bad/tot<0.02,'card day = engine day when following the label, '+tot+' cases, mismatch '+bad+' (old "always tick" rule: '+oldBad+')');ok(oldBad>bad*10,'new rule much closer than old');
const pages=['free/day-animal/','free/love-style/','free/five-elements/','free/2027/','today/','today/open/'];
const LBL='Leave it unticked if clocks were on daylight saving time, or if you were born in Korea before 11:30 pm.';
ok(fs.readFileSync(path.join(root,'friends/index.html'),'utf8').includes('leave unticked if clocks were on daylight saving time, or if born in Korea before 11:30 pm'),'friends label');
for(const p of pages)ok(fs.readFileSync(path.join(root,p,'index.html'),'utf8').includes(LBL),p+' label');
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':f.endsWith('.svg')?'image/svg+xml':'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const U='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const p of pages){const ctx=await br.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
  await pg.route('**/*',q=>q.request().url().startsWith(U)?q.continue():q.abort());await pg.goto(U+'/'+p);await pg.waitForTimeout(200);
  const a=await pg.evaluate(()=>{const l=document.querySelector('label.late');if(!l)return null;const cs=getComputedStyle(l);return{fs:parseFloat(cs.fontSize),over:document.documentElement.scrollWidth>innerWidth+1,vis:l.offsetParent!==null||cs.display!=='none'}});
  ok(a&&a.fs>=16&&!a.over,p+' 390px label '+(a&&a.fs)+'px, overflow '+(a&&a.over));ok(!errs.length,p+' pageerror 0 '+errs.join('|'));
  if(p==='free/day-animal/')await pg.screenshot({path:path.join(require('os').tmpdir(),'late-label-390.png'),fullPage:false});await ctx.close()}
 await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)});
// (12/23 추가) 일본어: 라벨이 말하는 도시별 변わり目 시각 = 엔진(경도 태양시)에서 일주가 바뀌는 첫 분 + 6개 페이지 문구
{const JA='23時ごろ〜0時の間に生まれた（四柱推命では翌日として数えます。変わり目は出生地で前後し、東京は22時42分・大阪は22時58分・福岡は23時19分ごろから）';
 for(const [n,lon,hm] of [['東京',139.69,'22:42'],['大阪',135.50,'22:58'],['福岡',130.40,'23:19']]){let bad=0;for(const [y,m,d] of [[1960,3,10],[1985,8,1],[2003,12,20]]){const r0=E.compute({y,m,d,h:12,mi:0,tz:'Asia/Tokyo',lon,gender:'M'}).pillars.day;let first=null;for(let k=0;k<=100&&!first;k++){const h=22+Math.floor(k/60),mi=k%60;if(E.compute({y,m,d,h,mi,tz:'Asia/Tokyo',lon,gender:'M'}).pillars.day!==r0)first=h+':'+String(mi).padStart(2,'0')}if(first!==hm)bad++}ok(!bad,'ja '+n+' turn '+hm+' = engine');}
 for(const p of ['ja/free/day-animal/','ja/free/2027/','ja/today/','ja/today/open/','ja/friends/','friends/'])ok(fs.readFileSync(path.join(root,p,'index.html'),'utf8').includes(JA),p+' ja label');}
