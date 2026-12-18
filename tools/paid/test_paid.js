// 12/18 카드 412 ①: 한국어 결제 완료 화면 — 결제 확인 → 만드는 중 → 완성 링크 '바로 열기'. 결제 서버는 가짜(route), 시계는 빨리 감기. node tools/paid/test_paid.js
'use strict'; const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'ko', 'paid', 'index.html'), 'utf8');
const L = 'https://delo-reading.deloshopdelo.workers.dev/r/' + 'A'.repeat(32);
let ok = 0, bad = 0; const t = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
async function scene(b, seq, o = 'abc123') {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); let n = 0; const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.clock.install();
  await p.route('https://sajudelo.com/**', r => r.fulfill({ contentType: 'text/html', body: html }));
  await p.route('https://maeumscore-pay.deloshopdelo.workers.dev/**', r => { const j = seq(n++, new URL(r.request().url())); return j ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(j) }) : r.abort(); });
  await p.goto('https://sajudelo.com/ko/paid/?o=' + o);
  return { p, calls: () => n, errs };
}
(async () => {
  const b = await chromium.launch();
  // 1) 결제 확인 → 만드는 중 → 세 번째 조회에 링크
  let s = await scene(b, (i, u) => (u.searchParams.get('o') === 'abc123' ? (i < 1 ? { ok: true, paid: false } : i < 3 ? { ok: true, paid: true, plan: 'year_ko', token: 'x' } : { ok: true, paid: true, plan: 'year_ko', token: 'x', link: L }) : null));
  await s.p.clock.runFor(4000); await s.p.waitForTimeout(100);
  t(await s.p.textContent('#h') === '결제 완료! 결과를 만들고 있어요', '만드는 중 제목');
  t(await s.p.isVisible('#w') && !(await s.p.isVisible('#go')), '만드는 중 표시·버튼 숨김');
  t(await s.p.textContent('#k') === '붉은실 · 2027 신년운세', '상품명 표시');
  for (let k = 0; k < 3; k++) { await s.p.clock.runFor(10000); await s.p.waitForTimeout(50); }
  t(await s.p.isVisible('#go') && await s.p.getAttribute('#ga', 'href') === L, '완성 → 바로 열기 ' + await s.p.textContent('#h'));
  t(await s.p.textContent('#h') === '리포트가 완성됐어요!' && !(await s.p.isVisible('#w')), '완성 제목');
  const bx = await s.p.locator('#ga').boundingBox(); t(bx.height >= 44 && bx.width <= 390, '버튼 44px 이상 ' + JSON.stringify(bx));
  const fs16 = await s.p.evaluate(() => [...document.querySelectorAll('p,li')].filter(e => e.offsetParent).map(e => parseFloat(getComputedStyle(e).fontSize)).filter(x => x < 16).length); t(fs16 === 0, '본문 16px 이상');
  t(await s.p.evaluate(() => document.documentElement.scrollWidth <= 390), '가로 넘침 없음');
  t(await s.p.evaluate(() => localStorage.getItem('rt_ko_o')) === 'abc123', '주문 번호 저장');
  await s.p.screenshot({ path: path.join(require('os').tmpdir(), 'paid-done.png') }); t(!s.errs.length, 'pageerror 0 ' + s.errs); await s.p.close();
  // 2) 이미 완성된 주문 다시 열기 → 바로 버튼
  s = await scene(b, () => ({ ok: true, paid: true, plan: 'compat_ko', token: 'x', link: L }));
  await s.p.waitForTimeout(150); t(await s.p.isVisible('#go') && await s.p.textContent('#k') === '붉은실 · 궁합', '다시 열면 바로 버튼'); await s.p.close();
  // 3) 결제 확인 안 됨(30초) → 늦어짐 안내, 버튼 없음
  s = await scene(b, () => ({ ok: true, paid: false })); for (let k = 0; k < 12; k++) { await s.p.clock.runFor(3000); await s.p.waitForTimeout(30); }
  t(await s.p.textContent('#h') === '결제 확인이 늦어지고 있어요' && !(await s.p.isVisible('#go')), '미확인 안내'); await s.p.close();
  // 4) 링크가 끝내 안 옴(약 25분) → 닫아도 된다는 안내, 조회 횟수 상한
  s = await scene(b, () => ({ ok: true, paid: true, plan: 'love_ko', token: 'x' }));
  for (let k = 0; k < 170; k++) { await s.p.clock.runFor(10000); await s.p.waitForTimeout(15); }
  t(/닫아도 괜찮아요/.test(await s.p.textContent('#wt')) && !(await s.p.isVisible('#go')), '오래 걸림 안내');
  t(s.calls() <= 101, '조회 상한 ' + s.calls()); await s.p.close();
  // 5) 결제 서버 연결 실패 → 깨지지 않음
  s = await scene(b, () => null); for (let k = 0; k < 12; k++) { await s.p.clock.runFor(3000); await s.p.waitForTimeout(30); }
  t(await s.p.textContent('#h') === '결제 확인이 늦어지고 있어요' && !s.errs.length, '서버 실패 안내'); await s.p.close();
  await b.close();
  console.log(`test_paid: ${ok}/${ok + bad}`); if (bad) process.exit(1);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
