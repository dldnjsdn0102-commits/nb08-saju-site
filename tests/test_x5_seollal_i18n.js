// 세일즈 실험 5 seollal 영어·일본어판: 390px, pageerror 0, 200명(십신 10종 전부), 받는 쪽 흐름(이름만·태그 제거), 결제 링크·가격, 버튼 44px+, 글씨 16px+, 카드 이미지
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let all=true;
for(const L of [{d:'en',buy:/^\/order\.html\?ref=x5_seollal_en(_r)?#year$/,price:/\$14/,line:false},{d:'ja',buy:/^\/ja\/order\.html\?ref=x5_seollal_ja(_r)?#year$/,price:/¥1,(980|480)/,line:true}]){
 const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 await p.goto(B+'/x/5-seollal/'+L.d+'/');
 const tg=await p.evaluate(()=>[...Array(10).keys()].map(i=>SL.tenGod(i)));
 const dist=await p.evaluate(()=>{const t={};let bad=0;for(let i=0;i<200;i++){const y=1950+(i*7)%60,m=1+(i*5)%12,d=1+(i*11)%28;const A=SL.pil(y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'));if(!A){bad++;continue}const R=SL.duk(A);if(!R.t||!R.msg||/undefined/.test(R.tti))bad++;t[R.ten]=(t[R.ten]||0)+1}return{t,bad}});
 await p.click('#go');await p.click('#go');await p.waitForTimeout(1000);
 const chk=await p.evaluate(()=>({small:[...document.querySelectorAll('p,li,span,a,button,label,small,b,summary')].filter(e=>e.offsetParent&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>e.textContent.slice(0,15)),
  btn:[...document.querySelectorAll('.btn,input,summary')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).length,sw:document.documentElement.scrollWidth,buy:document.getElementById('buy').getAttribute('href'),bt:document.getElementById('buy').textContent,line:!!document.getElementById('line'),img:mkCard({to:'A',from:'B',kw:'K',t:'T'}).width}));
 const p2=await ctx.newPage();p2.on('pageerror',e=>errs.push(e.message));await p2.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 await p2.goto(B+'/x/5-seollal/'+L.d+'/?ref=x5_seollal_'+L.d+'_r&f='+encodeURIComponent('Mina<b>')+'&to='+encodeURIComponent('Mom'));
 await p2.fill('#b1','1965-09-03');await p2.click('#go');await p2.waitForTimeout(800);
 const c2=await p2.evaluate(()=>({inv:document.getElementById('inv').innerHTML,vis:getComputedStyle(document.getElementById('inv')).display,buy:document.getElementById('buy').getAttribute('href')}));
 const ok=dist.bad===0&&Object.keys(dist.t).length===10&&JSON.stringify(tg)===JSON.stringify([0,1,2,3,4,5,6,7,8,9])&&errs.length===0&&chk.btn===0&&chk.sw<=390&&chk.small.length===0&&L.buy.test(chk.buy)&&L.price.test(chk.bt)&&chk.line===L.line&&chk.img===1080&&c2.vis==='block'&&!/Mina<b>/.test(c2.inv)&&/Minab/.test(c2.inv)&&/Mom/.test(c2.inv)&&/x5_seollal_\w\w_r/.test(c2.buy);
 console.log(L.d,JSON.stringify({dist,chk:{...chk,small:chk.small.slice(0,3)},c2:{vis:c2.vis,buy:c2.buy}}),errs.slice(0,2),ok?'PASS':'FAIL');all=all&&ok;await ctx.close()}
console.log(all?'ALL PASS':'FAIL');await b.close();process.exit(all?0:1)})();
