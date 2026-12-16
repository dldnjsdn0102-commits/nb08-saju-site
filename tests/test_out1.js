// out1 검사: node tests/test_out1.js <base> <경로>
const { chromium } = require('playwright');const base=process.argv[2],path=process.argv[3];
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
for(const prod of ['love','pdf','compat']){const p=await b.newPage({viewport:{width:390,height:844}});const be=[],nav=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(/workers\.dev\/v/.test(u)){be.push(u);return r.fulfill({status:204,body:''})}if(/gumroad/.test(u)){nav.push(u);return r.fulfill({status:200,body:'g'})}return r.fulfill({status:204,body:''})});
await p.goto(base+path+'?ref=test#'+prod);await p.fill('#nm','Mina');await p.selectOption('#mo','3');await p.selectOption('#dd','14');await p.fill('#yy','1996');await p.fill('#tm','08:20');await p.fill('#city','Seoul');await p.waitForTimeout(150);await p.click('#clist li >> nth=0');await p.check('input[name=sx][value=F]');
if(prod==='compat'){await p.fill('#p-nm','Jun');await p.selectOption('#p-mo','11');await p.selectOption('#p-dd','2');await p.fill('#p-yy','1994');await p.fill('#p-tm','21:10');await p.fill('#p-city','Busan');await p.waitForTimeout(150);await p.click('#p-clist li >> nth=0');await p.check('input[name=p-sx][value=M]')}
await p.click('#form button[type=submit]');await p.waitForTimeout(200);await Promise.all([p.waitForURL(/gumroad/),p.click('#pay')]);
ok(be.some(u=>/p=%2Fout%2Fdeloshop\.gumroad\.com%2Fl%2F/.test(u)&&/u=test/.test(u)),`${prod} /out/ 기록(ref=test)`);ok(nav.some(u=>/order=1996-03-14/.test(u)),`${prod} 결제 이동 그대로`);ok(!errs.length,`${prod} pageerror 0`);await p.close()}
await b.close();console.log(fail?'FAILED':'ALL PASS');process.exit(fail?1:0)})();
