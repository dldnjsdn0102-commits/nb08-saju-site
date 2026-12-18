// usage: node test_jasp.js <port> <shotdir>
const {chromium}=require('playwright');const port=process.argv[2],dir=process.argv[3];
(async()=>{const b=await chromium.launch();let fail=0;
const cases=[[1996,3,14,'08:20','f','m'],[1990,1,1,'','m','w'],[2000,12,31,'23:30','f','x'],[1985,6,15,'12:00','m','m'],[1979,2,4,'05:10','f','w']];
for(const W of [390,360,1440]){
 for(const [i,c] of cases.entries()){
  const p=await b.newPage({viewport:{width:W,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  await p.goto(`http://127.0.0.1:${port}/ja/spouse/`);
  await p.selectOption('#py',String(c[0])).catch(()=>p.fill('#py',String(c[0])));
  await p.selectOption('#pm',String(c[1]));await p.selectOption('#pd',String(c[2]));
  if(c[3])await p.fill('#pt',c[3]);
  await p.fill('#pc','Seoul, South Korea');
  await p.click(`[data-s="${c[4].toUpperCase()}"]`);await p.click(`[data-g="${c[5]}"]`);
  await p.$eval('#pv',f=>f.requestSubmit());await p.waitForSelector('#pres:not([hidden])',{timeout:8000}).catch(()=>{});
  const r=await p.evaluate(()=>{const o=document.getElementById('pres');const t=o&&!o.hidden?o.innerText:'';
   let small=0;document.querySelectorAll('body *').forEach(e=>{if(e.children.length===0&&e.innerText&&e.innerText.trim()&&e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<14)small++});
   return {t,ow:document.documentElement.scrollWidth,vw:innerWidth,small,hangul:/[\uac00-\ud7a3]/.test(t),bad:/undefined|NaN|null/.test(t),latinWords:(t.match(/[A-Za-z]{4,}/g)||[])}});
  const ok=r.t.length>20&&!r.hangul&&!r.bad&&r.ow<=r.vw&&r.small===0&&errs.length===0;
  if(!ok){fail++;console.log('FAIL',W,i,JSON.stringify(r).slice(0,400),errs)}
  if(i===0){await p.screenshot({path:`${dir}/ja-sp-${W}.png`,fullPage:false});await p.$eval('#pres',e=>e.scrollIntoView());await p.screenshot({path:`${dir}/ja-sp-${W}-res.png`});console.log(W,'sample:',r.t.slice(0,160).replace(/\n/g,' / '),'latin:',r.latinWords.slice(0,5))}
  await p.close();
 }}
console.log(fail?'FAILS '+fail:'ALL PASS');await b.close()})();
