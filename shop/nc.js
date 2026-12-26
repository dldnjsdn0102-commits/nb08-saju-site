/* 노코멘트에서 온 사람 화면(nc.css)과 짝. 노란 띠, 무료 맛보기 자리 올리기, 누른 수 세기. 주문 폼·결제 코드는 건드리지 않는다. */
(function () {
  var P = location.pathname.replace(/index\.html$/, ''), M = { '/ko/': ['spouse', '미래 배우자'], '/ko/love/': ['love', '연애운'], '/ko/compat/': ['compat', '궁합'], '/ko/career/': ['career', '직업운'], '/ko/wealth/': ['wealth', '재물운'], '/ko/year/': ['year', '2027 신년운세'], '/ko/today/': ['today', '오늘의 운세'], '/x/5-chemi/': ['chemi', '케미 점수'], '/ko/business/': ['business', '사업운'], '/ko/everything/': ['everything', '전체 운세 묶음'], '/ko/mbti/': ['mbti', '사주 MBTI'], '/ko/akyeon/': ['akyeon', '흑선의 인연 장부'], '/ko/luckcal/': ['luckcal', '행운 달력'], '/ko/shop/': ['shop', '전체 상품'], '/ko/info/': ['info', '사업자 정보·환불'], '/ko/paid/': ['paid', '결제 확인'], '/ko/my/': ['my', '내 리포트함'] }, m = M[P];
  if (!m) return;
  // 셈: 있는 방문 셈(/v)에 이름만 더한다. 넣은 내용은 보내지 않는다
  function hit(k) { try { var u = 'https://delo-reading.deloshopdelo.workers.dev/v?' + (navigator.webdriver ? 'w=1&' : '') + 'h=' + encodeURIComponent(location.hostname) + '&p=' + encodeURIComponent('/out/nc-' + m[0] + '-' + k) + '&r=' + encodeURIComponent(document.referrer || '') + '&u=' + encodeURIComponent(window.DREF || ''); navigator.sendBeacon ? navigator.sendBeacon(u) : (new Image().src = u); } catch (e) { } }
  var b = document.createElement('div'); b.className = 'ncb'; b.innerHTML = '<a href="https://saynocomment.com/b/test">← 노코멘트</a><span></span>'; b.lastChild.textContent = m[1]; if (m[0] === 'paid') b.firstChild.target = '_blank'; // 만드는 중인 화면을 닫지 않게
  var old = document.querySelector('.ko-shopbar'); if (old) old.replaceWith(b); else document.body.insertBefore(b, document.body.firstChild);
  var lead = document.querySelector('.in > .lead'), t = document.querySelector('.taste'), pv = document.getElementById('pvb');
  if (lead && t) { lead.after(t); t.addEventListener('click', function () { hit('taste'); }); }
  else if (lead && pv && m[0] === 'spouse') {
    // 미래 배우자는 내 생일을 넣어야 미리 보기가 나온다 → 그 칸으로 내려 준다
    var a = document.createElement('a'); a.className = 'ncfree'; a.href = '#f'; a.innerHTML = '무료로 먼저 보기 ↓<span>외모 인상·성격·처음 만나는 해를 결제 전에 보여 드려요.</span>'; lead.after(a);
    a.addEventListener('click', function (e) { e.preventDefault(); document.getElementById('f').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }
  if (pv) pv.addEventListener('click', function () { hit('taste'); });
  var go = document.getElementById('go'); if (go) go.addEventListener('click', function () { hit('go'); });
})();
