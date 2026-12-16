/* Red Thread 9:16 공유 카드 (12/16 사장). window.RTCard.make(opts) → Promise<Blob>, RTCard.share(blob, name, text, url, btn) */
(function () {
  var W = 1080, H = 1920;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, text, x, y, maxW, lh, maxLines) {
    var cjk = /[぀-ヿ一-鿿가-힯]/.test(text), parts = cjk ? text.split('') : text.split(' '), line = '', n = 0;
    for (var i = 0; i < parts.length; i++) {
      var t = line + (line && !cjk ? ' ' : '') + parts[i];
      if (cjk && /^[。、」』）！？…ー]/.test(parts[i])) { line = t; continue; }
      if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); y += lh; n++; line = parts[i]; if (maxLines && n >= maxLines) return y; }
      else line = t;
    }
    if (line) { c.fillText(line, x, y); y += lh; }
    return y;
  }
  function make(o) {
    var serif = o.lang === 'ja' ? "'Noto Serif JP','Hiragino Mincho ProN',serif" : "'Noto Serif',Georgia,serif";
    var sans = o.lang === 'ja' ? "'Noto Sans JP','Hiragino Sans',sans-serif" : "Manrope,'Helvetica Neue',sans-serif";
    return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16100f'); g.addColorStop(.55, '#0d0e11'); g.addColorStop(1, '#0b1514'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      var rg = c.createRadialGradient(W * .8, 420, 40, W * .8, 420, 760); rg.addColorStop(0, 'rgba(200,50,40,.42)'); rg.addColorStop(1, 'rgba(200,50,40,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
      var tg = c.createRadialGradient(80, H - 200, 20, 80, H - 200, 700); tg.addColorStop(0, 'rgba(42,111,104,.35)'); tg.addColorStop(1, 'rgba(42,111,104,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, H);
      // 큰 한자 워터마크
      c.fillStyle = 'rgba(226,184,102,.07)'; c.font = '600 620px ' + serif; c.textAlign = 'right'; c.fillText(o.mark || '運', W + 40, H - 120); c.textAlign = 'left';
      // 브랜드
      c.fillStyle = '#c83228'; rr(c, 80, 96, 300, 72, 14); c.fill(); c.fillStyle = '#ffe8e5'; c.font = '800 34px ' + sans; c.fillText('RED THREAD', 112, 145);
      c.fillStyle = '#cfc5b4'; c.font = '700 34px ' + sans; c.textAlign = 'right'; c.fillText(o.date || '', W - 80, 145); c.textAlign = 'left';
      // 제목
      c.fillStyle = '#f2e8d5'; c.font = '600 96px ' + serif; var y = wrap(c, o.title, 80, 330, W - 160, 112, 3);
      if (o.sub) { c.fillStyle = '#cfc5b4'; c.font = '700 40px ' + sans; y = wrap(c, o.sub, 80, y + 18, W - 160, 56, 3); }
      if (o.big) { // 큰 점수 링
        var cx = W / 2, cy = y + 300, r = 230; c.lineWidth = 40; c.strokeStyle = 'rgba(242,232,213,.1)'; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
        var gg = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gg.addColorStop(0, '#ffe6b0'); gg.addColorStop(1, '#c9953f'); c.strokeStyle = gg; c.lineCap = 'round';
        c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o.big.value / 100); c.stroke();
        c.fillStyle = '#f2e8d5'; c.textAlign = 'center'; c.font = '800 190px ' + sans; c.fillText(String(o.big.value), cx, cy + 62);
        c.fillStyle = '#e2b866'; c.font = '800 40px ' + sans; c.fillText(o.big.label, cx, cy + 130); c.textAlign = 'left';
        y = cy + r + 110;
        if (o.big.type) { c.fillStyle = '#f2e8d5'; c.font = '600 70px ' + serif; c.textAlign = 'center'; y = wrap(c, o.big.type, cx, y, W - 160, 84, 2); c.textAlign = 'left'; }
        if (o.big.line) { c.fillStyle = '#cfc5b4'; c.font = '700 40px ' + sans; c.textAlign = 'center'; y = wrap(c, o.big.line, cx, y + 10, W - 200, 56, 3); c.textAlign = 'left'; }
      }
      if (o.rows) { // 점수 줄
        y += 40;
        o.rows.forEach(function (row) {
          c.fillStyle = 'rgba(242,232,213,.06)'; rr(c, 80, y, W - 160, 200, 32); c.fill();
          c.strokeStyle = 'rgba(242,232,213,.12)'; c.lineWidth = 2; rr(c, 80, y, W - 160, 200, 32); c.stroke();
          var cx = 190, cy = y + 100; c.lineWidth = 16; c.strokeStyle = 'rgba(242,232,213,.12)'; c.beginPath(); c.arc(cx, cy, 64, 0, Math.PI * 2); c.stroke();
          c.strokeStyle = row.color; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * row.score / 100); c.stroke();
          c.fillStyle = '#f2e8d5'; c.textAlign = 'center'; c.font = '800 52px ' + sans; c.fillText(String(row.score), cx, cy + 18); c.textAlign = 'left';
          c.fillStyle = '#f2e8d5'; c.font = '800 50px ' + sans; c.fillText(row.label, 300, y + 88);
          c.fillStyle = row.color; c.font = '700 38px ' + sans; c.fillText(row.hint || '', 300, y + 146);
          y += 228;
        });
      }
      // 아래 CTA
      c.fillStyle = '#e0473b'; rr(c, 80, H - 300, W - 160, 132, 66); c.fill();
      c.fillStyle = '#fff4ee'; c.textAlign = 'center'; c.font = '800 46px ' + sans; c.fillText(o.cta || 'Free at sajudelo.com/today', W / 2, H - 218);
      c.fillStyle = '#a59c8e'; c.font = '700 32px ' + sans; c.fillText(o.foot || '', W / 2, H - 100); c.textAlign = 'left';
      return new Promise(function (res) { cv.toBlob(res, 'image/png'); });
    });
  }
  function share(blob, name, text, url, btn, done) {
    var file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], text: text + ' ' + url }).catch(function () {});
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 800);
    try { var p = navigator.clipboard && navigator.clipboard.writeText(text + ' ' + url); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    if (btn && done) btn.textContent = done;
  }
  window.RTCard = { make: make, share: share };
})();
