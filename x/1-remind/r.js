/* 세일즈 실험 1 — '다시 오기': 결과 아래 '입춘(2027-02-04) 달력 알림' 버튼. 아무것도 서버로 보내지 않음(누름 비콘만).
   쓰는 법: <script src="/x/1-remind/r.js" data-ref="x1_year12" defer></script> — #out 안 .share 아래에 붙는다. */
(function(){try{
var S=document.currentScript,REF=(S&&S.getAttribute('data-ref'))||'x1',L=(document.documentElement.lang||'en').slice(0,2);
var T={
 ko:{b:'📅 입춘(2/4) 알림 달력에 넣기',s:'사주의 2027년은 2월 4일 입춘부터 시작해요. 그날 내 한 해를 다시 볼 수 있게 달력에 넣어 두세요.',g:'구글 캘린더',i:'휴대폰 달력(.ics)',w:'인스타그램·카카오톡 안에서는 달력 저장이 막힐 수 있어요. 오른쪽 위 메뉴에서 ‘다른 브라우저로 열기’를 누른 뒤 다시 눌러 주세요.',t:'사주의 2027년 시작(입춘) — 내 한 해 다시 보기',d:'사주는 입춘(2027년 2월 4일)부터 새해로 봐요. 내 2027 무료 화면: '},
 ja:{b:'📅 立春(2/4)をカレンダーに入れる',s:'四柱推命の2027年は2月4日の立春から始まります。その日に自分の一年を見直せるよう、カレンダーに入れておきましょう。',g:'Googleカレンダー',i:'スマホのカレンダー(.ics)',w:'Instagram・LINEの中ではカレンダーに保存できないことがあります。右上のメニューから「ブラウザで開く」を選んで、もう一度押してください。',t:'四柱推命の2027年スタート(立春)— 自分の一年を見直す',d:'四柱推命では立春(2027年2月4日)から新しい年です。あなたの2027年(無料)：'},
 en:{b:'📅 Add Feb 4 (Ipchun) to my calendar',s:'In saju, 2027 begins at Ipchun on 4 February. Save the date so you can come back and look at your year again.',g:'Google Calendar',i:'Phone calendar (.ics)',w:'Inside Instagram or other in-app browsers, saving to a calendar may be blocked. Open this page in your browser from the top-right menu, then tap again.',t:'Saju 2027 begins (Ipchun) — look at my year again',d:'Saju counts the new year from Ipchun, 4 Feb 2027. Your free 2027 page: '}}[L]||null;
if(!T)return;
function bc(p){try{var u='https://delo-reading.deloshopdelo.workers.dev/v?'+(navigator.webdriver?'w=1&':'')+'h='+encodeURIComponent(location.hostname)+'&p='+encodeURIComponent(p)+'&r=&u='+encodeURIComponent(REF);navigator.sendBeacon?navigator.sendBeacon(u):(new Image().src=u)}catch(e){}}
function add(){var o=document.getElementById('out');if(!o||o.hidden)return;var sh=o.querySelector('.share');if(!sh||sh.querySelector('.x1rm'))return;
 var url=location.origin+location.pathname+'?ref='+REF+'_ics',w=document.createElement('details');w.className='x1rm';
 w.style.cssText='margin-top:10px;border:1.5px solid rgba(240,194,122,.45);border-radius:16px;background:linear-gradient(180deg,#24202a,#141217);box-shadow:0 1px 0 rgba(255,255,255,.1) inset,0 8px 20px rgba(0,0,0,.45)';
 var s=document.createElement('summary');s.textContent=T.b;s.style.cssText='display:flex;align-items:center;justify-content:center;text-align:center;min-height:56px;padding:6px 14px;cursor:pointer;font-weight:800;font-size:16px;color:#f4ead8;list-style:none';
 var bx=document.createElement('div');bx.style.cssText='padding:0 14px 14px';var p=document.createElement('p');p.textContent=T.s;p.style.cssText='font-size:16px;color:#cfc3b0;margin:0 0 10px;line-height:1.6';
 var gq='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(T.t)+'&dates=20270204/20270205&details='+encodeURIComponent(T.d+url);
 var a1=document.createElement('a');a1.href=gq;a1.target='_blank';a1.rel='noopener';a1.textContent=T.g;
 var a2=document.createElement('a');a2.href='#';a2.textContent=T.i;
 [a1,a2].forEach(function(a){a.style.cssText='display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:8px;border-radius:12px;border:1px solid rgba(240,194,122,.5);color:#f0c27a;font-weight:700;font-size:16px;text-decoration:none'});
 a1.addEventListener('click',function(){bc(location.pathname+'remind-g')});
 a2.addEventListener('click',function(ev){ev.preventDefault();bc(location.pathname+'remind-ics');
  var z=function(x){return x.replace(/[\\,;]/g,function(c){return '\\'+c})},ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//sajudelo//x1//KO','BEGIN:VEVENT','UID:x1-ipchun-2027-'+Date.now()+'@sajudelo.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:20270204','DTEND;VALUE=DATE:20270205','SUMMARY:'+z(T.t),'DESCRIPTION:'+z(T.d+url),'URL:'+url,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+z(T.t),'TRIGGER:PT9H','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  var bl=new Blob([ics],{type:'text/calendar'}),h=URL.createObjectURL(bl),d=document.createElement('a');d.href=h;d.download='saju-2027-ipchun.ics';document.body.appendChild(d);d.click();d.remove();setTimeout(function(){URL.revokeObjectURL(h)},4000)});
 s.addEventListener('click',function(){if(!w.open)bc(location.pathname+'remind-open')});
 bx.appendChild(p);if(/Instagram|FBAN|FBAV|KAKAOTALK|NAVER|Line\/|Threads|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent)){var n=document.createElement('p');n.textContent=T.w;n.style.cssText='font-size:16px;color:#f0c27a;margin:0 0 6px;line-height:1.6';bx.appendChild(n)}bx.appendChild(a1);bx.appendChild(a2);w.appendChild(s);w.appendChild(bx);sh.appendChild(w)}
function start(){var o=document.getElementById('out');if(!o)return;add();new MutationObserver(add).observe(o,{attributes:true,childList:true})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
}catch(e){}})();
