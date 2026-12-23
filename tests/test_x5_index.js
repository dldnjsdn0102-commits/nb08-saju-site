// x5 chemi·valentine 검색 노출: 기본 주소는 색인(canonical·hreflang 3+x-default), 공유·결과 주소(ref 외 값)는 noindex
const {chromium}=require('playwright');(async()=>{const B=process.env.BASE||'http://localhost:8765';const b=await chromium.launch();let f=0;
const C=[['/x/5-chemi/',0],['/x/5-chemi/?ref=x5_chemi_g_dohwa',0],['/x/5-chemi/?b1=1995-03-02&n=a',1],['/x/5-valentine/',0],['/x/5-valentine/?ref=ig',0],['/x/5-valentine/?i=abc',1],['/x/5-valentine/ja/',0],['/x/5-valentine/ja/#r',1]];
for(const [u,ni] of C){const p=await b.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));await p.route(/v\.js|workers\.dev/,r=>r.fulfill({status:200,body:''}));
await p.goto(B+u);await p.waitForTimeout(300);const r=await p.evaluate(()=>({ni:[...document.querySelectorAll('meta[name=robots]')].some(m=>/noindex/.test(m.content)),can:(document.querySelector('link[rel=canonical]')||{}).href,alt:document.querySelectorAll('link[rel=alternate][hreflang]').length}));
const ok=!e.length&&r.ni===!!ni&&r.alt===4&&/^https:\/\/sajudelo\.com\/x\/5-/.test(r.can);if(!ok)f++;console.log(ok?'ok  ':'FAIL',u,JSON.stringify(r),e);await p.close()}
await b.close();console.log(f?'FAIL '+f:'ALL PASS');process.exit(f?1:0)})();
