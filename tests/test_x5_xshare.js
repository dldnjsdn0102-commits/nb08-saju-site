// 세일즈 실험 5 — 일본어 omikuji·valentine 결과에 X(旧Twitter) 포스트 버튼: 주소·ref·해시태그, 공개 글에 이름·초대값(p,n) 없음, 44px, 390px, pageerror 0
const {chromium}=require('playwright');const B=process.env.BASE||'http://localhost:8767';
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};const errs=[];
for(const [u,ref,tag,fill] of [['/x/5-omikuji/?ref=t','x5_omikuji_x','サジュおみくじ',async p=>{for(let i=0;i<3&&!(await p.isVisible('#xpost'));i++){await p.click('#go');await p.waitForTimeout(600)}}],
 ['/x/5-omikuji/en/?ref=t','x5_omikuji_en_x','KoreanSaju',async p=>{for(let i=0;i<3&&!(await p.isVisible('#xpost'));i++){await p.click('#go');await p.waitForTimeout(600)}}],
 ['/x/5-valentine/?ref=t','x5_val_x','KoreanSaju',async p=>{await p.fill('#n1','Mia');await p.fill('#b1','1993-03-08');await p.fill('#n2','Noah');await p.fill('#b2','1992-11-20');for(let i=0;i<3&&!(await p.isVisible('#xpost'));i++){await p.click('#go');await p.waitForTimeout(600)}}],
 ['/x/5-valentine/ja/?ref=t','x5_val_ja_x','相性診断',async p=>{await p.fill('#n1','さくら');await p.fill('#b1','1993-03-08');await p.fill('#n2','はると');await p.fill('#b2','1992-11-20');for(let i=0;i<3&&!(await p.isVisible('#xpost'));i++){await p.click('#go');await p.waitForTimeout(600)}}]]){
 const p=await b.newPage({viewport:{width:390,height:844},locale:'ja-JP'});p.on('pageerror',e=>errs.push(u+' '+e.message));
 await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 await p.goto(B+u);await fill(p);await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const x=document.getElementById('xpost');if(!x)return null;const bb=x.getBoundingClientRect();return{h:x.href,ht:bb.height,vis:!!x.offsetParent,fs:parseFloat(getComputedStyle(x).fontSize),sw:document.documentElement.scrollWidth,t:x.textContent}});
 ok(r&&r.vis,u+' 버튼 보임 '+(r&&r.t));if(!r){await p.close();continue}
 const U=new URL(r.h),text=U.searchParams.get('text'),url=new URL(U.searchParams.get('url'));
 ok(U.hostname==='x.com'&&U.pathname==='/intent/post',u+' x.com/intent/post');
 ok(url.searchParams.get('ref')===ref&&!url.searchParams.has('p')&&!url.searchParams.has('n'),u+' url ref='+ref+' 초대값 없음 '+url.search);
 ok(U.searchParams.get('hashtags').split(',').includes(tag),u+' 해시태그 '+U.searchParams.get('hashtags'));
 ok(!/さくら|はると|Mia|Noah/.test(text),u+' 글에 이름 없음: '+text);
 ok(r.ht>=44&&r.fs>=16&&r.sw<=390,u+` 높이 ${r.ht} 글자 ${r.fs} 폭 ${r.sw}`);
 await p.screenshot({path:'/tmp/claude-0/w/xshare'+u.replace(/[^a-z0-9]/g,'_')+'.png',fullPage:true});await p.close()}
for(const [pg,q,want] of [['/x/5-valentine/','?ref=x5_val_x&s=77','scored 77'],['/x/5-valentine/','?ref=x5_val_x&s=0',null],['/x/5-valentine/ja/','?ref=x5_val_ja_x&s=84','84 点'],['/x/5-valentine/ja/','?ref=x5_val_ja_x&s=999',null],['/x/5-valentine/ja/','?ref=x5_val_ja_x&s=<b>',null],['/x/5-valentine/ja/','?ref=x5_val_ja_x',null]]){const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(q+' '+e.message));await p.route(/sajudelo\.com\/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
 await p.goto(B+pg+q);const t=await p.evaluate(()=>{const e=document.getElementById('inv');return e.offsetParent?e.textContent:''});ok(want?t.includes(want):!t,'받는 쪽 '+q+' → '+(t||'(없음)'));await p.close()}
ok(!errs.length,'pageerror 0 '+(errs[0]||''));await b.close();console.log(fail?'FAILED':'ALL PASS');process.exit(fail?1:0)})();
