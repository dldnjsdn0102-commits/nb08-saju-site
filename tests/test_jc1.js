// usage: node test_jc1.js <root with ja/order.html, cities.js, ja/cities-ja.js>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=process.argv[2];
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
 if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});r.end(fs.readFileSync(f))}).listen(8791);
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
async function fill(pg){await pg.fill('#nm','テスト');await pg.fill('#yy','1996');await pg.selectOption('#mo','3');await pg.selectOption('#dd','14');
 await pg.check('#unk');await pg.check('input[name=sx][value=F]');await pg.click('#city');await pg.type('#city','東京',{delay:40});await pg.waitForTimeout(500);await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Enter');await pg.waitForTimeout(200)}
(async()=>{const b=await chromium.launch();
for(const W of [390,360]){
 for(const h of ['year','love-compat']){
  const pg=await b.newPage({viewport:{width:W,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));const gum=[];
  await pg.route('**/*gumroad.com/**',r=>{gum.push(r.request().url());r.abort()});await pg.route('**/v.js',r=>r.fulfill({body:''}));await pg.route('**/workers.dev/**',r=>r.abort());
  await pg.goto(`http://localhost:8791/ja/order.html#${h}`);await pg.waitForTimeout(500);
  const note=await pg.$eval('#e-prod',e=>e.hidden?'':e.textContent);ok(note.includes('準備中')&&note.includes('未来のパートナー診断'),`${W} #${h} 고를 때 준비중 안내: ${note.slice(0,30)}`);
  const soon=await pg.$$eval('.pick label.soon input',a=>a.map(x=>x.value).sort().join(','));ok(soon==='lovecompat,year',`${W} soon 표시 ${soon}`);
  await fill(pg);
  if(h==='love-compat'){await pg.fill('#p-nm','B');await pg.fill('#p-yy','1994');await pg.selectOption('#p-mo','7');await pg.selectOption('#p-dd','2');await pg.check('#p-unk');await pg.check('input[name=p-sx][value=M]').catch(()=>{});await pg.click('#p-city');await pg.type('#p-city','大阪',{delay:40});await pg.waitForTimeout(700);await pg.click('#p-clist [role=option]').catch(async()=>{await pg.click('#p-clist > *')});await pg.waitForTimeout(200);}
  await pg.click('#form button[type=submit]').catch(()=>{});await pg.waitForTimeout(400);
  if(process.env.DBG)console.log(await pg.$$eval('.err',a=>a.filter(e=>!e.hidden).map(e=>e.id+':'+e.textContent)));const vis=await pg.$eval('#pay',e=>e.offsetParent!==null);const pt=await pg.$eval('#pay',e=>e.textContent);
  ok(vis&&pt==='まもなく受付開始',`${W} #${h} 확인 화면 버튼 '${pt}' 보임=${vis}`);
  await pg.click('#pay');await pg.waitForTimeout(300);
  const pi=await pg.$eval('#payinfo',e=>e.textContent);ok(pi.includes('未来のパートナー診断'),`${W} #${h} 결제 누르면 안내+링크`);
  ok(gum.length===0,`${W} #${h} Gumroad로 안 감`);
  const lk=await pg.$('#payinfo a');const bb=await lk.boundingBox();ok(bb.height>=44,`${W} 링크 높이 ${bb.height}`);
  await lk.click();await pg.waitForTimeout(400);
  const st=await pg.evaluate(()=>({sel:(document.querySelector('input[name=prod]:checked')||{}).value,sp:!document.getElementById('spbox').hidden,spv:document.getElementById('spbox').offsetParent!==null,hash:location.hash,note:document.getElementById('e-prod').hidden}));
  ok(st.sel==='spouse'&&st.sp&&st.spv&&st.hash==='#spouse'&&st.note,`${W} #${h} 링크 → spouse 선택·초상 칸 보임 ${JSON.stringify(st)}`);
  const ov=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok(!ov,`${W} 넘침 없음`);
  await pg.screenshot({path:`/home/claude/jc1/s_${W}_${h}.png`});
  ok(errs.length===0,`${W} #${h} pageerror 0 ${errs.join('|')}`);await pg.close()}
 // spouse 그대로 열림
 const pg=await b.newPage({viewport:{width:W,height:800}});const gum=[];await pg.route('**/*gumroad.com/**',r=>{gum.push(r.request().url());r.abort()});await pg.route('**/v.js',r=>r.fulfill({body:''}));await pg.route('**/workers.dev/**',r=>r.abort());
 await pg.goto('http://localhost:8791/ja/order.html#spouse');await pg.waitForTimeout(400);
 ok(await pg.$eval('#e-prod',e=>e.hidden),`${W} #spouse 안내 없음`);
 await fill(pg);await pg.selectOption('#sp-g',{index:1});await pg.selectOption('#sp-a',{index:1});
 await pg.click('#form button[type=submit]').catch(()=>{});await pg.waitForTimeout(400);
 ok(await pg.$eval('#pay',e=>e.textContent)==='お支払いへ進む',`${W} #spouse 결제 버튼 정상`);
 await pg.click('#pay');await pg.waitForTimeout(500);ok(gum.some(u=>u.includes('red-thread-ja-future-partner')&&u.includes('order=')),`${W} #spouse Gumroad 주문코드 이동 ${gum[0]||''}`.slice(0,140));await pg.close();
}
await b.close();srv.close();console.log(fail?`FAIL ${fail}`:'ALL PASS');process.exit(fail?1:0)})();
