// city1 시험: 실사이트에 패치본 order.html·ja/order.html 끼워 넣고 검색·전체 흐름 확인
// 사용: node test_city1.js <site폴더>
const { chromium } = require('playwright');const fs=require('fs');const SITE=process.argv[2];
const EN={'NYC':'New York','New York City':'New York','Brooklyn':'New York','LA':'Los Angeles','SF':'San Francisco','DC':'Washington, D.C.','Washington DC':'Washington, D.C.','Saigon':'Ho Chi Minh City','Bombay':'Mumbai','Calcutta':'Kolkata','Madras':'Chennai','Bangalore':'Bengaluru','Peking':'Beijing','Kiev':'Kyiv','Yangon':'Rangoon','CDMX':'Mexico City','Ciudad de México':'Mexico City','Seol':'Seoul','Soul':'Seoul','Pusan':'Busan','Inchon':'Incheon','Taegu':'Daegu','Kwangju':'Gwangju','Hongkong':'Hong Kong','Koln':'Cologne','Munchen':'Munich','Den Haag':'The Hague','St Louis':'St. Louis','Saint Louis':'St. Louis','Fort Worth':'Ft. Worth','St Paul':'St. Paul','Gurgaon':'Gurugram','Philly':'Philadelphia','서울':'Seoul',
 'Seoul':'Seoul','Tokyo':'Tokyo','London':'London','Manila':'Manila','Toronto':'Toronto','Los Angeles':'Los Angeles','Sydney':'Sydney','Lagos':'Lagos','São Paulo':'São Paulo','Sao Paulo':'São Paulo','Houston':'Houston','Chicgo':'Chicago','Torono':'Toronto','Londn':'London','Melborne':'Melbourne'};
const JA={'東京':'東京','とうきょう':'東京','トウキョウ':'東京','おおさか':'大阪','大阪':'大阪','沖縄':'那覇','ソウル':'ソウル','そうる':'ソウル','서울':'ソウル','Tokyo':'Tokyo','ニューヨーク':'ニューヨーク','NYC':'New York','札幌':'札幌','さっぽろ':'札幌','Seol':'Seoul'};
(async()=>{const b=await chromium.launch({proxy:{server:process.env.HTTPS_PROXY},args:['--ignore-certificate-errors']});let fail=0;
for(const [url,file,cases] of [['https://sajudelo.com/order.html','order.html',EN],['https://sajudelo.com/ja/order.html','ja/order.html',JA]]){
 const ctx=await b.newContext({viewport:{width:390,height:844},ignoreHTTPSErrors:true});
 await ctx.route(/\/v\.js|\/v\/|\/out\/|gumroad/,r=>r.abort());
 await ctx.route(url,r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(SITE+'/'+file,'utf8')}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/v\.js|\/v\//.test(r.url()))errs.push(r.status()+' '+r.url())});
 await p.goto(url,{waitUntil:'networkidle'});
 for(const [q,want] of Object.entries(cases)){for(const id of ['city','p-city']){
  const has=await p.$('#'+id);if(!has)continue;
  await p.evaluate(([q,id])=>{const i=document.getElementById(id);i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}))},[q,id]);await p.waitForTimeout(30);
  const first=await p.evaluate(id=>{const L=document.getElementById(id==='city'?'clist':'p-clist');return L.hidden?'':(L.children[0]?.textContent||'')},id);
  const ok=first.startsWith(want);if(!ok){fail++;console.log('FAIL',file,id,q,'→',first,'want',want)}
 }}
 // 속도: 2자 입력 50번
 const t=await p.evaluate(()=>{const i=document.getElementById('city');const t0=performance.now();for(let n=0;n<50;n++){i.value=n%2?'sa':'se';i.dispatchEvent(new Event('input',{bubbles:true}))}return Math.round((performance.now()-t0)/50*10)/10});
 console.log(file,'cases',Object.keys(cases).length,'ms/keystroke',t,'pageerror',errs.length,errs.slice(0,2));
 if(errs.length)fail++;
 // 전체 흐름: 고르기 → 확인 화면
 await p.evaluate(()=>{const i=document.getElementById('city');i.value='';});
 await p.fill('#nm','Mina');await p.fill('#yy','1996');await p.selectOption('#mo',{index:3});await p.selectOption('#dd',{index:14});await p.fill('#tm','08:20');
 await p.fill('#city','');await p.type('#city',file.startsWith('ja')?'とうきょう':'NYC',{delay:20});await p.waitForTimeout(200);
 await p.click('#clist li >> nth=0');await p.check('input[name=sx][value=F]').catch(()=>{});
 await p.evaluate(()=>{const r=document.querySelector('input[name=prod][value=year]')||document.querySelector('input[name=prod][value=love]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});
 await p.click('button[type=submit]');await p.waitForTimeout(600);
 const rv=await p.evaluate(()=>({pay:document.querySelector('#pay').getBoundingClientRect().height>0,txt:document.body.innerText.match(/(America\/New York|Asia\/Tokyo)[^\n]*/)?.[0],sw:document.documentElement.scrollWidth}));
 console.log(file,'flow',JSON.stringify(rv));if(!rv.pay||!rv.txt||rv.sw>390)fail++;
 await p.screenshot({path:'/home/claude/w1/shots/city1-'+file.replace('/','-')+'.png'});
 await ctx.close();}
console.log(fail?'FAILED '+fail:'ALL PASS');await b.close();process.exit(fail?1:0)})();
