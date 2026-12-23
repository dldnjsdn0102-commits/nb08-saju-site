// pv1 시험: 미리보기 → Get my full reading → 입력 복원·확인 화면·같은 주문 코드
// 사용: node test_pv1.js <패치된 order.html>
const { chromium } = require('playwright');const fs=require('fs');const F=process.argv[2];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CASES=[{prod:'love',nm:'Alex',y:'1990',mo:11,d:2,unk:true,city:'New York',sx:'M'},{prod:'glance',nm:'Mina',y:'1996',mo:3,d:14,tm:'08:20',city:'Seoul',sx:'F'},{prod:'year',nm:'Jo',y:'1985',mo:7,d:31,tm:'23:30',city:'London',sx:'F'},{prod:'pdf',nm:'Kai',y:'2001',mo:1,d:5,tm:'06:05',city:'Sydney',sx:'M'},
 {prod:'compat',nm:'Ann',y:'1992',mo:5,d:9,tm:'14:00',city:'Toronto',sx:'F',p:{nm:'Ben',y:'1990',mo:2,d:28,unk:true,city:'Chicago'}}];
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY},args:['--ignore-certificate-errors']});let fail=0;
for(const c of CASES){const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});
 await ctx.route(/\/v\.js|\/v\/|\/out\//,r=>r.abort());const nav=[];await ctx.route(/gumroad\.com/,r=>{nav.push(r.request().url());r.abort()});
 if(F)await ctx.route(/sajudelo\.com\/order\.html/,r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(F,'utf8')}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://sajudelo.com/order.html#'+c.prod,{waitUntil:'networkidle'});
 const fill=async(pre,o)=>{await p.fill('#'+pre+'nm',o.nm);await p.fill('#'+pre+'yy',o.y);await p.selectOption('#'+pre+'mo',String(o.mo));await p.selectOption('#'+pre+'dd',String(o.d));
  if(o.unk)await p.check('#'+pre+'unk');else await p.fill('#'+pre+'tm',o.tm);await p.type('#'+pre+'city',o.city,{delay:15});await sleep(250);await p.click('#'+pre+'clist li >> nth=0')};
 await fill('',c);await p.check('input[name=sx][value='+c.sx+']');
 if(c.p){if(!(await p.isVisible('#p-nm')))await p.check('#pwith').catch(()=>{});await fill('p-',c.p);await p.check('input[name=p-sx][value=M]')}
 await p.click('button[type=submit]');await sleep(600);
 const code1=await p.evaluate(()=>document.querySelector('#pay').dataset.code);
 await p.click('#free');await sleep(1200);
 const up=await p.evaluate(()=>{const b=document.querySelector('.card.lock');return {h:b?.querySelector('h2')?.textContent,li:[...(b?.querySelectorAll('li')||[])].map(x=>x.textContent),cta:[...document.querySelectorAll('a')].map(a=>a.textContent).find(t=>/full reading/i.test(t))}});
 const okUp=c.prod==='pdf'?/28-page/.test(up.h||''):(/\$\d+/.test(up.h||'')&&!/28-page/.test(up.h||'')&&/\$\d+/.test(up.cta||''));
 const ctaN=await p.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.textContent.trim()+' -> '+a.getAttribute('href')));if(!ctaN.some(t=>/full reading/i.test(t))){console.log('NO CTA',c.prod,await p.evaluate(()=>(document.getElementById('payinfo')||{}).textContent+' | free visible:'+(document.getElementById('free')?.getBoundingClientRect().height)+' | title:'+document.title),JSON.stringify(ctaN),JSON.stringify(up));fail++;await ctx.close();continue}await p.click('text=/Get my full reading/');await p.waitForLoadState('networkidle');await sleep(900);
 const st=await p.evaluate(()=>({url:location.href,nm:document.getElementById('nm').value,city:document.getElementById('city').value,pay:document.querySelector('#pay').getBoundingClientRect().height>0,code:document.querySelector('#pay').dataset.code,sw:document.documentElement.scrollWidth,top:Math.round(document.querySelector('#pay').getBoundingClientRect().top)}));
 const ok=okUp&&st.pay&&st.code===code1&&st.nm===c.nm&&st.sw<=390&&!errs.length;
 if(st.pay){await p.click('#pay');await sleep(800)}
 console.log(ok?'PASS':'FAIL',c.prod,'| upsell',JSON.stringify(up).slice(0,200),'| back',JSON.stringify(st).slice(0,220),'| same code',st.code===code1,'| nav',nav[0]?nav[0].slice(0,90):'-','| errs',errs);
 if(!ok)fail++;await p.screenshot({path:'/home/claude/w1/shots/pv1-'+c.prod+'.png'});await ctx.close()}
// 저장 없이 ?pv=1 → 빈 주문서, 오류 0
{const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});await ctx.route(/\/v\.js|\/v\//,r=>r.abort());if(F)await ctx.route(/sajudelo\.com\/order\.html/,r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(F,'utf8')}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('https://sajudelo.com/order.html?pv=1#love',{waitUntil:'networkidle'});await sleep(500);
 const st=await p.evaluate(()=>({nm:document.getElementById('nm').value,pay:document.querySelector('#pay').getBoundingClientRect().height>0,errVis:[...document.querySelectorAll('.err')].filter(e=>!e.hidden&&e.textContent.trim()).length}));
 const ok=!st.nm&&!st.pay&&st.errVis===0&&!errs.length;console.log(ok?'PASS':'FAIL','pv=1 without saved state',JSON.stringify(st),errs);if(!ok)fail++;await ctx.close()}
console.log(fail?'FAILED '+fail:'ALL PASS');await b.close();process.exit(fail?1:0)})();
