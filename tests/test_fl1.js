// node test_fl1.js <root with order.html, cities.js>
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ROOT=process.argv[2];
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});r.end(fs.readFileSync(f))}).listen(8794);
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();
for(const W of [390,360]){
 const mk=async u=>{const pg=await b.newPage({viewport:{width:W,height:844}});pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.route('**/v.js',r=>r.fulfill({body:''}));await pg.route('**/workers.dev/**',r=>r.abort());await pg.goto('http://localhost:8794'+u);await pg.waitForTimeout(400);return pg};
 let pg=await mk('/order.html');
 const a=await pg.$('.fl1');ok(!!a,`${W} 고르기 전 무료 줄 있음`);
 const bb=await a.boundingBox();ok(bb.height>=44&&bb.y+bb.height<844,`${W} 첫 화면 안·높이 ${Math.round(bb.height)} y ${Math.round(bb.y)}`);
 const fs_=await a.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));ok(fs_>=16,`${W} 글씨 ${fs_}`);
 ok(!(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`${W} 넘침 없음`);
 await pg.screenshot({path:`/home/claude/fl1/s_${W}.png`});
 await Promise.all([pg.waitForNavigation(),a.click()]);await pg.waitForTimeout(400);
 const st=await pg.evaluate(()=>({ph:document.getElementById('ph').textContent,pick:document.getElementById('pick').hidden,url:location.pathname+location.search+location.hash,fl1:!!document.querySelector('.fl1')}));
 ok(st.ph==='Your free chart preview'&&st.pick&&st.url==='/order.html?ref=order_list_free#free'&&!st.fl1,`${W} 누르면 무료 화면 ${JSON.stringify(st)}`);
 ok(pg.errs.length===0,`${W} pageerror 0`);await pg.close();
 pg=await mk('/order.html');await pg.click('input[name=prod][value=love]',{force:true}).catch(async()=>{await pg.click('label:has(input[value=love])')});await pg.waitForTimeout(200);
 ok(!(await pg.$('.fl1')),`${W} 상품 고르면 줄 사라짐`);await pg.close();
 for(const h of ['#love','#spouse','#free']){pg=await mk('/order.html'+h);ok(!(await pg.$('.fl1')),`${W} ${h}로 오면 줄 없음`);ok(pg.errs.length===0,`${W} ${h} pageerror 0`);await pg.close()}
}
await b.close();srv.close();console.log(fail?`FAIL ${fail}`:'ALL PASS');process.exit(fail?1:0)})();
