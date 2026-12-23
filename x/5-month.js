/* 세일즈 실험 5 공용(chemi KO·valentine EN·JA) — 무료 결과에 '2027년 둘이 가까워지기 쉬운 달' 1개만 보여 줌(12/24 실험5).
   경쟁 서비스(ゲッターズ飯田 相性診断 무료판의 '出会い時期' 맛보기)를 옮김: 무료는 한 달만, 나머지 달은 유료 궁합 리포트(잠긴 '2027' 줄 그대로).
   계산: 2027년 2월(寅月)~12월(子月) 각 달의 지지와 두 사람 일지(日支)의 관계 — 六合 +2, 三合 +1, 冲 −2. 가장 높은 달(같으면 두 일지로 정한 하나 — 순서 바꿔도 같음).
   페이지 show()가 window.X5PAIR={a:A.b,b:B.b}(0=子…11=亥)를 남기면, 결과의 잠긴 '2027' 줄 바로 위에 무료 줄 1개를 넣음. 서버로 보내는 것 없음. */
(function(){
  var L=(document.documentElement.lang||'en').slice(0,2);
  // 달 지지(0=子): 2월 寅(2) … 11월 亥(11), 12월 子(0)
  var MON=[[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],[11,11],[12,0]];
  var LIU={0:1,1:0,2:11,11:2,3:10,10:3,4:9,9:4,5:8,8:5,6:7,7:6};
  function rel(m,x){if(LIU[x]===m)return 2;if((x+6)%12===m)return -2;if(x!==m&&x%4===m%4)return 1;return 0}
  function best(a,b){var bs=-99,tie=[];for(var i=0;i<MON.length;i++){var s=rel(MON[i][1],a)+rel(MON[i][1],b);if(s>bs){bs=s;tie=[MON[i][0]]}else if(s===bs)tie.push(MON[i][0])}if(!tie.length)return null;var lo=Math.min(a,b),hi=Math.max(a,b);return tie[(lo*5+hi*7)%tie.length]}  // 같은 점수 달이 여럿이면 두 사람 일지로 정한 하나(보낸 사람·받은 사람 같은 답)
  var EN=['','January','February','March','April','May','June','July','August','September','October','November','December'];
  function txt(m){
    if(L==='ko')return['2027 좋은 달','둘이 가까워지기 쉬운 달은 <b style="color:inherit">'+m+'월 무렵</b>이에요. 태어난 날 글자만으로 본 맛보기 — 나머지 달은 리포트에서.'];
    if(L==='ja')return['2027年 近づく月','ふたりが近づきやすいのは<b style="color:inherit">'+m+'月ごろ</b>。生まれた日の干支だけで見た目安です'+(window.X5JA&&window.X5JA.year===false?'。':' — ほかの月は鑑定で。')];
    return['2027 best month','Your easiest month to grow closer: <b style="color:inherit">around '+EN[m]+'</b>. A taste from your day pillars only — the other months are in the full reading.']}
  function add(){var P=window.X5PAIR,out=document.getElementById('out');if(!P||!out||out.hidden||document.getElementById('x5m'))return;
    var lk=[].slice.call(out.querySelectorAll('li.lk')).filter(function(li){var b=li.querySelector('b');return b&&/2027/.test(b.textContent)})[0];if(!lk)return;
    var m=best(P.a,P.b);if(!m)return;var t=txt(m);var li=document.createElement('li');li.id='x5m';li.innerHTML='<b>'+t[0]+'</b><span>'+t[1]+'</span>';
    lk.parentNode.insertBefore(li,lk)}
  function start(){var out=document.getElementById('out');if(!out)return;new MutationObserver(add).observe(out,{childList:true,attributes:true,attributeFilter:['hidden']});add()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.X5M={best:best,rel:rel};
})();
