/* miniluxe.js v0.1 (NB08, 2026-12-11) — 무료 1쪽 미리보기(mini.js + minidepth.js 결과)에 리포트 luxe v0.9.1과 같은 고급감을 입힌다.
   - 서체: 제목 Cormorant Garamond(세리프) + 본문 Inter(산세리프) — 둘 다 OFL 무료, Google Fonts
   - 색: 먹(#221c2e)·금(#b8903a)·미색(#fbf7ef) 3색 + 오행 5색은 엷은 바탕·얇은 선
   - 레이아웃 변화 없음(글씨 14px 미만 금지 유지). 이미 적용된 HTML은 건너뜀.
   브라우저: window.NB08MiniLuxe(html) / node: require('./miniluxe.js')(html) */
(function(root){
var MARK='/* miniluxe v0.1 */';
var FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+
'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;600&display=swap">';
var EL={'#2f7d4f':['#edf4ef','#9cc3a8','#2b6e46'],'#c8452f':['#f8ece8','#dfa596','#b03c28'],'#a8782a':['#f6efe2','#d3b47c','#8f6420'],'#6b7280':['#eff0f2','#aeb3bc','#545b67'],'#24508f':['#eaf0f7','#98b0d2','#24508f']};
var css=MARK+'\n'+
'body{font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#221c2e;font-size:18px;line-height:1.6}\n'+
'h1,.card h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;letter-spacing:.005em;color:#221c2e}\n'+
'h1{font-size:38px;line-height:1.08;margin:10px 0 6px}h1 em{font-style:italic;font-weight:500;color:#9a7631}\n'+
'.card h2{font-size:25px;line-height:1.15;margin:0 0 8px}\n'+
'.k,.lab,.sub,.who,.bar,.fine,.cta{font-family:Inter,system-ui,sans-serif}\n'+
'.k{font-size:14px;letter-spacing:.16em;color:#9a7631}.who{font-size:16px;color:#6a6070}\n'+
'.lab{font-size:14px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;color:#7d7385}\n'+
'@media screen{body{background:radial-gradient(700px 420px at 100% 0%,#efe4cc,transparent 70%),#f1ebdf}\n'+
'.pg{background:#fbf7ef;border-left:0;outline:1px solid #d9c59a;outline-offset:-10px;box-shadow:0 0 0 1px #e4d7bd,0 24px 60px rgba(40,30,20,.14);padding:34px 26px}\n'+
'.pg::before{content:"";display:block;height:1px;margin:0 0 18px;background:linear-gradient(90deg,transparent,#b8903a 20%,#b8903a 80%,transparent)}\n'+
'.t{font-family:"Noto Serif CJK KR","Noto Serif CJK SC",serif;background-image:none!important;text-shadow:none!important;border:1.5px solid transparent;box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 2px 6px rgba(40,30,20,.08)!important;height:64px;line-height:61px}\n'+
'.t.q{background:#f2ede4!important;border-color:#d8cfc0;color:#9a8f80}\n'+
'.card{background:#fffdf8;border:1px solid #e6dac2;border-radius:14px;box-shadow:inset 0 1px 0 #fff,0 10px 26px rgba(40,30,20,.07)!important}\n'+
'.card h2::after{content:"";display:block;width:46px;height:1px;margin-top:8px;background:#b8903a}\n'+
'.bt{height:10px;background:#efe8da}.bt i{background-image:none!important;box-shadow:none!important;opacity:.85}\n'+
'.cta{background:linear-gradient(180deg,#2c2440,#221c2e)!important;color:#f3e6c4!important;font-weight:600;letter-spacing:.02em;border:1px solid #b8903a;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 4px 0 #120e19,0 12px 26px rgba(20,15,30,.25)!important}\n'+
'.cta:active{transform:translateY(3px);box-shadow:0 1px 0 #120e19!important}\n'+
'.fine{color:#6f6676}}\n';
Object.keys(EL).forEach(function(c){var v=EL[c];
  css+='@media screen{.t[style*="'+c+'"]{background:'+v[0]+'!important;border-color:'+v[1]+';color:'+v[2]+'}}\n';});
function luxe(html){
  if(html.indexOf(MARK)>=0)return html;
  html=html.replace(/<h1>([^<]*?)('s Four Pillars)<\/h1>/,function(m,n,r){return '<h1>The Four Pillars of <em>'+n+'</em></h1>'});
  return html.replace('</head>',FONTS+'<style>'+css+'</style></head>');
}
if(typeof module!=='undefined'&&module.exports)module.exports=luxe;else root.NB08MiniLuxe=luxe;
})(this);
