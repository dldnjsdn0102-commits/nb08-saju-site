// 세일즈 실험 1 next — 내 리포트함 '다음에 읽을 리포트' 카드. 사용: (사이트 폴더에서 python3 -m http.server 8766) node tests/test_x1_next.js
const {chromium}=require('playwright');const B=process.env.BASE||'http://127.0.0.1:8766';
const cases=[
 ['/my/',[{plan:'year',link:'https://x/1',at:1}],'love','/order.html?ref=x1_next_my#love'],
 ['/my/',[{plan:'love',link:'x',at:1},{plan:'compat',link:'x',at:1}],'year','/order.html?ref=x1_next_my#year'],
 ['/my/',[{plan:'wealth_en',link:'x',at:1}],'career','#career'],
 ['/my/',[{plan:'everything',link:'x',at:1}],null],
 ['/my/',[{plan:'pick3',n:3,link:'x',at:1}],null],
 ['/my/',[],null],
 ['/ja/my/',[{plan:'year',link:'x',at:1}],'spouse','/ja/order.html?ref=x1_next_jamy#spouse'],
 ['/ja/my/',[{plan:'spouse',link:'x',at:1}],'year','/ja/order.html?ref=x1_next_jamy#year'],
 ['/ja/my/',[{plan:'year',link:'x',at:1},{plan:'spouse',link:'x',at:1}],null],
 ['/ko/my/',[{plan:'year_ko',link:'x',at:1}],'love','/ko/love/?ref=x1_next_komy'],
 ['/ko/my/',[{plan:'bundle_ko',link:'x',at:1}],'love','/ko/love/?ref=x1_next_komy'],
 ['/ko/my/',[{plan:'spouse_ko',link:'x',at:1}],'year','/ko/year/?ref=x1_next_komy'],
 ['/ko/my/',[{plan:'love_ko',link:'x',at:1},{plan:'compat_ko',link:'x',at:1},{plan:'year_ko',link:'x',at:1}],'wealth','/ko/wealth/?ref=x1_next_komy'],
 ['/ko/my/',[{plan:'everything_ko',link:'x',at:1}],null],
];
(async()=>{const br=await chromium.launch();let fail=0;
for(const [p,items,want,href] of cases){const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 const beacons=[];await pg.route('**/v?**',r=>{beacons.push(r.request().url());r.fulfill({status:204})});
 await pg.route('**/pay/find',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,items})}));
 await pg.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await pg.goto(B+p);await pg.fill('#em','a@b.co');await pg.fill('#no','ABC123');await pg.click('#bt');await pg.waitForTimeout(700);
 const c=await pg.$('#x1n');let ok=true,msg='';
 if(!want){ok=!c;msg='no card'}else if(!c){ok=false;msg='card missing'}else{
  const a=await c.$('a');const h=await a.getAttribute('href');const bb=await a.boundingBox();
  const fs=await c.$$eval('p,a',es=>es.map(e=>parseFloat(getComputedStyle(e).fontSize)));
  const sw=await pg.evaluate(()=>document.documentElement.scrollWidth);
  ok=h.includes(href)&&bb.height>=44&&Math.min(...fs)>=16&&sw<=390&&beacons.some(u=>u.includes('show'));msg=h+' h'+bb.height+' minfs'+Math.min(...fs)+' sw'+sw;
  if(ok){const n=await pg.$$('#x1n');if(n.length!==1){ok=false;msg+=' dup'}}
  if(ok&&p==='/my/'&&want==='love')await pg.screenshot({path:process.env.SHOT||'/tmp/x1next.png',fullPage:true});
  if(ok&&p==='/ko/my/'&&want==='love'&&!items[0].plan.startsWith('bundle'))await pg.screenshot({path:(process.env.SHOT||'/tmp/x1next.png').replace('.png','_ko.png'),fullPage:true});
  if(ok&&p==='/ja/my/'&&want==='spouse')await pg.screenshot({path:(process.env.SHOT||'/tmp/x1next.png').replace('.png','_ja.png'),fullPage:true});
 }
 // 다시 찾기(두 번 누름)에도 카드 1개
 if(ok&&want){await pg.click('#bt');await pg.waitForTimeout(600);const n=(await pg.$$('#x1n')).length;if(n!==1){ok=false;msg+=' after2nd='+n}}
 if(errs.length){ok=false;msg+=' pageerror:'+errs.join('|')}
 console.log(ok?'PASS':'FAIL',p,JSON.stringify(items.map(i=>i.plan)),'→',want,msg);if(!ok)fail++;await ctx.close()}
await br.close();console.log(fail?fail+' FAIL':'ALL PASS');process.exit(fail?1:0)})();
