// usage: node test_sh1.js <dir with day-animal.html five-elements.html love-style.html> <shotdir>
const { chromium } = require('playwright');
const path=require('path'),fs=require('fs');
const dir=process.argv[2], shots=process.argv[3]; fs.mkdirSync(shots,{recursive:true});
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
for(const slug of ['day-animal','five-elements','love-style']){for(const w of [390,360]){
 const ctx=await b.newContext({viewport:{width:w,height:844}});const p=await ctx.newPage();const errs=[];const beacons=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();if(u.includes('workers.dev/v?'))beacons.push(u);return r.fulfill({status:204,body:''});});
 await p.addInitScript(()=>{navigator.sendBeacon=(u)=>{fetch(u).catch(()=>{});return true;};});
 await p.goto('file://'+path.resolve(dir,slug+'.html'));
 await p.selectOption('#y','1996').catch(()=>{});await p.selectOption('#m',{index:3}).catch(()=>{});await p.selectOption('#d',{index:14}).catch(()=>{});
 await p.click('button[type=submit]');await p.waitForTimeout(800);
 if(await p.isVisible('#sk'))await p.click('#sk');await p.waitForTimeout(1500);
 const info=await p.evaluate(()=>{const q=s=>document.querySelector(s);const r=['#sh-img','#sh-wa','#sh-x','#sh-line','#cp'].map(s=>{const e=q(s);const b=e.getBoundingClientRect();const fs=parseFloat(getComputedStyle(e).fontSize);return {s,h:b.height,w:b.width,fs,vis:b.width>0};});
  return {r,wa:q('#sh-wa').href,x:q('#sh-x').href,line:q('#sh-line').href,ow:document.documentElement.scrollWidth,iw:innerWidth};});
 for(const e of info.r) ok(e.vis&&e.h>=44&&e.fs>=16, `${slug} ${w} ${e.s} h=${e.h} fs=${e.fs}`);
 ok(info.wa.includes('ref%3Dshare-wa')&&info.wa.includes('wa.me'), `${slug} ${w} wa link ref`);
 ok(info.x.includes('ref%3Dshare-x'), `${slug} ${w} x link ref`);
 ok(info.line.includes('ref%3Dshare-line'), `${slug} ${w} line link ref`);
 ok(info.ow<=info.iw, `${slug} ${w} no overflow ${info.ow}/${info.iw}`);
 await p.evaluate(()=>{const a=document.getElementById('sh-wa');a.removeAttribute('target');a.addEventListener('click',e=>e.preventDefault());a.click();});
 await p.waitForTimeout(300);
 ok(beacons.some(u=>u.includes('share%2F'+slug+'%2Fwa')), `${slug} ${w} beacon wa (${beacons.length})`);
 ok(errs.length===0, `${slug} ${w} pageerror ${errs.join('|')}`);
 if(w===390){await p.locator('#shb').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(shots,slug+'-390.png')});}
 await ctx.close();}}
await b.close();console.log(fail?`FAILED ${fail}`:'ALL PASS');process.exit(fail?1:0);})();
