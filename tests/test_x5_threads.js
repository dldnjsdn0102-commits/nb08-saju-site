// 세일즈 실험 5 chemi(KO)·valentine(EN·JA)·omikuji(JA·EN) '스레드에 올리기/Post on Threads': href·ref·높이 44px+·16px·390px·pageerror 0·비콘
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m)}};
for(const [path,b1,b2,ref,bp] of [['/x/5-chemi/','#b1','#b2','x5_chemi_th','/share/x5-chemi-threads'],['/x/5-valentine/','#b1','#b2','x5_val_th','/share/x5-val-threads'],['/x/5-valentine/ja/','#b1','#b2','x5_val_ja_th','/share/x5-val-ja-threads'],['/x/5-omikuji/','#bd',null,'x5_omikuji_th','/share/x5-omikuji-threads'],['/x/5-omikuji/en/','#bd',null,'x5_omikuji_en_th','/share/x5-omikuji-en-threads']]){
 const p=await b.newPage({viewport:{width:390,height:844}});const errs=[],bea=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js/,r=>r.fulfill({status:200,body:''}));await p.route(/workers\.dev/,r=>{bea.push(decodeURIComponent((r.request().url().match(/[?&]p=([^&]*)/)||[])[1]||''));r.fulfill({status:200,body:''})});
 await p.route(/threads\.net/,r=>r.fulfill({status:200,body:'ok'}));
 await p.goto(B+path+'?ref=x5_test');await p.fill(b1,'1992-03-04');if(b2)await p.fill(b2,'1994-08-21');
 for(let i=0;i<3&&!(await p.$('#thr'));i++){await p.click('#go');await p.waitForTimeout(700)}await p.waitForTimeout(800);
 const c=await p.evaluate(()=>{const a=document.getElementById('thr');if(!a)return null;const r=a.getBoundingClientRect();return{h:a.href,ht:r.height,fs:parseFloat(getComputedStyle(a).fontSize),sw:document.documentElement.scrollWidth,sc:(document.querySelector('.sc,#sc,.score')||{}).textContent}});
 ok(c,path+' 버튼 없음');if(!c)continue;const u=new URL(c.h);
 ok(u.host==='www.threads.net'&&u.pathname==='/intent/post',path+' host '+c.h);ok(new URL(u.searchParams.get('url')).searchParams.get('ref')===ref,path+' ref');ok(/\d/.test(u.searchParams.get('text')),path+' 점수 글');
 ok(c.ht>=44&&c.fs>=16&&c.sw<=390,path+' 크기 '+JSON.stringify(c));
 const [pp]=await Promise.all([p.context().waitForEvent('page'),p.click('#thr')]);await p.waitForTimeout(400);await pp.close();
 ok(bea.includes(bp),path+' 비콘 '+bea.join(','));ok(errs.length===0,path+' pageerror '+errs.join('|'));console.log(path,u.searchParams.get('text'),u.searchParams.get('url'));await p.close()}

// chemi 공유 글 앞머리(12/24~25 크리스마스·1/1~3 새해·그 밖 없음)
for(const [day,want] of [['2026-12-25','메리 크리스마스'],['2027-01-02','새해 복'],['2027-01-10',null]]){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));await p.addInitScript(t=>{const n0=Date.now.bind(Date);const off=t-n0();Date.now=()=>n0()+off},Date.parse(day+'T03:00:00Z'));
 await p.goto(B+'/x/5-chemi/?ref=x5_test');await p.fill('#b1','1992-03-04');await p.fill('#b2','1994-08-21');for(let i=0;i<3&&!(await p.$('#thr'));i++){await p.click('#go');await p.waitForTimeout(700)}
 const t=new URL(await p.getAttribute('#thr','href')).searchParams.get('text');ok(want?t.startsWith(want):t.startsWith('사주로'),'chemi 앞머리 '+day+' '+t);ok(errs.length===0,'chemi '+day+' pageerror');await p.close()}

for(const [u,day,want] of [['/x/5-valentine/','2026-12-25','Merry Christmas'],['/x/5-valentine/ja/','2027-01-02','あけましておめでとう'],['/x/5-valentine/','2027-01-10','Our Korean'],['/x/5-valentine/ja/','2027-01-10','ふたりの']]){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));await p.addInitScript(t=>{const n0=Date.now.bind(Date);const off=t-n0();Date.now=()=>n0()+off},Date.parse(day+'T03:00:00Z'));
 await p.goto(B+u+'?ref=x5_test');await p.fill('#b1','1992-03-04');await p.fill('#b2','1994-08-21');for(let i=0;i<3&&!(await p.$('#thr'));i++){await p.click('#go');await p.waitForTimeout(700)}
 const t=new URL(await p.getAttribute('#thr','href')).searchParams.get('text'),x=new URL(await p.getAttribute('#xpost','href')).searchParams.get('text');ok(t.startsWith(want)&&x.startsWith(want),u+' 앞머리 '+day+' '+t);ok(errs.length===0,u+day+' pageerror');await p.close()}
await b.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0)})();
