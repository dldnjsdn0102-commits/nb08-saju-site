// 실험방 1 — /x/1-mbti-pair/ 검사: node tests/test_x1_mbtipair.js . [shotdir]
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.'),shots=process.argv[3]||'';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});fs.createReadStream(f).pipe(r)});
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
(async()=>{await new Promise(r=>srv.listen(0,r));const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 for(const w of [390,360]){
 const ctx=await br.newContext({viewport:{width:w,height:844}});const pg=await ctx.newPage();const errs=[],beacons=[];
 pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',rt=>{const u=rt.request().url();if(u.startsWith(B))return rt.continue();if(u.includes('/v?'))beacons.push(new URL(u).searchParams.get('p')+'|'+new URL(u).searchParams.get('u'));return rt.fulfill({status:204,body:''})});
 await pg.addInitScript(()=>{window.__clip='';Object.defineProperty(navigator,'share',{value:undefined});navigator.clipboard.writeText=async t=>{window.__clip=t}});
 // 보내는 사람
 await pg.goto(B+'/x/1-mbti-pair/');await pg.fill('#nm','지민');await pg.fill('#bd','1996-02-13');await pg.selectOption('#bp','126.98');await pg.click('#pvb');
 await pg.waitForSelector('#shb');const ty=(await pg.textContent('#pv .ty')).trim();ok(/^[EI][SN][TF][JP]$/.test(ty),'type '+ty);
 await pg.click('#shb');await pg.waitForTimeout(200);const clip=await pg.evaluate(()=>window.__clip);ok(clip.includes('/x/1-mbti-pair/?f='+ty)&&clip.includes('ref=x1_mbtipair_r'),'share link '+clip);
 ok(!/1996|02-13/.test(clip),'no birthdate in link');
 {const sm=await pg.evaluate(()=>{const d=document.querySelector('#pv .smp'),b=document.getElementById('buy');return d&&b&&(d.compareDocumentPosition(b)&4)?{t:d.textContent,open:d.open}:null});ok(sm&&!sm.open&&/가상 생년월일/.test(sm.t)&&/ESTP/.test(sm.t),'sample before buy '+JSON.stringify(sm))}
 if(shots)await pg.screenshot({path:shots+'/x1-send-'+w+'.png',fullPage:true});
 const chk=async tag=>{const m=await pg.evaluate(()=>{const o={over:document.documentElement.scrollWidth>innerWidth,small:[],btn:[]};
  document.querySelectorAll('p,li,label,.ax,.sm,.hint,.btn,input,select').forEach(e=>{if(e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<16)o.small.push(e.className||e.tagName)});
  document.querySelectorAll('.btn,button,input,select').forEach(e=>{if(e.offsetParent&&e.type!=='checkbox'&&e.getBoundingClientRect().height<44)o.btn.push(e.id||e.className)});return o});
  ok(!m.over,tag+' overflow');ok(!m.small.length,tag+' small '+m.small);ok(!m.btn.length,tag+' btn '+m.btn)};
 await chk('send'+w);
 // 받는 사람
 const link=clip.split(' ').pop().replace(/^https?:\/\/[^/]+/,B);await pg.goto(link);ok(await pg.isVisible('#inv'),'invite visible');
 ok((await pg.textContent('#inT')).trim()===ty,'invite type');await pg.fill('#nm','서연');await pg.fill('#bd','1998-07-21');await pg.check('#bu');await pg.selectOption('#bp','129.08');await pg.click('#pvb');
 await pg.waitForSelector('.chem');ok((await pg.textContent('.chem')).includes('조합'),'chem tag');ok((await pg.getAttribute('#buy','href')).includes('ref=x1_mbtipair_r'),'buy ref');
 await chk('recv'+w);if(shots)await pg.screenshot({path:shots+'/x1-recv-'+w+'.png',fullPage:true});
 // 이상한 입력
 await pg.goto(B+'/x/1-mbti-pair/?f=<script>&n=<b>x');ok(!(await pg.isVisible('#inv')),'bad f ignored');
 await pg.goto(B+'/x/1-mbti-pair/?f=INTJ&n=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E');ok(!(await pg.$('#inN img')),'n escaped');
 await pg.waitForTimeout(300);ok(!errs.length,'pageerror '+errs);
 ok(beacons.some(b=>b.startsWith('/x/1-mbti-pair/preview|x1_mbtipair')),'beacon preview');ok(beacons.some(b=>b.startsWith('/share/x1-mbti-pair')),'beacon share');ok(beacons.some(b=>b.startsWith('/x/1-mbti-pair/recv-preview|x1_mbtipair_r')),'beacon recv '+beacons);
 await ctx.close()}
 // 조합 분포 200명
 const ctx=await br.newContext();const pg=await ctx.newPage();await pg.route('**/*',rt=>rt.request().url().startsWith(B)?rt.continue():rt.fulfill({status:204,body:''}));
 await pg.goto(B+'/x/1-mbti-pair/?f=ENFP&n=a');const dist=await pg.evaluate(()=>{const d={};for(let i=0;i<200;i++){const y=1970+i%40,m=1+i%12,dd=1+(i*7)%28;const R=SAJU_MBTI.mbtiReport({y,m,d:dd,h:(i*5)%24,mi:0,tz:'Asia/Seoul',lon:126.98,gender:i%2?'M':'F',hourUnknown:false,my:''});const c=chem(R.preview.type,R);d[c.tag]=(d[c.tag]||0)+1}return d});
 console.log('조합 분포(ENFP 기준 200명):',JSON.stringify(dist));
 await br.close();srv.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
