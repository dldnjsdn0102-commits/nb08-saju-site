// 세일즈 실험 5 — 2027 설날 사주 덕담 카드: 390px, pageerror 0, 200명 분포, 덕담 보내기 흐름, 버튼 44px+, 본문 16px+
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.goto(B+'/x/5-seollal/?ref=x5_seollal');
const tg=await p.evaluate(()=>[...Array(10).keys()].map(i=>SL.tenGod(i)));
const res=await p.evaluate(()=>{const out=[];for(let i=0;i<200;i++){const y=1970+(i*7)%40,m=1+(i*5)%12,d=1+(i*11)%28;
 const A=SL.pil(y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'));if(!A){out.push(null);continue}const R=SL.duk(A);out.push([R.ten,A.yb])}return out});
let bad=0;const t={};res.forEach(r=>{if(!r){bad++;return}t[r[0]]=(t[r[0]]||0)+1});
console.log('tenGod',JSON.stringify(tg));console.log('dist',JSON.stringify(t),'bad',bad);
await p.click('#go');await p.click('#go');await p.waitForTimeout(1200); // 견본 날짜 알림 뒤 한 번 더
const chk=await p.evaluate(()=>{const small=[...document.querySelectorAll('p,li,span,a,button,label,small,b')].filter(e=>e.offsetParent&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.className+':'+e.textContent.slice(0,15));
 const btn=[...document.querySelectorAll('.btn')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).length;
 return{small,btn,sw:document.documentElement.scrollWidth,buy:document.getElementById('buy').getAttribute('href'),ttl:document.querySelector('.ttl').textContent}});
console.log(JSON.stringify(chk));
await p.screenshot({path:process.env.SHOT||'/tmp/x5s.png',fullPage:true});
const p2=await b.newPage({viewport:{width:390,height:844}});p2.on('pageerror',e=>errs.push(e.message));
await p2.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p2.goto(B+'/x/5-seollal/?ref=x5_seollal_r&f='+encodeURIComponent('지민<b>')+'&to='+encodeURIComponent('엄마'));
await p2.fill('#b1','1965-09-03');await p2.click('#go');await p2.waitForTimeout(1200);
const c2=await p2.evaluate(()=>({inv:document.getElementById('inv').innerHTML,vis:getComputedStyle(document.getElementById('inv')).display,buy:document.getElementById('buy').getAttribute('href')}));
console.log(JSON.stringify(c2));
await p2.screenshot({path:(process.env.SHOT||'/tmp/x5s.png').replace('.png','-inv.png'),fullPage:true});
const expTG=JSON.stringify([0,1,2,3,4,5,6,7,8,9]);
const ok=bad===0&&Object.keys(t).length===10&&JSON.stringify(tg)===expTG&&errs.length===0&&chk.btn===0&&chk.sw<=390&&chk.small.length===0&&/\/ko\/year\/\?ref=x5_seollal$/.test(chk.buy)&&c2.vis==='block'&&!/지민<b>/.test(c2.inv)&&/지민b/.test(c2.inv)&&/엄마/.test(c2.inv)&&/x5_seollal_r/.test(c2.buy);
console.log('pageerror',errs.length,errs.slice(0,2),ok?'ALL PASS':'FAIL');await b.close();process.exit(ok?0:1)})();
