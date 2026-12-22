// usage: node tests/test_2027_branch.js <root> — 무료 2027 카드(영·일) 일지×未 문장이 유료 엔진 관계 규칙(nb08-pipeline ext.js branchRelations)과 같은지 (12/23)
// 반합은 왕지(卯)가 낀 쌍만, 亥未는 관계 없음, 戌未·丑未는 형(丑未는 충 문장), 午未 육합. 子未(원진·해)는 엔진 밖이라 문장만 확인
const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]||'.');const PIPE=process.env.PIPE||path.join(root,'../nb08-pipeline');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const X=require(path.join(PIPE,'ext.js'));const B='子丑寅卯辰巳午未申酉戌亥';
for(const [lang,file,re] of [['en','free/2027/index.html',{clash:/clash|冲/,harmony:/combine|合\)/,half:/half-combination|shares a triangle/,pun:/punishment|刑/}],['ja','ja/free/2027/index.html',{clash:/冲/,harmony:/の合/,half:/半合|三角形をつくります/,pun:/の刑/}]]){
 const h=fs.readFileSync(path.join(root,file),'utf8');const m=h.match(/<script>\/\/ NB08 무료 카드 '2027[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');const A={};new Function('module',m)(A);const C=A.exports;
 for(let b=0;b<12;b++){if(b===7)continue;const rel=X.branchRelations([B[b]],'未').map(r=>r.type);const t=C.branchNote(b);
  const exp={clash:rel.includes('clash'),harmony:rel.includes('harmony'),half:rel.includes('half-trine'),pun:rel.includes('punishment')&&!rel.includes('clash')};
  const got={clash:re.clash.test(t),harmony:re.harmony.test(t),half:re.half.test(t),pun:re.pun.test(t)};
  ok(JSON.stringify(exp)===JSON.stringify(got),lang+' '+B[b]+'未 engine '+(rel.join('+')||'none')+' ↔ note '+JSON.stringify(got));}}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0);
