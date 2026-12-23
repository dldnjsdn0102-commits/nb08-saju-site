// 세일즈 실험 5 — EN born-jan-feb 가이드 시즌 줄: ~1/7 omikuji, 1/8 valentine, 1/15~2/7 Lunar New Year 카드(/x/5-seollal/en/ HEAD 200일 때), 2/16 숨김
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let f=0;
for(const [d,st,want] of [['2026-12-30T12:00:00+09:00',200,/5-omikuji\/en\/\?ref=x5_omikuji_en_g_born-jan-feb$/],['2027-01-10T12:00:00+09:00',200,/5-valentine\/\?ref=x5_val_g_born-jan-feb$/],['2027-01-15T00:30:00+09:00',200,/5-seollal\/en\/\?ref=x5_seollal_en_g_born-jan-feb$/],['2027-01-20T12:00:00+09:00',404,/5-valentine\/\?ref=x5_val_g_born-jan-feb$/],['2027-02-08T12:00:00+09:00',200,/5-valentine\//],['2027-02-16T12:00:00+09:00',200,null]]){
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
await p.addInitScript(t=>{const T=new Date(t).getTime();const D=Date;const off=T-D.now();class F extends D{constructor(...x){x.length?super(...x):super(D.now()+off)}static now(){return D.now()+off}};window.Date=F},d);
await p.route(/\/x\/5-seollal\/en\/$/,r=>r.fulfill({status:st,body:''}));await p.route(/v\.js|workers\.dev|fonts\./,r=>r.fulfill({status:200,body:''}));
await p.goto((process.env.BASE||'http://localhost:8765')+'/guide/korean-zodiac-born-in-january-february/');await p.waitForTimeout(700);
const r=await p.evaluate(()=>{const a=document.querySelector('p.x5c a');if(!a)return{gone:1};const R=a.getBoundingClientRect();return{href:a.href,t:a.textContent,h:R.height,fs:parseFloat(getComputedStyle(a).fontSize),sw:document.documentElement.scrollWidth}});
const ok=!e.length&&(want?want.test(r.href)&&r.h>=44&&r.fs>=16&&r.sw<=390:r.gone);if(!ok)f++;console.log(ok?'ok':'FAIL',d.slice(0,10),st,JSON.stringify(r),e);await c.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS')})();
