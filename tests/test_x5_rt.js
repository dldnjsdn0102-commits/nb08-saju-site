// 세일즈 실험 5 — 무료 테스트 생일 이어 쓰기(x/5-rt.js, rt_today) 시험
const {chromium}=require('playwright');
(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let bad=[],errs=[];
const pages=[['/x/5-omikuji/','bd'],['/x/5-omikuji/en/','bd'],['/x/5-chemi/','b1'],['/x/5-valentine/','b1'],['/x/5-valentine/ja/','b1']];
for(const [u,id] of pages){
  const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push(u+' '+e.message));
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(150);
  const def=await p.$eval('#'+id,e=>e.defaultValue);
  // 1) 처음: 견본 그대로, 저장 없음
  if(await p.$eval('#'+id,e=>e.value)!==def)bad.push(u+' 처음 값 바뀜');
  // 2) 견본 그대로 결과 → 저장 안 함
  await p.click('#go');await p.waitForTimeout(200);
  if(await p.evaluate(()=>localStorage.getItem('rt_today')))bad.push(u+' 견본값 저장됨');
  // 3) 다시 열고 내 생일 넣고 결과 → 저장
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(150);
  await p.fill('#'+id,'1991-07-09');if(await p.$('#late'))await p.check('#late');
  await p.click('#go');await p.waitForTimeout(200);
  const s=JSON.parse(await p.evaluate(()=>localStorage.getItem('rt_today'))||'null');
  const wl=!!(await p.$('#late'));
  if(!s||s.y!==1991||s.m!==7||s.d!==9||s.late!==wl||s.g!==null)bad.push(u+' 저장 '+JSON.stringify(s));
  // 4) 다시 열면 내 생일로 채워짐
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(200);
  if(await p.$eval('#'+id,e=>e.value)!=='1991-07-09')bad.push(u+' 다시 열기 안 채워짐');
  if(wl&&!(await p.$eval('#late',e=>e.checked)))bad.push(u+' late 안 채워짐');
  if(id==='b1'&&await p.$eval('#b2',e=>e.value)!==await p.$eval('#b2',e=>e.defaultValue))bad.push(u+' b2 바뀜');
  // 5) 다른 생일로 결과 → 덮어쓰지 않음
  await p.fill('#'+id,'1988-02-03');await p.click('#go');await p.waitForTimeout(200);
  if(JSON.parse(await p.evaluate(()=>localStorage.getItem('rt_today'))).y!==1991)bad.push(u+' 덮어씀');
  // 6) 결과가 보이는지(기존 흐름 안 깨짐 — 견본 알림이 뜨면 한 번 더 누름, 기존 시험과 같은 방식)
  for(let k=0;k<3&&!(await p.$('#buy'));k++){await p.click('#go');await p.waitForTimeout(700)}
  await p.waitForTimeout(800);const vis=await p.evaluate(()=>{const o=document.querySelector('#out');return o?o.innerText.length:-1});
  if(vis<=0||!(await p.$('#buy')))bad.push(u+' 결과 안 나옴');
  // 7) 견본 1995-01-01·범위 밖 저장값은 무시
  await c.clearCookies();await p.evaluate(()=>localStorage.setItem('rt_today',JSON.stringify({y:1995,m:1,d:1,g:null,late:false})));
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(150);
  if(await p.$eval('#'+id,e=>e.value)!==def)bad.push(u+' 견본 저장값으로 채움');
  await p.evaluate(()=>localStorage.setItem('rt_today','{"y":2020,"m":1,"d":1}'));
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(150);
  if(await p.$eval('#'+id,e=>e.value)!==def)bad.push(u+' 범위 밖으로 채움');
  // 8) 오늘의 운세 형식(g 있음)도 읽음
  await p.evaluate(()=>localStorage.setItem('rt_today','{"y":1993,"m":12,"d":31,"g":"F","late":false}'));
  await p.goto(B+u+'?ref=t',{waitUntil:'load'});await p.waitForTimeout(150);
  if(await p.$eval('#'+id,e=>e.value)!=='1993-12-31')bad.push(u+' 오늘의 운세 형식 못 읽음');
  await c.close();
}
// 9) 초대 링크(chemi·valentine): 받은 사람 칸에 내 생일, 결과 정상
for(const u of ['/x/5-chemi/','/x/5-valentine/']){
  const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push(u+' '+e.message));
  await p.goto(B+u,{waitUntil:'load'});await p.evaluate(()=>localStorage.setItem('rt_today','{"y":1992,"m":4,"d":5,"g":"M","late":false}'));
  await p.goto(B+u+'?p=20&y=8&n=A',{waitUntil:'load'});await p.waitForTimeout(200);
  if(await p.$eval('#b1',e=>e.value)!=='1992-04-05')bad.push(u+' 초대 b1 안 채워짐');
  await c.close();
}
// 10) 오늘의 운세가 x5 저장값(g:null)으로 열려도 오류 없음
{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push('today '+e.message));
 for(const u of ['/today/','/ko/today/','/ja/today/','/x/1-year12/','/x/1-mbti-pair/']){
  await p.goto(B+u,{waitUntil:'load'});await p.evaluate(()=>localStorage.setItem('rt_today','{"y":1991,"m":7,"d":9,"g":null,"late":true}'));
  await p.goto(B+u,{waitUntil:'load'});await p.waitForTimeout(300);
  const t=await p.evaluate(()=>document.body.innerText.length);if(t<200)bad.push(u+' 비어 보임');
 }
 await c.close();}
await b.close();console.log('bad',bad,'pageerror',errs.length,errs.slice(0,5));console.log(bad.length||errs.length?'FAIL':'ALL PASS');process.exit(bad.length||errs.length?1:0)})();
