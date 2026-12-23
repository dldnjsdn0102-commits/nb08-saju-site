// 세일즈 실험 5 — 일본어 주문서(/ja/order.html) 결제 이동에 ref 붙이기(영어 order.html과 같게, reading-worker가 url_params[ref]로 판매 출처를 셈)
// node tests/test_x5_jaref.js <base>
const {chromium}=require('playwright');const fs=require('fs');const base=process.argv[2]||'http://localhost:8765';
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const vjs=fs.readFileSync(__dirname+'/../v.js','utf8');
const cases=[{first:'/x/5-omikuji/?ref=x5_omikuji_jahome',go:'/ja/order.html?ref=x5_omikuji#year',want:'x5_omikuji_jahome',prod:'year'},
 {first:null,go:'/ja/order.html?ref=x5_val_ja#spouse',want:'x5_val_ja',prod:'spouse'},
 {first:null,go:'/ja/order.html#year',want:null,prod:'year'}];
for(const c of cases){const ctx=await b.newContext({viewport:{width:390,height:844},locale:'ja-JP'});const p=await ctx.newPage();const be=[],nav=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',r=>{const u=r.request().url();if(/sajudelo\.com\/v\.js/.test(u))return r.fulfill({status:200,contentType:'application/javascript',body:vjs});if(u.startsWith(base))return r.continue();if(/workers\.dev\/v/.test(u)){be.push(u);return r.fulfill({status:204,body:''})}if(/gumroad/.test(u)){nav.push(u);return r.fulfill({status:200,body:'g'})}return r.fulfill({status:204,body:''})});
if(c.first){await p.goto(base+c.first);await p.waitForTimeout(400)}
await p.goto(base+c.go);await p.waitForTimeout(400);
await p.fill('#nm','Mina');await p.selectOption('#mo','3');await p.selectOption('#dd','14');await p.fill('#yy','1996');await p.fill('#tm','08:20');await p.fill('#city','Tokyo');await p.waitForTimeout(200);await p.click('#clist li >> nth=0');await p.check('input[name=sx][value=F]');
if(c.prod==='spouse'){await p.selectOption('#sp-g',{index:1});await p.selectOption('#sp-a',{index:1})}
for(const sel of ['#agree','input[name=agree]']){if(await p.$(sel))await p.check(sel)}
await p.click('#form button[type=submit]');await p.waitForTimeout(300);if(!(await p.isVisible('#pay'))){await p.screenshot({path:'/tmp/claude-0/w/jaref-fail.png',fullPage:true});console.log('pay hidden',await p.evaluate(()=>[...document.querySelectorAll('.err,[role=alert]')].filter(e=>e.offsetParent).map(e=>e.textContent).join('|')))}await Promise.all([p.waitForURL(/gumroad/,{timeout:8000}),p.click('#pay')]);
const u=nav.find(x=>/gumroad\.com\/l\//.test(x))||'';
ok(/order=1996-03-14/.test(u),`${c.go} 결제 이동 그대로(order) ${u.slice(0,120)}`);
ok(c.want?new URL(u).searchParams.get('ref')===c.want:!/[?&]ref=/.test(u),`${c.go} ref=${c.want}`);
ok(c.want?be.some(x=>/%2Fout%2Fdeloshop\.gumroad\.com/.test(x)&&x.includes('u='+c.want)):true,`${c.go} /out/ 기록 ref`);
ok(!errs.length,`${c.go} pageerror 0 ${errs[0]||''}`);await ctx.close()}
await b.close();console.log(fail?'FAILED':'ALL PASS');process.exit(fail?1:0)})();
