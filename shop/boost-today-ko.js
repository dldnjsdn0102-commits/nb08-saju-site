/* 12/19 사장: 무료 오늘의 운세 결과 아래 상품 카드에 표지 그림(상점과 같은 그림)을 붙여 매대처럼 보이게. 카드 링크·문구는 그대로 */
(function () {
  var map = { '/ko/': 'spouse', '/ko/year/': 'year', '/ko/love/': 'love', '/ko/compat/': 'compat', '/ko/wealth/': 'wealth', '/ko/career/': 'career', '/ko/business/': 'business', '/ko/mbti/': 'mbti' };
  var st = document.createElement('style');
  st.textContent = '.bt-cov{display:block;width:calc(100% + 2px);height:150px;object-fit:cover;margin:-1px -1px 12px;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}';
  document.head.appendChild(st);
  function run() {
    document.querySelectorAll('a[href*="ref=today_card"]').forEach(function (a) {
      if (a.dataset.bt) return;
      var path; try { path = new URL(a.getAttribute('href'), location.href).pathname; } catch (e) { return; }
      var id = map[path]; if (!id || id === 'spouse') return; // 배우자 카드는 흐린 얼굴 그림이 이미 있음
      var card = a.closest('div,section,article') && a.querySelector('*') ? a : a;
      var img = document.createElement('img');
      img.className = 'bt-cov'; img.src = '/shop/cover/' + id + '.webp'; img.alt = ''; img.loading = 'lazy'; img.width = 640; img.height = 300;
      card.insertBefore(img, card.firstChild);
      a.dataset.bt = '1';
    });
  }
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  run();
})();
