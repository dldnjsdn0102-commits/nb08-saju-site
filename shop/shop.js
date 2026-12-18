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
