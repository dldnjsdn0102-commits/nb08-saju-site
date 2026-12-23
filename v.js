/* DELO visit counter — free, no cookies, no IP stored. Counts page views and clicks to the shop.
   board 294: the first ref of this visit (ref / utm_source) is kept in sessionStorage and added to shop links as ?ref=, so sales can be counted by source. */
(function(){try{
var W='https://delo-reading.deloshopdelo.workers.dev/v',L=location,q=new URLSearchParams(L.search);
var c=function(v){return String(v||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,40)};
var R=c(q.get('ref')||q.get('utm_source')),F=R;
try{var S=sessionStorage.getItem('dref');if(S)F=S;else if(R)sessionStorage.setItem('dref',R)}catch(x){}
window.DREF=F;
function send(p){var u=W+'?'+(navigator.webdriver?'w=1&':'')+'h='+encodeURIComponent(L.hostname)+'&p='+encodeURIComponent(p)+'&r='+encodeURIComponent(document.referrer||'')+'&u='+encodeURIComponent(F||'');
if(navigator.sendBeacon)navigator.sendBeacon(u);else{var i=new Image();i.src=u;}}
send(L.pathname);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h;try{h=new URL(a.href,L.href)}catch(x){return}
if(/gumroad\.com|etsy\.com/.test(h.hostname)){send('/out/'+h.hostname.replace(/^www\./,'')+h.pathname.slice(0,60));
if(F&&/gumroad\.com$/.test(h.hostname)&&!h.searchParams.has('ref')){h.searchParams.set('ref',F);a.href=h.href}}},true);
}catch(e){}})();
