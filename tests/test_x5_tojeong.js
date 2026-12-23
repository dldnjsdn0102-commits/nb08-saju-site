// 세일즈 실험 5 — /ko/guide/2027-토정비결/ 설날 덕담 카드 줄: 1/15~2/7(KST)·/x/5-seollal/ HEAD 200일 때만
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
for(const [d,st,want] of [['2026-12-24T12:00:00+09:00',200,false],['2027-01-15T00:30:00+09:00',200,true],['2027-01-20T12:00:00+09:00',404,false],['2027-02-07T23:00:00+09:00',200,true],['2027-02-08T00:30:00+09:00',200,false]]){
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(t=>{const T=new Date(t).getTime(),O=Date.now();Date.now=()=>T+(O-O)},d);
await p.route(/\/x\/5-seollal\/$/,r=>r.fulfill({status:st,body:''}));await p.route(/v\.js|workers\.dev|fonts\./,r=>r.fulfill({status:200,body:''}));
await p.goto(B+'/ko/guide/2027-토정비결/');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const el=document.getElementById('x5sg'),a=el&&el.querySelector('a'),bx=a&&a.getBoundingClientRect();return{vis:!!el&&!el.hidden,h:bx?Math.round(bx.height):0,fs:a?parseFloat(getComputedStyle(a).fontSize):0,href:a?a.href:'',sw:document.documentElement.scrollWidth}});
const ok=r.vis===want&&r.sw<=390&&!e.length&&r.fs>=16&&/ref=x5_seollal_g_tojeong$/.test(r.href)&&(!want||r.h>=44);if(!ok)f++;console.log(ok?'ok  ':'FAIL',d.slice(0,10),st,JSON.stringify(r),e);
if(want&&d.startsWith('2027-01-15')){await p.evaluate(()=>document.getElementById('x5sg').scrollIntoView({block:'center'}));await p.screenshot({path:process.env.SHOT||'/tmp/x5tj.png'})}await c.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
