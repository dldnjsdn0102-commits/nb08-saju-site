// 회귀: 옛 주문서에서 결과가 있던 입력은 패치본에서도 같은 첫 결과(별칭 키 제외)
const { chromium } = require('playwright');const fs=require('fs');const SITE=process.argv[2];
const cj=fs.readFileSync(SITE+'/../cities.js','utf8');const names=[...cj.matchAll(/\["([^"]+)","([^"]+)"/g)].map(m=>m[1]);
const qs=[];for(let i=0;i<names.length;i+=17){const n=names[i];qs.push(n,n.slice(0,3),n.slice(0,5).toLowerCase())}
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY},args:['--ignore-certificate-errors']});
const get=async(patched)=>{const ctx=await b.newContext({ignoreHTTPSErrors:true});await ctx.route(/\/v\.js|\/v\//,r=>r.abort());
 if(patched)await ctx.route('https://sajudelo.com/order.html',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(SITE+'/order.html','utf8')}));
 const p=await ctx.newPage();await p.goto('https://sajudelo.com/order.html',{waitUntil:'networkidle'});
 const out=await p.evaluate(qs=>qs.map(q=>{const i=document.getElementById('city');i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));const L=document.getElementById('clist');return L.hidden?'':[...L.children].map(li=>li.textContent).join('|')}),qs);await ctx.close();return out};
const a=await get(false),c=await get(true);let same=0,diff=[],gained=0;
qs.forEach((q,i)=>{if(a[i]===c[i])same++;else if(!a[i]&&c[i])gained++;else diff.push(q+' : '+a[i].slice(0,60)+' => '+c[i].slice(0,60))});
console.log('queries',qs.length,'same',same,'gained(옛 0건→새 결과)',gained,'changed',diff.length);diff.slice(0,25).forEach(d=>console.log('  ',d));await b.close()})();
