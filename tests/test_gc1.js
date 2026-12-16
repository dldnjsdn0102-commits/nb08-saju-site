// usage: node test_gc1.js <site root> — 가이드 21쪽 390·360: gc1 링크 1개·높이 44px+·글씨 16px+·넘침 0·pageerror 0
const { chromium } = require('playwright');const path=require('path'),fs=require('fs');
(async()=>{const root=process.argv[2];const pages=fs.readdirSync(path.join(root,'guide')).filter(d=>fs.existsSync(path.join(root,'guide',d,'index.html')));
const b=await chromium.launch();let fail=0;
for(const w of [390,360])for(const d of pages){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.fulfill({status:204,body:''}));
 await p.goto('file://'+path.resolve(root,'guide',d,'index.html'));
 const r=await p.evaluate(()=>{const a=[...document.querySelectorAll('a')].filter(x=>x.href.includes('ref=guide-'));const e=a[0];if(!e)return {n:0};const bb=e.getBoundingClientRect();return {n:a.length,h:bb.height,fs:parseFloat(getComputedStyle(e).fontSize),ow:document.documentElement.scrollWidth,iw:innerWidth}});
 if(r.n!==1||r.h<44||r.fs<16||r.ow>r.iw||errs.length){fail++;console.log('FAIL',w,d,JSON.stringify(r),errs[0]||'')}
 await p.close();}
console.log(`가이드 ${pages.length}쪽×2폭 실패 ${fail}`);await b.close();process.exit(fail?1:0)})();
