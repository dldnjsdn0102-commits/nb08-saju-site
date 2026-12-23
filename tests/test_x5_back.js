// 세일즈 실험 5 — 결제·상품 링크를 눌렀다 뒤로 오면 결과가 다시 보이는지(x5back), 다시 띄울 때 미리보기 비콘 0
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let f=0;
const P=[['/x/5-omikuji/?ref=t',{bd:'1994-05-02'},'#fp'],['/x/5-omikuji/en/?ref=t',{bd:'1994-05-02'},'#buy'],['/x/5-valentine/?ref=t',{b1:'1994-05-02',b2:'1993-11-20'},'#buy'],['/x/5-valentine/ja/?ref=t',{b1:'1994-05-02',b2:'1993-11-20'},'#buy2'],['/x/5-chemi/?ref=t',{b1:'1994-05-02',b2:'1993-11-20'},'#buy']];
for(const [u,vals,link] of P){const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.setDefaultTimeout(5000);const e=[];p.on('pageerror',x=>e.push(x.message));const bc=[];
await p.route(/v\.js|workers\.dev/,r=>{bc.push(r.request().url());r.fulfill({status:200,body:''})});
await p.route(/sajudelo\.com\/x\/5-ja\.js/,r=>r.continue());
await p.goto((process.env.BASE||'http://localhost:8765')+u);for(const k in vals)await p.fill('#'+k,vals[k]);
for(let i=0;i<3&&!(await p.$('#buy'));i++){await p.click('#go');await p.waitForTimeout(500)}await p.waitForTimeout(1200);
const sc1=await p.evaluate(()=>document.getElementById('out').innerText.slice(0,60));
const nb=bc.length;
await p.click(link);await p.waitForURL(/order\.html|\/ko\//);await p.waitForTimeout(500);
await p.goBack();await p.waitForTimeout(2500);
const r=await p.evaluate(()=>({vis:!document.getElementById('out').hidden,t:document.getElementById('out').innerText.slice(0,60)}));
const prevAfter=bc.slice(nb).filter(x=>/preview/.test(x)).length;
const ok=r.vis&&r.t===sc1&&!e.length&&prevAfter===0;if(!ok)f++;console.log(u,link,ok?'ok':'FAIL',JSON.stringify(r).slice(0,90),'preview-beacons-after',prevAfter,e);await c.close()}
await b.close();console.log(f?'FAIL':'ALL PASS')})();
