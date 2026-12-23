// node tests/test_sp3_ja.js <patched ja/order.html>
const {chromium}=require('playwright');const fs=require('fs');
const body=fs.readFileSync(process.argv[2],'utf8');let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
async function fill(p){await p.fill('#nm','Ana');await p.selectOption('#mo','7');await p.selectOption('#dd','14');await p.fill('#yy','1990');await p.fill('#tm','08:30');
 await p.fill('#city','Tokyo');await p.waitForTimeout(400);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.check('input[name=sx][value=F]');}
(async()=>{const b=await chromium.launch();
for(const W of [390,360]){
 const mk=async()=>{const ctx=await b.newContext({viewport:{width:W,height:664},userAgent:'Mozilla/5.0 HeadlessChrome QA'});const st={hit:''};
  await ctx.route(/.*/,r=>{const u=r.request().url();if(/^https:\/\/sajudelo\.com\/ja\/order\.html/.test(u))return r.fulfill({body,contentType:'text/html; charset=utf-8'});if(/^https:\/\/deloshop\.gumroad\.com/.test(u)){st.hit=u;return r.abort()}if(/workers\.dev\/v/.test(u))return r.abort();r.continue()});return [ctx,st]};
 // 1) 빈 초상 → 확인 화면 안 뜸, 오류 2개
 let [ctx,st]=await mk();let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://sajudelo.com/ja/order.html?ref=qa#spouse',{waitUntil:'networkidle'});await fill(p);await p.click('#form button[type=submit]');await p.waitForTimeout(700);
 let r=await p.evaluate(()=>({s2:!document.getElementById('s2').hidden,g:!document.getElementById('e-sp-g').hidden,a:!document.getElementById('e-sp-a').hidden,sw:document.documentElement.scrollWidth}));
 ok(!r.s2,'no confirm when empty '+W);ok(r.g&&r.a,'both errors '+W);ok(r.sw<=W,'overflow');
 // 2) 고르고 다시 → 확인 → 결제 주소에 ~sp 코드
 await p.selectOption('#sp-g','w');await p.selectOption('#sp-a','latino');await p.click('#form button[type=submit]');await p.waitForTimeout(700);
 r=await p.evaluate(()=>({s2:!document.getElementById('s2').hidden,g:!document.getElementById('e-sp-g').hidden}));ok(r.s2&&!r.g,'confirm after choose '+W);
 await p.click('#pay');await p.waitForTimeout(1200);const h=decodeURIComponent(st.hit);
 ok(/red-thread-ja-future-partner\?order=1990-07-14\|08:30\|Asia\/Tokyo\|[0-9.]+\|F\|Ana~sp:w\.latino/.test(h),'checkout url '+h.slice(0,160));ok(!errs.length,'errs '+errs);await ctx.close();
 // 3) 다른 상품 영향 없음(love: 초상 칸 없이 바로 확인)
 [ctx,st]=await mk();p=await ctx.newPage();await p.goto('https://sajudelo.com/ja/order.html?ref=qa#year',{waitUntil:'networkidle'});await fill(p);await p.click('#form button[type=submit]');await p.waitForTimeout(700);
 r=await p.evaluate(()=>!document.getElementById('s2').hidden);ok(r,'year confirm '+W);await p.click('#pay');await p.waitForTimeout(1000);ok(/red-thread-ja-year(-b)?\?order=/.test(st.hit),'year url '+st.hit.slice(0,90));await ctx.close();}
console.log('PASS',pass,'FAIL',fail);await b.close();process.exit(fail?1:0)})();
