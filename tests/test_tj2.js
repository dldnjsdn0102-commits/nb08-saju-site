// usage: node tests/test_tj2.js <site root> — serves site/ and checks /ja/tokushoho/ at 390·360
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const srv=http.createServer((q,s)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'content-type':'text/html; charset=utf-8'});s.end(d)})}).listen(8731);
(async()=>{const b=await chromium.launch();let ok=true;
for(const w of [390,360]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e));
await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
await p.goto('http://localhost:8731/ja/tokushoho/');const r=await p.evaluate(()=>{const dd=[...document.querySelectorAll('dt')].find(d=>d.textContent.includes('引き渡し'));const n=dd&&dd.nextElementSibling;return{t:n&&n.textContent,fs:n&&parseFloat(getComputedStyle(n).fontSize),sw:document.documentElement.scrollWidth}});
const pass=r.t&&r.t.includes('1日ほど')&&!r.t.includes('当日中')&&r.fs>=16&&r.sw<=w&&errs.length==0;ok=ok&&pass;
console.log(w,pass?'PASS':'FAIL',JSON.stringify(r),'err',errs.length);
if(w==390){await p.evaluate(()=>[...document.querySelectorAll('dt')].find(d=>d.textContent.includes('引き渡し')).scrollIntoView({block:'center'}));await p.screenshot({path:'tests/tj2_390.png'});}await p.close();}
console.log(ok?'ALL PASS':'FAILED');await b.close();srv.close();process.exit(ok?0:1)})();
