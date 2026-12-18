// 12/18 카드 412 ②: 한국어 '내 리포트함'(/ko/my/) — 이메일 + 주문 번호로 산 리포트 다시 열기. 결제 서버는 가짜(route). node tools/my/test_my.js
'use strict'; const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'ko', 'my', 'index.html'), 'utf8');
const paid = fs.readFileSync(path.join(__dirname, '..', '..', 'ko', 'paid', 'index.html'), 'utf8');
const L = c => 'https://delo-reading.deloshopdelo.workers.dev/r/' + c.repeat(32);
let ok = 0, bad = 0; const t = (c, m) => { c ? ok++ : (bad++, console.log('FAIL', m)); };
async function scene(b, reply, url = '/ko/my/', pre) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [], bodies = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://sajudelo.com/**', r => r.fulfill({ contentType: 'text/html', body: /\/ko\/paid/.test(r.request().url()) ? paid : html }));
  await p.route('https://maeumscore-pay.deloshopdelo.workers.dev/**', r => { const req = r.request(); if (req.method() === 'POST') bodies.push(JSON.parse(req.postData())); const x = reply(req); return x ? r.fulfill({ status: x[0], contentType: 'application/json', body: JSON.stringify(x[1]) }) : r.abort(); });
  if (pre) { await p.goto('https://sajudelo.com/ko/'); await p.evaluate(pre); }
  await p.goto('https://sajudelo.com' + url); return { p, errs, bodies };
}
const go = async (p, em, no) => { await p.fill('#em', em); if (no !== undefined) await p.fill('#no', no); await p.click('#bt'); await p.waitForTimeout(150); };
(async () => {
  const b = await chromium.launch();
  // 1) 기기에 저장된 주문 번호 미리 채움 → 찾기 → 두 개(하나는 리포트함 묶음)
  let s = await scene(b, () => [200, { ok: true, items: [{ plan: 'wealth_ko', link: L('A'), at: Date.UTC(2026, 11, 18, 3), n: 1 }, { plan: 'spouse_ko', link: L('B'), at: Date.UTC(2026, 11, 17, 3), n: 2 }] }], '/ko/my/', () => localStorage.setItem('rt_ko_o', 'a1b2c3d4e5f6a1b2c3d4e5f6'));
  t(await s.p.inputValue('#no') === 'a1b2c3d4e5f6a1b2c3d4e5f6', '저장된 주문 번호 채움');
  await go(s.p, ' me@mail.com ');
  t(s.bodies.length === 1 && s.bodies[0].email === 'me@mail.com' && s.bodies[0].no === 'a1b2c3d4e5f6a1b2c3d4e5f6', '보낸 값 ' + JSON.stringify(s.bodies));
  const items = await s.p.$$eval('.it', e => e.map(x => [x.querySelector('b').textContent, x.querySelector('a').href, x.querySelector('.d').textContent]));
  t(items.length === 2 && items[0][0] === '재물운' && items[0][1] === L('A') && /2026\. 12\. 18\./.test(items[0][2]), '목록 1 ' + JSON.stringify(items));
  t(items[1] && items[1][0] === '리포트 2개 모음(리포트함)', '묶음 이름');
  t(await s.p.textContent('h2') === '리포트 2개', '제목');
  const sz = await s.p.$$eval('.it a,#bt,input', e => e.map(x => x.getBoundingClientRect().height)); t(sz.every(h => h >= 44), '버튼·칸 44px ' + sz);
  t(await s.p.evaluate(() => [...document.querySelectorAll('p,li,label,input,button,a.buy')].filter(e => e.offsetParent).every(e => parseFloat(getComputedStyle(e).fontSize) >= 16)), '글자 16px 이상');
  t(await s.p.evaluate(() => document.documentElement.scrollWidth <= 390), '가로 넘침 없음');
  t(!(await s.p.evaluate(() => JSON.stringify(localStorage))).includes('mail.com'), '이메일 기기 저장 안 함');
  await s.p.screenshot({ path: path.join(require('os').tmpdir(), 'my-list.png'), fullPage: true }); t(!s.errs.length, 'pageerror 0 ' + s.errs); await s.p.close();
  // 2) ?o= 주소로 채움 + 맞는 주문 없음
  s = await scene(b, () => [404, { ok: false, err: 'nomatch' }], '/ko/my/?o=12345');
  t(await s.p.inputValue('#no') === '12345', '?o 채움'); await go(s.p, 'me@mail.com');
  t(/찾지 못했어요/.test(await s.p.textContent('#er')) && await s.p.isVisible('#er') && !(await s.p.$('.it')), '없음 안내'); await s.p.close();
  // 3) 입력 확인(서버 안 부름)
  s = await scene(b, () => [200, { ok: true, items: [] }]); await go(s.p, 'bad', '12345'); t(/이메일/.test(await s.p.textContent('#er')) && !s.bodies.length, '메일 형식');
  await go(s.p, 'me@mail.com', '<x>'); t(/주문 번호/.test(await s.p.textContent('#er')) && !s.bodies.length, '번호 형식');
  await go(s.p, 'me@mail.com', '12345'); t(/아직 완성된 리포트가 없어요/.test(await s.p.textContent('h2')) && !(await s.p.isVisible('#er')), '완성 전 안내'); await s.p.close();
  // 4) 횟수 제한·연결 실패
  s = await scene(b, () => [429, { ok: false, err: 'limit' }]); await go(s.p, 'me@mail.com', '12345'); t(/횟수/.test(await s.p.textContent('#er')), '429 안내'); await s.p.close();
  s = await scene(b, () => null); await go(s.p, 'me@mail.com', '12345'); t(/불안정/.test(await s.p.textContent('#er')) && await s.p.textContent('#bt') === '리포트 찾기' && !s.errs.length, '연결 실패'); await s.p.close();
  // 5) 결제 완료 화면: 주문 번호 + 내 리포트함 링크
  s = await scene(b, () => [200, { ok: true, paid: true, plan: 'love_ko', token: 'x', link: L('C') }], '/ko/paid/?o=abc123');
  await s.p.waitForTimeout(200); t(await s.p.isVisible('#on') && await s.p.textContent('#onv') === 'abc123' && /\/ko\/my\/\?o=abc123$/.test(await s.p.getAttribute('#ml', 'href')), '완료 화면 주문 번호·리포트함 링크');
  t(await s.p.evaluate(() => document.documentElement.scrollWidth <= 390) && !s.errs.length, '완료 화면 넘침·오류 없음'); await s.p.close();
  await b.close(); console.log(`test_my: ${ok}/${ok + bad}`); if (bad) process.exit(1);
})().catch(e => { console.error('FAIL', e); process.exit(1); });
