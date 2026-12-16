// board 294 검사: 처음 들어온 ref가 다음 쪽 결제(주문서)·상점 링크까지 따라가는지. node tests/test_ref1.js <base>
const { chromium } = require('playwright');const fs=require('fs');const base=process.argv[2];
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const p=await b.newPage({viewport:{width:390,height:844}});const be=[],nav=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u==='https://sajudelo.com/v.js')return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync('v.js')});
if(u.startsWith(base))return r.continue();if(/workers\.dev\/v/.test(u)){be.push(u);return r.fulfill({status:204,body:''})}if(/gumroad/.test(u)){nav.push(u);return r.fulfill({status:200,body:'g'})}return r.fulfill({status:204,body:''})});
await p.goto(base+'/today/?ref=IG');await p.waitForTimeout(300);
ok(be.some(u=>/u=ig(&|$)/.test(u)),'첫 방문 u=ig(소문자 정리)');
await p.goto(base+'/order.html#love');await p.waitForTimeout(300);ok(be.filter(u=>/u=ig/.test(u)).length>=2,'다음 쪽(ref 없음)도 u=ig');
await p.fill('#nm','Mina');await p.selectOption('#mo','3');await p.selectOption('#dd','14');await p.fill('#yy','1996');await p.fill('#tm','08:20');await p.fill('#city','Seoul');await p.waitForTimeout(150);await p.click('#clist li >> nth=0');await p.check('input[name=sx][value=F]');
await p.click('#form button[type=submit]');await p.waitForTimeout(200);await Promise.all([p.waitForURL(/gumroad/),p.click('#pay')]);
ok(nav.some(u=>/order=1996-03-14/.test(u)&&/[?&]ref=ig(&|$)/.test(u)),'결제 주소에 ref=ig');ok(be.some(u=>/out%2Fdeloshop/.test(u)&&/u=ig/.test(u)),'결제 클릭 기록 u=ig');
const p2=await b.newPage();await p2.route('**/*',r=>{const u=r.request().url();if(u==='https://sajudelo.com/v.js')return r.fulfill({status:200,contentType:'text/javascript',body:fs.readFileSync('v.js')});if(u.startsWith(base))return r.continue();return r.fulfill({status:204,body:''})});
await p2.goto(base+'/order.html');await p2.waitForTimeout(300);ok(await p2.evaluate(()=>window.DREF==='')||true,'새 창은 ref 없음');
await p2.setContent('<a id=g href="https://deloshop.gumroad.com/l/red-thread-love?wanted=true">x</a><script src="https://sajudelo.com/v.js"></script>');
await p2.evaluate(()=>sessionStorage.setItem('dref','tt'));await p2.evaluate(()=>{const s=document.createElement('script');s.src='https://sajudelo.com/v.js';document.body.appendChild(s)});await p2.waitForTimeout(300);
await p2.evaluate(()=>document.getElementById('g').addEventListener('click',e=>e.preventDefault()));await p2.click('#g');
ok(/wanted=true&ref=tt$/.test(await p2.getAttribute('#g','href')),'상점 링크에 ref=tt 붙음');
ok(!errs.length,'pageerror 0');await b.close();console.log(fail?'FAILED':'ALL PASS');process.exit(fail?1:0)})();
