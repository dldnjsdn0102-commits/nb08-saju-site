// 상점 메인 시험: node tests/test_shop.js [base] [shotdir]
// base 기본 http://127.0.0.1:8765 (python3 -m http.server 8765 로 저장소 루트를 띄움)
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const SHOT = process.argv[3] || '';
const only = (process.env.LANGS || 'ko,en,ja').split(',');
const PAGES = { ko: '/ko/shop/', en: '/', ja: '/ja/' };
// 언어별 화면에 나오면 안 되는 글자 (언어 전환 줄·고유명·가격 제외)
const ALLOW = { ko: /\b(MBTI|DELO)\b/g, en: /(?!)/g, ja: /Red Thread/g };
const BAD = { ko: /[A-Za-z\u3040-\u30ff]/, en: /[\uac00-\ud7a3\u3040-\u30ff\u4e00-\u9fff]/, ja: /[\uac00-\ud7a3]|[A-Za-z]/ };
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  for (const lang of only) {
    for (const w of [390, 1440]) {
      const pg = await b.newPage({ viewport: { width: w, height: 900 } });
      const errs = []; pg.on('pageerror', e => errs.push(String(e)));
      const r = await pg.goto(BASE + PAGES[lang], { waitUntil: 'networkidle' });
      ok(r.status() === 200, `${lang} ${w} 200`);
      await pg.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } });
      await pg.waitForLoadState('networkidle');
      const m = await pg.evaluate(() => {
        const s = document.querySelector('.shp'); const out = { small: [], tiny: [], broken: [], hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
        s.querySelectorAll('*').forEach(e => { if (!e.offsetParent && e.tagName !== 'BODY') return; const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (own && parseFloat(getComputedStyle(e).fontSize) < 16) out.small.push(e.className + ':' + e.textContent.trim().slice(0, 20)); });
        s.querySelectorAll('a,button').forEach(e => { const h = e.getBoundingClientRect().height; if (e.offsetParent && h < 44) out.tiny.push(e.textContent.trim().slice(0, 20) + ':' + h); });
        document.querySelectorAll('img').forEach(i => { if (i.complete && i.naturalWidth === 0) out.broken.push(i.src); });
        const c = s.cloneNode(true); c.querySelectorAll('.shp-langs').forEach(x => x.remove()); out.text = c.textContent;
        out.links = [...s.querySelectorAll('a[href]')].map(a => a.getAttribute('href'));
        out.cards = s.querySelectorAll('a.shp-card').length; out.soon = s.querySelectorAll('.shp-card.is-soon').length;
        out.soonLinks = s.querySelectorAll('.is-soon a, a.is-soon').length;
        return out;
      });
      ok(errs.length === 0, `${lang} ${w} pageerror 0 ${errs.join(' | ')}`);
      ok(m.small.length === 0, `${lang} ${w} 글자 16px 이상 ${m.small.slice(0, 5)}`);
      ok(m.tiny.length === 0, `${lang} ${w} 누르는 곳 44px 이상 ${m.tiny.slice(0, 5)}`);
      ok(m.broken.length === 0, `${lang} ${w} 깨진 그림 0 ${m.broken}`);
      ok(!m.hscroll, `${lang} ${w} 가로 스크롤 없음`);
      ok(m.soonLinks === 0, `${lang} ${w} 곧 열려요 카드 링크 없음 (soon ${m.soon})`);
      const txt = m.text.replace(ALLOW[lang], ''); const bad = txt.match(new RegExp(BAD[lang].source, 'g'));
      ok(!bad, `${lang} ${w} 다른 언어 글자 0 ${bad ? bad.slice(0, 10).join('') : ''}`);
      ok(m.links.every(h => h.includes('ref=' + lang + '_shop') || /\/x\/1-[a-z0-9-]+\/\?ref=x1_/.test(h) || /^(\/(ko\/shop\/|#readings|ja\/#shop)|#picks)$/.test(h)), `${lang} ${w} 링크 ref=${lang}_shop`);
      if (lang === 'ko') { const t = await pg.evaluate(() => { const cards = [...document.querySelectorAll('.sk-pick, .sk-grid .shp-card.has-try')]; const n = document.querySelectorAll('.sk-grid .shp-card:not(.is-soon):not(.sk-bundle)').length; return { n, withTry: cards.filter(c => c.matches('.sk-grid *') ).length, picks: document.querySelectorAll('.sk-pick .sk-try').length, nested: document.querySelectorAll('a a').length, toPicks: !!document.getElementById('picks') }; }); ok(t.withTry === t.n && t.picks >= 3 && t.nested === 0 && t.toPicks, `ko ${w} 카드마다 무료 단계 버튼(${t.withTry}/${t.n})·중첩 링크 0·#picks`); }
      if (w === 390) {
        // 모든 링크 200
        for (const h of [...new Set(m.links)]) { const u = new URL(h, BASE + PAGES[lang]); u.hash = ''; const rr = await pg.request.get(u.toString()); ok(rr.status() === 200, `${lang} 링크 200 ${h} (${rr.status()})`); }
        // 필터
        const vis = async () => pg.evaluate(() => [...document.querySelectorAll('.shp-card')].filter(c => !c.hidden).length);
        const all = await vis(); await pg.click('.shp-chip[data-f=love]'); const love = await vis(); await pg.click('.shp-chip[data-f=all]');
        ok(love > 0 && love < all && (await vis()) === all, `${lang} 고민 필터 (전체 ${all} → 연애 ${love})`);
      }
      if (SHOT) await pg.screenshot({ path: `${SHOT}/shop-${lang}-${w}.png`, fullPage: true });
      await pg.close();
    }
  }
  // 기존 페이지 링크·ref 유지
  const pg = await b.newPage();
  if (only.includes('ko')) for (const p of ['/ko/', '/ko/today/', '/ko/year/', '/ko/love/', '/ko/compat/', '/ko/mbti/', '/ko/wealth/', '/ko/career/', '/ko/business/']) {
    const errs = []; pg.removeAllListeners('pageerror'); pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto(BASE + p, { waitUntil: 'load' });
    const h = await pg.evaluate(() => { const a = document.querySelector('a.ko-shopbar'); return a && a.getBoundingClientRect().top < 10 && a.getBoundingClientRect().height >= 44 ? a.getAttribute('href') : null; });
    ok(h === '/ko/shop/?ref=ko_topbar' && !errs.length, `${p} 맨 위 전체 상품 보기 버튼·pageerror 0`);
  }
  if (only.includes('ko')) { await pg.goto(BASE + '/ko/'); ok(await pg.evaluate(() => ['/ko/year/?ref=ko_order', '/ko/compat/?ref=ko_order', '/ko/info/'].every(h => document.querySelector(`a[href="${h}"]`)) && !!document.querySelector('#f #go')), '/ko/ 기존 링크·결제 폼 유지'); }
  if (only.includes('en')) { await pg.goto(BASE + '/'); ok(await pg.evaluate(() => document.title.startsWith('Korean Saju Reading in plain English') && !!document.getElementById('readings') && ['order.html#love', 'order.html#wealth', 'order.html#career', 'order.html#glance', 'order.html#compat', 'order.html#pick3', '#readings'].every(h => document.querySelector(`a[href="${h}"]`)) && !!document.querySelector('a.shp-card[data-id=spouse]')), '/ 제목·#readings·기존 앵커 유지 + Future Partner 카드'); }
  if (only.includes('ja')) { await pg.goto(BASE + '/ja/'); ok(await pg.evaluate(() => ['/ja/spouse/?ref=ja-home', '/ja/order.html#year', '/ja/free/day-animal/?ref=ja-home', '/ja/tokushoho/'].every(h => document.querySelector(`a[href="${h}"]`)) && [...document.querySelectorAll('[data-ab=year]')].every(e => /¥1,[49]80/.test(e.textContent)) && document.querySelectorAll('[data-ab=year]').length >= 2), '/ja/ 기존 링크·특상법·年運 가격 A/B 유지'); }
  await b.close();
  console.log(fail ? `FAILED ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
