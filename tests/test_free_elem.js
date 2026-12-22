// usage: node tests/test_free_elem.js <root> — /free/five-elements/ 무료 오행 카드 (12/23 고도화)
// ① 겉 여섯 글자에 없는 오행이 셋 이상이어도 전부 이름이 나온다(옛 코드는 셋째부터 빠짐)
// ② '숨어 있다' 문장: 지장간(중기·여기, nb08-pipeline ext.js HIDDEN_ALL과 같은 표)을 독립 표로 다시 계산해 오행·자리 모두 일치, 없으면 문장 없음
// ③ 390px 화면: 셋 빠진 날짜 제출 → 말풍선에 세 오행, pageerror 0
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const html=fs.readFileSync(path.join(root,'free/five-elements/index.html'),'utf8');
const blocks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const D={exports:{}};new Function('module','require',blocks[0])(D,()=>null);
const M={exports:{}};new Function('module','require',blocks[1])(M,()=>D.exports);const C=M.exports;
const S='甲乙丙丁戊己庚辛壬癸',B='子丑寅卯辰巳午未申酉戌亥',EL=['Wood','Fire','Earth','Metal','Water'];
const HID={子:'癸壬',丑:'己癸辛',寅:'甲丙戊',卯:'乙甲',辰:'戊乙癸',巳:'丙戊庚',午:'丁己丙',未:'己丁乙',申:'庚壬戊',酉:'辛庚',戌:'戊辛丁',亥:'壬甲戊'};
const elOf=ch=>Math.floor(S.indexOf(ch)/2);
let n=0,b1=0,b2=0,b3=0,m3=0,hid=0,ex=[];
for(let y=1921;y<=2030;y++)for(let m=1;m<=12;m++)for(const d of [1,8,15,22,28]){const r=C.read(y,m,d,false);n++;const P=r.P,L=r.lines[2];
 const c=[0,0,0,0,0];for(const p of [P.year,P.month,P.day]){c[elOf(S[p.s])]++;c[elOf(HID[B[p.b]][0])]++;}
 const miss=c.map((v,i)=>v?-1:i).filter(i=>i>=0);if(miss.length>=3)m3++;
 for(const e of miss)if(!new RegExp('\\b'+EL[e]+'\\b').test(L)){b1++;if(ex.length<5)ex.push(y+'-'+m+'-'+d+' missing '+EL[e]+' not named: '+L)}
 const exp=[];for(const e of miss){const seats=[['year',P.year],['month',P.month],['day',P.day]].filter(([,p])=>HID[B[p.b]].slice(1).split('').some(ch=>elOf(ch)===e));if(seats.length)exp.push([e,seats])}
 const still=(L.match(/Still, (.*?) hides? inside (.*?), so/)||[]);
 if(!exp.length){if(still.length)b2++;continue}hid++;
 if(!still.length){b2++;continue}
 const named=EL.filter((e,i)=>new RegExp('\\b'+e+'\\b').test(still[1]));if(named.join()!==exp.map(([e])=>EL[e]).join()){b2++;if(ex.length<8)ex.push(y+'-'+m+'-'+d+' hidden '+named+' vs '+exp.map(([e])=>EL[e])+': '+L)}
 if(exp.length===1){for(const [k,p] of exp[0][1])if(!still[2].includes(B[p.b]+' '+k)){b3++;if(ex.length<8)ex.push(y+'-'+m+'-'+d+' seat '+B[p.b]+' '+k+' missing: '+L)}}
 if(/undefined|NaN|  /.test(L))b3++;}
console.log(ex.join('\n'));
ok(!b1,'every missing element named ('+n+' dates, 3+ missing '+m3+'), diff '+b1);ok(m3>0,'3-missing cases exist');
ok(!b2,'hidden line elements = independent 지장간 table ('+hid+' with hidden), diff '+b2);ok(!b3,'hidden seats named / clean text, diff '+b3);
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
 const U='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
 let pick=null;for(let y=1985;y<=2000&&!pick;y++)for(let m=1;m<=12&&!pick;m++)for(let d=1;d<=28;d++){const r=C.read(y,m,d,false);if(r.miss.length>=3){pick=[y,m,d,r];break}}
 const [y,m,d,r]=pick;const ctx=await br.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',q=>q.request().url().startsWith(U)?q.continue():q.abort());await pg.goto(U+'/free/five-elements/');
 await pg.selectOption('#m',String(m));await pg.selectOption('#d',String(d));await pg.selectOption('#y',String(y));await pg.click('#f [type=submit]');
 await pg.waitForSelector('#res:not([hidden])',{timeout:8000});await pg.waitForTimeout(300);const t=await pg.textContent('#bub');
 ok(r.miss.every(i=>t.includes(EL[i])),y+'-'+m+'-'+d+' bubble names all '+r.miss.length+' missing ('+r.miss.map(i=>EL[i])+')');
 const over=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!over,'no horizontal overflow 390px');
 ok(!errs.length,'pageerror 0 '+errs.join('|'));await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)});
