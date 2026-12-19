// 12/18 카드 412 ② 영·일: Gumroad '내 리포트함'(/my/, /ja/my/) — 이메일 + Gumroad 주문 번호. 결제 서버는 가짜(route). node tools/my/test_my_gr.js
'use strict'; const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const R = p => fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8');
const L = c => 'https://delo-reading.deloshopdelo.workers.dev/r/' + c.repeat(32);
let ok = 0, bad = 0; const t = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
async function scene(b, file, url, reply) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], bodies = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('https://sajudelo.com/**', r => /\/v\.js(\?|$)/.test(r.request().url()) ? r.fulfill({ contentType: 'application/javascript', body: '' }) : r.fulfill({ contentType: 'text/html', body: R(file) }));
  await p.route('https://maeumscore-pay.deloshopdelo.workers.dev/**', r => { const q = r.request(); bodies.push(JSON.parse(q.postData())); const x = reply(q); return x ? r.fulfill({ status: x[0], contentType: 'application/json', body: JSON.stringify(x[1]) }) : r.abort(); });
  await p.goto('https://sajudelo.com' + url); return { p, errs, bodies };
}
const go = async (p, em, no) => { await p.fill('#em', em); if (no !== undefined) await p.fill('#no', no); await p.click('#bt'); await p.waitForTimeout(150); };
const ITEMS = [{ plan: 'love', link: L('A'), at: Date.UTC(2026, 11, 18, 3), n: 1 }, { plan: 'year_ja', link: L('B'), at: Date.UTC(2026, 11, 17, 3), n: 1 }, { plan: 'wealth', link: L('C'), at: 0, n: 3 }];
(async () => {
  const b = await chromium.launch();
  for (const [file, url, lang, want] of [['my/index.html', '/my/?o=Ab3dEf-gh_IJ9kl==', 'en', ['Love Reading', '2027 Year Ahead', 'Your 3 readings (reading box)']], ['ja/my/index.html', '/ja/my/', 'ja', ['恋愛運', '2027年の年運', '鑑定書 3件のまとめ（ボックス）']]]) {
    let s = await scene(b, file, url, () => [200, { ok: true, items: ITEMS }]);
    t(await s.p.getAttribute('html', 'lang') === lang && (await s.p.content()).includes('noindex'), lang + ' lang·noindex');
    if (lang === 'en') t(await s.p.inputValue('#no') === 'Ab3dEf-gh_IJ9kl', 'en ?o= 채움(= 뗌)');
    await go(s.p, ' me@mail.com ', '#524459935');
    t(s.bodies.length === 1 && s.bodies[0].email === 'me@mail.com' && s.bodies[0].no === '524459935', lang + ' 보낸 값 ' + JSON.stringify(s.bodies));
    const items = await s.p.$$eval('.it', e => e.map(x => [x.querySelector('b').textContent, x.querySelector('a').href]));
    t(JSON.stringify(items.map(x => x[0])) === JSON.stringify(want) && items[0][1] === L('A'), lang + ' 목록 ' + JSON.stringify(items));
    const sz = await s.p.$$eval('.it a,#bt,input', e => e.map(x => x.getBoundingClientRect().height)); t(sz.every(h => h >= 44), lang + ' 44px ' + sz);
    t(await s.p.evaluate(() => [...document.querySelectorAll('p,li,label,input,button,a.buy')].filter(e => e.offsetParent).every(e => parseFloat(getComputedStyle(e).fontSize) >= 16)), lang + ' 글자 16px');
    t(await s.p.evaluate(() => document.documentElement.scrollWidth <= 390), lang + ' 가로 넘침 없음');
    t(!(await s.p.evaluate(() => JSON.stringify(localStorage))).includes('mail.com'), lang + ' 이메일 저장 안 함');
    t(!/[가-힣]/.test(await s.p.evaluate(() => document.body.innerText)), lang + ' 한국어 글자 없음');
    t(!s.errs.length, lang + ' pageerror ' + s.errs);
    await s.p.close();
    s = await scene(b, file, url, () => [404, { ok: false, err: 'nomatch' }]); await go(s.p, 'me@mail.com', '524459935'); t(!(await s.p.isHidden('#er')) && !(await s.p.$('.it')), lang + ' 못 찾음 안내'); await s.p.close();
    s = await scene(b, file, url, () => [429, { ok: false }]); await go(s.p, 'me@mail.com', '524459935'); t(/(tomorrow|明日)/.test(await s.p.textContent('#er')), lang + ' 하루 제한'); await s.p.close();
    s = await scene(b, file, url, () => [200, { ok: true, items: [] }]); await go(s.p, 'me@mail.com', '<bad>'); t(s.bodies.length === 0 && !(await s.p.isHidden('#er')), lang + ' 번호 형식 → 안 보냄'); await s.p.close();
  }
  await b.close(); console.log(`test_my_gr: ${ok}/${ok + bad}`); if (bad) process.exit(1);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
