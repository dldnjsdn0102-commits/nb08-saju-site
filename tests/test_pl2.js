const {chromium}=require('playwright');const path=require('path');
(async()=>{const dir=process.argv[2];const b=await chromium.launch();let fails=0;
for(const w of [390,360,1440]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();return r.abort()});
await p.goto('file://'+path.resolve(dir,'policy.html'));await p.waitForTimeout(300);
const res=await p.evaluate(()=>{const small=[],tiny=[];for(const el of document.querySelectorAll('body *')){if(!el.childNodes.length)continue;const t=[...el.childNodes].some(n=>n.nodeType==3&&n.textContent.trim());if(t){const fs=parseFloat(getComputedStyle(el).fontSize);if(fs<16)small.push(el.tagName+':'+fs+':'+el.textContent.trim().slice(0,30))}}
for(const a of document.querySelectorAll('a')){const r=a.getBoundingClientRect();const inP=a.closest('p')&&a.closest('p').textContent.trim()!==a.textContent.trim();if(r.height<44&&!inP)tiny.push(a.textContent.trim()+':'+r.height)}
return{small,tiny,over:document.documentElement.scrollWidth-innerWidth,txt:document.body.innerText}});
const bad=/undefined|NaN|data-slot|TODO/.test(res.txt);
console.log(w,'small',res.small.length,res.small.slice(0,5),'tiny',res.tiny,'over',res.over,'err',errs.length,'bad',bad);
if(res.small.length||res.tiny.length||res.over>0||errs.length||bad)fails++;
if(w!=360)await p.screenshot({path:`/home/claude/r85/pl2-${w}.png`,fullPage:true});}
await b.close();console.log(fails?'FAIL':'PASS');process.exit(fails?1:0)})();
