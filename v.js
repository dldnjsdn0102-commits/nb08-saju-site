/* DELO visit counter — free, no cookies, no IP stored. Counts page views and clicks to the shop. */
(function(){try{
var W='https://delo-reading.deloshopdelo.workers.dev/v',L=location,q=new URLSearchParams(L.search);
function send(p){var u=W+'?h='+encodeURIComponent(L.hostname)+'&p='+encodeURIComponent(p)+'&r='+encodeURIComponent(document.referrer||'')+'&u='+encodeURIComponent(q.get('utm_source')||q.get('ref')||'');
if(navigator.sendBeacon)navigator.sendBeacon(u);else{var i=new Image();i.src=u;}}
send(L.pathname);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h;try{h=new URL(a.href,L.href)}catch(x){return}
if(/gumroad\.com|etsy\.com/.test(h.hostname))send('/out/'+h.hostname.replace(/^www\./,'')+h.pathname.slice(0,60));},true);
}catch(e){}})();
