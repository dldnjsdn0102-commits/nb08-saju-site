/* 12/19 사장: 한국어 상품 페이지 구매 전환 보강 — 표지 그림·믿을 이유·하단 고정 구매 바.
   주문 폼·결제 코드(#f, #go, 결제 스크립트)는 건드리지 않는다. 화면에 요소만 덧붙인다. */
(function () {
  var map = { '/ko/': 'spouse', '/ko/year/': 'year', '/ko/love/': 'love', '/ko/compat/': 'compat', '/ko/wealth/': 'wealth', '/ko/career/': 'career', '/ko/business/': 'business', '/ko/mbti/': 'mbti' };
  var path = location.pathname.replace(/index\.html$/, '');
  var id = map[path];
  var form = document.getElementById('f'), go = document.getElementById('go'), h1 = document.querySelector('h1');
  if (!id || !form || !go || !h1) return;
  var css = document.createElement('style');
  css.textContent =
    '.bk-cover{display:block;width:100%!important;height:200px!important;max-width:none;object-fit:cover;border-radius:20px;margin:6px 0 16px;box-shadow:0 14px 30px rgba(0,0,0,.5);border:1px solid rgba(242,232,213,.14)}' +
    '.bk-trust{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;list-style:none;margin:0 0 18px;padding:0}' +
    '.bk-trust li{display:grid;gap:2px;padding:12px 8px;border-radius:14px;background:rgba(242,232,213,.06);border:1px solid rgba(242,232,213,.14);text-align:center}' +
    '.bk-trust b{font-size:16px;color:#f4ead8;word-break:keep-all}.bk-trust span{font-size:16px;line-height:1.35;color:#b9ad9a;word-break:keep-all}' +
    /* 12/24 한국어점검: 320px 폰에서 세 칸이 88px로 좁아 '무료로/다시/만들어/드려요'처럼 낱말마다 줄이 바뀜 → 좁은 화면은 한 줄씩 */
    '@media (max-width:374px){.bk-trust{grid-template-columns:1fr;gap:6px}.bk-trust li{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 8px;padding:10px 12px}}' +
    '.bk-start{font-size:20px;font-weight:800;color:#f4ead8;margin:22px 0 4px}.bk-start-sub{font-size:16px;color:#b9ad9a;margin:0 0 14px;word-break:keep-all}' +
    '.bk-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;align-items:center;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:rgba(12,12,16,.94);backdrop-filter:blur(8px);border-top:1px solid rgba(242,232,213,.16);transform:translateY(110%);transition:transform .25s ease}' +
    '.bk-bar.on{transform:none}.bk-bar .p{font-size:20px;font-weight:800;color:#fff;white-space:nowrap}' +
    '.bk-bar a{flex:1;display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:14px;font-size:18px;font-weight:800;color:#fff;text-decoration:none;background:linear-gradient(180deg,#e0574b,#c63a2f 60%,#a9261e);box-shadow:0 3px 0 #6d1712}' +
    '@media(min-width:720px){.bk-bar{justify-content:center}.bk-bar a{flex:0 0 340px}}';
  document.head.appendChild(css);
  // 1) 표지 그림: 제목 바로 위
  var img = document.createElement('img');
  img.className = 'bk-cover'; img.src = '/shop/cover/' + id + '.webp'; img.alt = ''; img.width = 640; img.height = 360; img.decoding = 'async';
  h1.parentNode.insertBefore(img, h1);
  // 2) 믿을 이유 + 입력 시작 안내: 폼 바로 위
  var trust = document.createElement('ul');
  trust.className = 'bk-trust';
  /* 12/24 한국어점검: 미래 배우자·신년운세는 주문서 안내(#msg)·안내 페이지에 '얼굴 그림은 늦어도 당일'이 있는데 믿음 칸만 '보통 몇 분'이라 얼굴도 몇 분 안에 오는 줄 알 수 있었음 → 같은 약속을 칸에도 */
  var faceDay = id === 'spouse' || id === 'year';
  trust.innerHTML = '<li><b>보통 몇 분</b><span>메일로 결과 도착</span>' + (faceDay ? '<span>얼굴 그림은 당일</span>' : '') + '</li><li><b>잘못 넣었다면</b><span>무료로 다시 만들어 드려요</span></li><li><b>시각 몰라도</b><span>아는 만큼 읽어 드려요</span></li>';
  var start = document.createElement('div');
  start.innerHTML = '<p class="bk-start">1분이면 끝나요</p><p class="bk-start-sub">' + (id === 'compat' ? '두 사람의 생년월일과 ' : '생년월일·') + '이메일·휴대폰 번호를 넣으면 돼요.</p>'; // 12/24 한국어점검: 궁합은 상대 생일도 넣으니 '두 사람의 생년월일'
  /* 12/24 한국어점검: 사주 MBTI처럼 무료 결과를 본 뒤에야 주문 폼이 열리는 페이지(form hidden)는
     '이메일·휴대폰 번호를 넣으면 돼요' 안내가 무료 버튼 바로 밑에 떠서 무료인데도 번호가 필요한 것처럼 보였고,
     하단 바 '내 결과 받기'를 눌러도 숨은 폼으로는 움직이지 않았음 → 안내는 폼 안(구성 상자 뒤)에, 바는 맨 위 입력칸으로. */
  var gated = form.hidden;
  if (gated) {
    start.innerHTML = '<p class="bk-start">1분이면 끝나요</p><p class="bk-start-sub">이메일·휴대폰 번호만 넣으면 돼요.</p>';
    var anchor = form.querySelector('.f') || form.firstChild;
    form.insertBefore(trust, anchor); form.insertBefore(start, anchor);
  } else {
    form.parentNode.insertBefore(trust, form);
    form.parentNode.insertBefore(start, form);
  }
  // 3) 하단 고정 구매 바: 제목을 지나면 보이고, 폼(결제 버튼)이 화면에 보이면 숨김
  var priceEl = document.querySelector('.price');
  var price = priceEl ? priceEl.textContent.trim() : '';
  var bar = document.createElement('div');
  bar.className = 'bk-bar';
  bar.innerHTML = (price ? '<span class="p">' + price + '</span>' : '') + '<a href="#f">내 결과 받기</a>';
  document.body.appendChild(bar);
  // 12/24 한국어점검: 첫 화면 '2027 신년운세도 같이 받기 +5,000원'을 고르면 본문 가격은 14,900원으로 바뀌는데 하단 바는 9,900원 그대로였던 것 → 본문 가격을 따라감
  if (priceEl && window.MutationObserver) new MutationObserver(function () { var p = bar.querySelector('.p'); if (p) p.textContent = priceEl.textContent.trim(); }).observe(priceEl, { childList: true, characterData: true, subtree: true });
  bar.querySelector('a').addEventListener('click', function (e) {
    e.preventDefault();
    var tgt = form.hidden ? (document.getElementById('nm') || h1).closest('.f') || h1 : form;
    tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var first = tgt.matches('input,select') ? tgt : tgt.querySelector('input,select'); if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (x) {} }, 500);
    try { var u = 'https://delo-reading.deloshopdelo.workers.dev/v?'+(navigator.webdriver?'w=1&':'')+'h=' + encodeURIComponent(location.hostname) + '&p=' + encodeURIComponent('/out/ko-bar-' + id) + '&r=' + encodeURIComponent(document.referrer || '') + '&u=' + encodeURIComponent(window.DREF || ''); navigator.sendBeacon ? navigator.sendBeacon(u) : (new Image().src = u); } catch (x) {}
  });
  var goSeen = false;
  function upd() { bar.classList.toggle('on', window.scrollY > 240 && !goSeen); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { goSeen = es[0].isIntersecting; upd(); }).observe(go);
  window.addEventListener('scroll', upd, { passive: true });
  document.body.style.paddingBottom = '84px';
})();
