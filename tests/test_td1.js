// td1 검사: node test_td1.js <사이트 루트> <캡처 폴더>  — 무작위 생일 N명 × 영·일, 390·360·1440
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = process.argv[2], out = process.argv[3] || '.', N = +(process.env.N || 40);
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); fs.createReadStream(f).pipe(r); }).listen(8099);
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
(async () => {
  const b = await chromium.launch(); let fail = 0, cards = 0;
  for (const [lang, url] of [['en', '/today/?ref=test'], ['ja', '/ja/today/?ref=test']]) {
    for (const vw of [390, 360, 1440]) {
      const ctx = await b.newContext({ viewport: { width: vw, height: 900 }, acceptDownloads: true });
      const pg = await ctx.newPage(); const beacons = []; const errs = [];
      pg.on('pageerror', e => errs.push(e.message));
      await ctx.route('**/*', r => { const u = r.request().url();
        if (u.includes('workers.dev')) { beacons.push(u); return r.fulfill({ status: 204, body: '' }); }
        if (u.startsWith('https://sajudelo.com/')) { const f = path.join(root, new URL(u).pathname); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); }
        if (u.startsWith('http://localhost') || u.includes('fonts.g')) return r.continue(); return r.abort(); });
      const n = vw === 390 ? N : 3;
      for (let i = 0; i < n; i++) {
        await pg.goto('http://localhost:8099' + url); await pg.evaluate(() => localStorage.clear());
        await pg.goto('http://localhost:8099' + url);
        const y = String(1950 + rnd(56)), m = String(1 + rnd(12)), d = String(1 + rnd(28));
        await pg.selectOption('#y', y); await pg.selectOption('#m', m); await pg.selectOption('#d', d);
        await pg.click(rnd(2) ? '[data-g=F]' : '[data-g=M]'); await pg.click('#f button[type=submit]'); await pg.waitForSelector('#out:not([hidden])', { timeout: 15000 }); await pg.waitForTimeout(400);
        const dl = pg.waitForEvent('download', { timeout: 15000 });
        await pg.click('#shr'); const D = await dl; const fp = path.join(out, `card-${lang}-${vw}-${i}.png`); await D.saveAs(fp); cards++;
        const sz = fs.statSync(fp).size; if (sz < 50000) { fail++; console.log('작은 PNG', fp, sz); }
        const chk = await pg.evaluate(() => { const bad = [...document.querySelectorAll('body *')].filter(e => e.offsetParent && e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 14).length;
          return { over: document.documentElement.scrollWidth > innerWidth + 1, undef: /undefined|NaN/.test(document.body.innerText), bad }; });
        if (chk.over || chk.undef) { fail++; console.log('화면 문제', lang, vw, y, m, d, chk); }
        if (i === 0) await pg.screenshot({ path: path.join(out, `page-${lang}-${vw}.png`), fullPage: false });
      }
      const sh = beacons.filter(u => u.includes('p=%2Fshare%2F') || u.includes('p=/share/'));
      if (sh.length !== n || !sh.every(u => u.includes('u=test'))) { fail++; console.log('공유 집계 이상', lang, vw, sh.length, n, sh[0]); }
      if (errs.length) { fail++; console.log('pageerror', lang, vw, errs.slice(0, 3)); }
      await ctx.close();
    }
  }
  // 무료 카드 → /today/ 링크
  for (const f of ['day-animal', 'five-elements', 'love-style']) { const s = fs.readFileSync(path.join(root, 'free', f, 'index.html'), 'utf8');
    if (!s.includes('/today/?ref=free-' + f)) { fail++; console.log('무료 카드 링크 없음', f); } }
  console.log(fail ? 'FAIL ' + fail : 'ALL PASS', '카드', cards); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
