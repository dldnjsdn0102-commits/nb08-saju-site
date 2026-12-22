// usage: node tests/test_2027card.js <root>  — /ja/free/2027/ 일본어 무료 2027 카드 (12/19)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||'.');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
// engine: 십성 검증
const html=fs.readFileSync(path.join(root,'ja/free/2027/index.html'),'utf8');const m=html.match(/<script>\/\/ NB08 무료 카드 '2027[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
const A={};new Function('module',m)(A);const E=A.exports;const S='甲乙丙丁戊己庚辛壬癸';
const exp={甲:'傷官',乙:'食神',丙:'劫財',丁:'比肩',戊:'印綬',己:'偏印',庚:'正官',辛:'偏官',壬:'正財',癸:'偏財'};
for(let s=0;s<10;s++)ok(E.TG[E.tenGod(s,3)][1]===exp[S[s]],'tenGod '+S[s]+'→丁 '+exp[S[s]]);
ok(E.dayPillar(2000,1,1).i===54,'2000-01-01 = 戊午');
let bad=0;for(let y=1921;y<=2030;y++)for(let mo=1;mo<=12;mo++){const r=E.read(y,mo,15,false);if(r.lines.some(l=>/undefined|NaN/.test(l))||r.lines.length!==5)bad++;}ok(!bad,'all years lines clean');
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'image/webp'});r.end(d)})}).listen(0);
const audit=()=>{const over=document.documentElement.scrollWidth>innerWidth+1;let small=[],tiny=[];for(const e of document.querySelectorAll('body *')){if(e.closest('[hidden]'))continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const cs=getComputedStyle(e);if(t&&cs.display!=='none'&&parseFloat(cs.fontSize)<16)small.push(e.tagName+':'+e.textContent.slice(0,20));}for(const a of document.querySelectorAll('main a.btn,main button,select')){if(a.closest('[hidden]')||a.offsetParent===null)continue;const r=a.getBoundingClientRect();if(r.width&&r.height<44)tiny.push(a.tagName+':'+(a.textContent||'').slice(0,20))}return{over,small,tiny,text:document.body.innerText}};
(async()=>{const B='http://127.0.0.1:'+srv.address().port;const br=await chromium.launch();
for(const w of [390,360,1440]){const ctx=await br.newContext({viewport:{width:w,height:844}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route('**/*',r=>r.request().url().startsWith(B)?r.continue():r.abort());
 await pg.goto(B+'/ja/free/2027/');let a=await pg.evaluate(audit);ok(!a.over&&!a.small.length,w+' start audit '+a.small.join('|'));
 await pg.click('button[type=submit]');ok((await pg.textContent('#er')).length>3,w+' empty error');
 await pg.selectOption('#m','2');await pg.selectOption('#d','13');await pg.selectOption('#y','1991');await pg.click('button[type=submit]');
 if(await pg.isVisible('#sk'))await pg.click('#sk');await pg.waitForTimeout(400);a=await pg.evaluate(audit);
 ok(/スポットライトの年/.test(a.text)&&/丁未/.test(a.text),w+' result theme');ok(!/undefined|NaN|null/.test(a.text),w+' no broken');ok(!/\b(Year|Next|Done|Your|Seon|Month|Day)\b/.test(a.text),w+' no English UI');
 ok(!a.over&&!a.small.length&&!a.tiny.length,w+' result audit '+a.small.concat(a.tiny).join('|'));
 ok(await pg.evaluate(()=>[...document.images].filter(i=>i.id!=='shot').every(i=>i.naturalWidth>0)),w+' images loaded');ok(await pg.$('a[href*="ja/order.html?ref=ja-free-2027#year"]')&&await pg.$('a[href*="ja/order.html?ref=ja-free-2027#free"]'),w+' upsell links');
 if(w===390)await pg.screenshot({path:'/tmp/y27ja-390.png',fullPage:true});
 ok(!errs.length,w+' pageerror 0 '+errs.join('|'));await ctx.close()}
await br.close();srv.close();console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
