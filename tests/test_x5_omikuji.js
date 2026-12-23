// 세일즈 실험 5 — 2027 サジュおみくじ: 390px, pageerror 0, 200명 분포, 버튼 44px+, 본문 16px+
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.goto(B+'/x/5-omikuji/?ref=x5_omikuji');
const dist={},gods={},rels={};let bad=0;
const res=await p.evaluate(()=>{const out=[];for(let i=0;i<200;i++){const y=1960+(i*7)%50,m=1+(i*5)%12,d=1+(i*11)%28;
 const v=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');const R=OM.calc(v,i%9===0);out.push(R?[R.gr,R.g,R.r[1]]:null)}return out});
res.forEach(r=>{if(!r){bad++;return}dist[r[0]]=(dist[r[0]]||0)+1;gods[r[1]]=(gods[r[1]]||0)+1;rels[r[2]]=(rels[r[2]]||0)+1});
console.log('grade',JSON.stringify(dist),'god',JSON.stringify(gods),'rel',JSON.stringify(rels),'bad',bad);
for(let i=0;i<3&&!(await p.$('#buy'));i++){await p.click('#go');await p.waitForTimeout(500)} await p.waitForTimeout(1500); // 견본 날짜 알림 뒤 다시 누르기
const chk=await p.evaluate(()=>{const small=[...document.querySelectorAll('p,li,span,a,button,label,small')].filter(e=>e.offsetParent&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.className+':'+e.textContent.slice(0,15));
 const btn=[...document.querySelectorAll('.btn')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).length;
 return{small,btn,sw:document.documentElement.scrollWidth,buy:document.getElementById('buy').getAttribute('href'),fp:(()=>{const a=document.getElementById('fp'),b=document.getElementById('buy');if(!a)return null;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return{h:a.getAttribute('href'),ht:ra.height,below:ra.top>rb.bottom}})(),gr:document.querySelector('.gr').textContent}});
console.log(JSON.stringify(chk));
await p.screenshot({path:process.env.SHOT||'/tmp/x5.png',fullPage:true});
const ok=bad===0&&errs.length===0&&chk.btn===0&&chk.sw<=390&&chk.small.length===0&&/order\.html\?ref=x5_omikuji#year/.test(chk.buy)&&chk.fp&&chk.fp.h==='/ja/order.html?ref=x5_omikuji_fp#spouse'&&chk.fp.ht>=44&&chk.fp.below;
console.log('pageerror',errs.length,errs.slice(0,2),ok?'ALL PASS':'FAIL');await b.close();process.exit(ok?0:1)})();
