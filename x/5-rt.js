/* 세일즈 실험 5 공용 — 무료 테스트 생일 이어 쓰기(rt_today, 오늘의 운세·실험1 페이지와 같은 저장값, 보드 613 주문서 미리 채우기와 같은 형식 {y,m,d,g,late}).
   - 들어올 때: 내 생일 칸(#bd 또는 #b1)이 견본값 그대로일 때만 저장된 생일로 바꿈(초대 링크 등으로 이미 바뀐 칸은 건드리지 않음).
   - 결과 볼 때(#go·#solo): 저장값이 없고, 견본값이 아니고, 1930~2012 범위일 때만 한 번 저장. 상대 생일(#b2)은 저장하지 않음.
   - <script ... data-nosave>: 채우기만 하고 저장하지 않음(설날 카드처럼 가족 생일을 넣을 수 있는 쪽).
   - 궁합 결제 버튼(#buy → /ko/compat/ 또는 #compat)·선물하기 링크(/x/5-gift/, 이름만이라도)를 누를 때: 상대 생일(#b2)이 견본이 아니면 생일도, sessionStorage 'x5_pair'({n1,n2,b2})에 이 탭 동안만 둠 — 주문서 미리 채우기 패치(tools/x5/patch_ko_prefill.py)가 읽음.
   - 서버로 보내는 것 없음. 이 브라우저 안에만 남음. */
(function(){
  var cs=document.currentScript,NOSAVE=!!(cs&&cs.hasAttribute('data-nosave'));
  function pad(n){return String(n).padStart(2,'0')}
  function el(){return document.getElementById('bd')||document.getElementById('b1')}
  function ok(s){return !!s&&s.y>=1930&&s.y<=2012&&s.m>=1&&s.m<=12&&s.d>=1&&s.d<=31&&!(s.y===1995&&s.m===1&&s.d===1)}
  function fill(){try{
    var i=el();if(!i||i.value!==i.defaultValue)return;
    var s=JSON.parse(localStorage.getItem('rt_today')||'null');if(!ok(s))return;
    var v=s.y+'-'+pad(s.m)+'-'+pad(s.d);i.value=v;if(i.value!==v){i.value=i.defaultValue;return}
    var l=document.getElementById('late');if(s.late&&l&&l.type==='checkbox')l.checked=true;
  }catch(_){}}
  function save(){try{
    if(NOSAVE||localStorage.getItem('rt_today'))return;
    var i=el();if(!i||i.value===i.defaultValue)return;
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(i.value);if(!m)return;
    var s={y:+m[1],m:+m[2],d:+m[3]};if(!ok(s))return;
    var l=document.getElementById('late');s.g=null;s.late=!!(l&&l.type==='checkbox'&&l.checked);
    localStorage.setItem('rt_today',JSON.stringify(s));
  }catch(_){}}
  function pair(a){try{var h=a.getAttribute('href')||'',gift=h.indexOf('/x/5-gift/')>=0;if(!gift&&h.indexOf('/ko/compat/')<0&&h.indexOf('#compat')<0)return;
    var b=document.getElementById('b2'),n1=document.getElementById('n1'),n2=document.getElementById('n2');if(!b)return;
    var ok2=b.value!==b.defaultValue&&/^\d{4}-\d{2}-\d{2}$/.test(b.value);if(!ok2&&!gift)return;
    var o={n1:n1?n1.value.slice(0,24):'',n2:n2?n2.value.slice(0,24):'',b2:ok2?b.value:''};if(gift&&!o.n1&&!o.n2&&!o.b2)return;
    sessionStorage.setItem('x5_pair',JSON.stringify(o))}catch(_){}}
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#go,#solo');if(t)save();var a=e.target&&e.target.closest&&e.target.closest('a#buy,a[href*="/x/5-gift/"]');if(a)pair(a)},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(fill,0)});else setTimeout(fill,0);
})();
