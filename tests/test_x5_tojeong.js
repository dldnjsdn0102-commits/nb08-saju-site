// 세일즈 실험 5 — KO 2027 가이드 3쪽(토정비결·정미년-뜻·재물운-달) 설날 덕담 카드 줄: 1/15~2/7(KST)·/x/5-seollal/ HEAD 200일 때만
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
for(const [path,id,ref] of [['/ko/guide/2027-토정비결/','x5sg','g_tojeong'],['/ko/guide/2027-정미년-뜻/','x5sg_jeongmi','g_jeongmi'],['/ko/guide/2027-재물운-달/','x5sg_money_month','g_money-month']])for(const [d,st,want] of [['2026-12-24T12:00:00+09:00',200,false],['2027-01-15T00:30:00+09:00',200,true],['2027-01-20T12:00:00+09:00',404,false],['2027-02-07T23:00:00+09:00',200,true],['2027-02-08T00:30:00+09:00',200,false]]){
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(t=>{const T=new Date(t).getTime(),O=Date.now();Date.now=()=>T+(O-O)},d);
await p.route(/\/x\/5-seollal\/$/,r=>r.fulfill({status:st,body:''}));await p.route(/v\.js|workers\.dev|fonts\./,r=>r.fulfill({status:200,body:''}));
await p.goto(B+encodeURI(path));await p.waitForTimeout(800);
const r=await p.evaluate(id=>{const el=document.getElementById(id),a=el&&el.querySelector('a'),bx=a&&a.getBoundingClientRect();return{vis:!!el&&!el.hidden,h:bx?Math.round(bx.height):0,fs:a?parseFloat(getComputedStyle(a).fontSize):0,href:a?a.href:'',sw:document.documentElement.scrollWidth}},id);
const ok=r.vis===want&&r.sw<=390&&!e.length&&r.fs>=16&&r.href.endsWith('ref=x5_seollal_'+ref)&&(!want||r.h>=44);if(!ok)f++;console.log(ok?'ok  ':'FAIL',path,d.slice(0,10),st,JSON.stringify(r),e);
if(want&&d.startsWith('2027-01-15')){await p.evaluate(id=>document.getElementById(id).scrollIntoView({block:'center'}),id);await p.screenshot({path:(process.env.SHOT||'/tmp/x5tj')+'_'+ref+'.png'})}await c.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
