/* 세일즈 실험 1 — 들어온 길별 '도착 세션' 세기 (12/24). /v/sum의 utm은 이벤트마다(쪽 보기·미리보기·결제 버튼) 더해져 사람 수가 아니라서,
   실험 페이지에 처음 도착할 때 한 번만(같은 탭 세션당 1회) '/x/1-…/land/<ref>'를 보낸다. 쿠키·IP 없음, u 비움(utm 칸을 늘리지 않음). */
(function(){try{
var p=location.pathname.replace(/index\.html$/,'');if(!/^\/x\/1-[a-z0-9-]+\//.test(p))return;
var k='x1land:'+p;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
var q=new URLSearchParams(location.search);
var r=String(q.get('ref')||q.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,40)||'direct';
var u='https://delo-reading.deloshopdelo.workers.dev/v?'+(navigator.webdriver?'w=1&':'')+'h='+encodeURIComponent(location.hostname)+'&p='+encodeURIComponent(p+'land/'+r)+'&r='+encodeURIComponent(document.referrer||'')+'&u=';
navigator.sendBeacon?navigator.sendBeacon(u):(new Image().src=u);
}catch(e){}})();
