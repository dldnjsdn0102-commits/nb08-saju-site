// 세일즈 실험 5 — EN Valentine chemistry: 390px, pageerror 0, 200쌍 분포, 초대 링크 흐름, 버튼 44px+, 본문 16px+
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.goto(B+'/x/5-valentine/?ref=x5_val');
const res=await p.evaluate(()=>{const out=[];for(let i=0;i<200;i++){const f=k=>{const y=1975+(i*k)%35,m=1+(i*5+k)%12,d=1+(i*11+k)%28;return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
 const A=CH.pil(f(7)),Bp=CH.pil(f(13));if(!A||!Bp){out.push(null);continue}const R=CH.chemi(A,Bp);out.push([R.sc,R.t,R.r1[1],R.r2[1]])}return out});
let bad=0;const t={},s1={},s2={},sc=[];res.forEach(r=>{if(!r){bad++;return}sc.push(r[0]);t[r[1]]=(t[r[1]]||0)+1;s1[r[2]]=(s1[r[2]]||0)+1;s2[r[3]]=(s2[r[3]]||0)+1});
console.log('min',Math.min(...sc),'max',Math.max(...sc),'avg',(sc.reduce((a,b)=>a+b,0)/sc.length).toFixed(1));
console.log('title',JSON.stringify(t));console.log('stem',JSON.stringify(s1));console.log('br',JSON.stringify(s2),'bad',bad);
for(let i=0;i<3&&!(await p.$('#buy'));i++){await p.click('#go');await p.waitForTimeout(500)} await p.waitForTimeout(1200); // 견본 날짜 알림 뒤 다시 누르기
const chk=await p.evaluate(()=>{const small=[...document.querySelectorAll('p,li,span,a,button,label,small,b')].filter(e=>e.offsetParent&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.className+':'+e.textContent.slice(0,15));
 const btn=[...document.querySelectorAll('.btn')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).length;
 return{small,btn,sw:document.documentElement.scrollWidth,buy:document.getElementById('buy').getAttribute('href'),sc:document.querySelector('.ring b').textContent}});
console.log(JSON.stringify(chk));
await p.screenshot({path:process.env.SHOT||'/tmp/x5v.png',fullPage:true});
// 초대 링크: 보낸 사람 일주만
const inv=await p.evaluate(()=>{const A=CH.pil('1996-03-14');return '/x/5-valentine/?ref=x5_val_r&p='+(A.s*12+A.b)+'&y='+A.yb+'&n='+encodeURIComponent('Mia<b>')});
const p2=await b.newPage({viewport:{width:390,height:844}});p2.on('pageerror',e=>errs.push(e.message));
await p2.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p2.goto(B+inv);await p2.fill('#b1','1995-08-21');for(let i=0;i<3&&!(await p2.$('#buy'));i++){await p2.click('#go');await p2.waitForTimeout(500)} await p2.waitForTimeout(800);
const c2=await p2.evaluate(()=>({inv:document.getElementById('inv').innerHTML,vis:getComputedStyle(document.getElementById('inv')).display,buy:document.getElementById('buy').getAttribute('href'),nm:document.querySelector('.nm').textContent,sc:document.querySelector('.ring b').textContent}));
console.log(JSON.stringify(c2));
await p2.screenshot({path:(process.env.SHOT||'/tmp/x5v.png').replace('.png','-inv.png'),fullPage:true});
const same=chk.sc===c2.sc; // 1996-03-14 × 1995-08-21 양쪽에서 같은 점수인지(대칭)
const ok=bad===0&&errs.length===0&&chk.btn===0&&chk.sw<=390&&chk.small.length===0&&/\/order\.html\?ref=x5_val#compat$/.test(chk.buy)&&c2.vis==='block'&&!/Mia<b>/.test(c2.inv)&&/Miab/.test(c2.inv)&&/x5_val_r/.test(c2.buy)&&same;
console.log('symmetric',same,'pageerror',errs.length,errs.slice(0,2),ok?'ALL PASS':'FAIL');await b.close();process.exit(ok?0:1)})();
