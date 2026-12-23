/* 붉은실 상점 매대 — 고민 필터 (세 언어 공통) */
(function () {
  document.querySelectorAll('.shp').forEach(function (s) {
    var chips = s.querySelectorAll('.shp-chip'), cards = s.querySelectorAll('.shp-card');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-f');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        cards.forEach(function (k) { k.hidden = !(f === 'all' || (' ' + k.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') > -1); });
      });
    });
  });
})();
/* 12/20 행 491: 한국어 상점 무료 단계 버튼 클릭 집계 (/out/ko-shop-try-<상품>) */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.sk-try'); if (!a) return;
  try { var u = 'https://delo-reading.deloshopdelo.workers.dev/v?'+(navigator.webdriver?'w=1&':'')+'h=' + encodeURIComponent(location.hostname) + '&p=' + encodeURIComponent('/out/ko-shop-try-' + (a.getAttribute('data-try') || 'x')) + '&r=' + encodeURIComponent(document.referrer || '') + '&u=' + encodeURIComponent(window.DREF || ''); navigator.sendBeacon ? navigator.sendBeacon(u) : (new Image().src = u); } catch (x) {}
}, true);
