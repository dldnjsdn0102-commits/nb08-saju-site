// jf2 check: node tests/check_jf2.js <path e.g. /ja/order.html> <patched.html|-> [shot.png] — prints fontKB/cssKB, overflow, <13px, pageerror
// usage: node s139c.js <url-path> <patched-file|-> <shot.png>
const {chromium,devices}=require('playwright');const fs=require('fs');
const [p,file,shot]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});const pg=await c.newPage();
if(file!='-'){const body=fs.readFileSync(file,'utf8');await pg.route('https://sajudelo.com'+p,r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body}));}
let font=0,css=0,n=0,errs=[];pg.on('pageerror',e=>errs.push(e.message));
pg.on('response',async r=>{try{const t=r.request().resourceType();const s=(await r.request().sizes()).responseBodySize;if(t=='font'){font+=s;n++}if(t=='stylesheet')css+=s}catch(e){}});
await pg.goto('https://sajudelo.com'+p,{waitUntil:'networkidle'});await pg.waitForTimeout(500);
const info=await pg.evaluate(()=>{const fam=new Set();document.querySelectorAll('body *').forEach(e=>{if(e.offsetParent!==null&&e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())){const cs=getComputedStyle(e);fam.add(cs.fontFamily.split(',')[0]+' '+cs.fontWeight)}});
return {fam:[...fam].slice(0,20),over:document.documentElement.scrollWidth>innerWidth,small:[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&e.textContent.trim()&&e.children.length==0&&parseFloat(getComputedStyle(e).fontSize)<13).length}});
console.log(JSON.stringify({p,fontKB:Math.round(font/1024),fonts:n,cssKB:Math.round(css/1024),...info,errs}));
if(shot)await pg.screenshot({path:shot});await b.close()})();
