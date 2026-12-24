// NB08 site-build.js v0.3 (2026-12-12 41회차: 홈 <head>에 Pinterest 소유권 확인 메타 p:domain_verify 자동 삽입 — 빠지면 Pinterest 사이트 확인이 풀림, 없으면 실패) / v0.2 (2026-12-12 40회차: 기본 주소 https://sajudelo.com/ + CNAME 자동 작성 + 옛 github.io 주소 남으면 실패) / v0.1 (2026-12-11 23회차) — 비공개 시제품(아티팩트 파일)을 공개 판매 사이트 묶음(nb08-saju-site, GitHub Pages)으로 바꾸고 배포 전 검사.
// ※ 12/12 현재 공개본은 Red Thread(rt-patch v1.1) 적용본 — 다시 빌드하면 반드시 python3 rt-patch.py dist 를 이어서 실행(안 하면 옛 디자인으로 돌아감).
// 사용: SRC=<아티팩트 파일 폴더> OUT=dist PRICE=19 SITE_URL=https://sajudelo.com/ \
//       CHECKOUT_URL=https://deloshop.gumroad.com/l/korean-saju-reading SUPPORT=deloshopdelo@gmail.com node site-build.js
// 필요한 SRC 파일: sales.html, order.html, nb08mini.js, cities.js, miniluxe.js, mini-a.html, img/l-a1·a2·a3·a5·a6.jpg, img/mockup.webp
// 결과: index.html(판매), order.html(주문서, noindex), policy.html(환불·개인정보·문의), sample.html(무료 미리보기 예시, noindex),
//       robots.txt, sitemap.xml, favicon.svg, .nojekyll, CNAME(github.io가 아닌 주소일 때) + 자산. 검사 실패 시 exit 1.
'use strict';
const fs = require('fs'); const path = require('path');
const SRC = process.env.SRC || '.'; const OUT = process.env.OUT || 'dist';
const PRICE = String(process.env.PRICE || '19').replace(/[^0-9.]/g, '');
const SITE = (process.env.SITE_URL || 'https://sajudelo.com/').replace(/\/?$/, '/');
const OLD_HOST = 'dldnjsdn0102-commits.github.io';
const CHECKOUT = process.env.CHECKOUT_URL || '';
const SUPPORT = process.env.SUPPORT || 'deloshopdelo@gmail.com';
const P_VERIFY = (process.env.P_DOMAIN_VERIFY || '920bd59ded5610a1a7d83072deaae386').replace(/[^0-9a-f]/gi, ''); // Pinterest 사이트 확인(12/12 14:48, 델로 비즈니스 계정)
const P_META = `<meta name="p:domain_verify" content="${P_VERIFY}"/>`;
const ASSETS = ['nb08mini.js', 'cities.js', 'miniluxe.js', 'img/l-a1.jpg', 'img/l-a2.jpg', 'img/l-a3.jpg', 'img/l-a5.jpg', 'img/l-a6.jpg', 'img/mockup.webp'];
const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const wr = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const errs = []; const must = (c, m) => { if (!c) errs.push(m); };

const FAV = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#221c2e"/><g fill="none" stroke-width="7"><circle cx="32" cy="32" r="18" stroke="#2f7d4f" stroke-dasharray="22.6 90.5"/><circle cx="32" cy="32" r="18" stroke="#c8452f" stroke-dasharray="0 22.6 22.6 67.9"/><circle cx="32" cy="32" r="18" stroke="#a8782a" stroke-dasharray="0 45.2 22.6 45.3"/><circle cx="32" cy="32" r="18" stroke="#9aa3ad" stroke-dasharray="0 67.8 22.6 22.7"/><circle cx="32" cy="32" r="18" stroke="#24508f" stroke-dasharray="0 90.4 22.7 0"/></g><circle cx="32" cy="32" r="30" fill="none" stroke="#b8903a" stroke-width="2"/></svg>`;
const DESC = 'A 28-page personal Korean Saju (Four Pillars) reading in plain English, calculated from your exact birth time and place: your eight characters, five-element balance, ten-year cycles and 2027 month by month. PDF + phone version.';
const head = (title, desc, url, noindex) => `<title>${title}</title>\n<meta name="description" content="${desc}">\n<link rel="canonical" href="${url}">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n` +
  `<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}img/mockup.webp">\n<meta name="twitter:card" content="summary_large_image">` + (noindex ? '\n<meta name="robots" content="noindex">' : '');
const FOOT = `<footer style="text-align:center;font:15px/1.6 Inter,system-ui,sans-serif;color:#7d7385;padding:22px 16px 32px">DELO · Korean Saju Reading · For reflection and entertainment only — not a prediction and not medical, legal or financial advice.<br><a href="policy.html" style="color:inherit">Refunds &amp; privacy</a> · <a href="mailto:${SUPPORT}" style="color:inherit">${SUPPORT}</a></footer>`;

// 1) 판매 페이지
let s = rd('sales.html');
s = s.replace(/<div class="draft">[\s\S]*?<\/div>\n?/, '');
s = s.replace(/<title>[^<]*<\/title>/, '').replace(/<meta name="claude:search"[^>]*>\n?/, '');
s = s.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', m => m + '\n' + head('Korean Saju Reading — your Four Pillars in plain English (28-page PDF)', DESC, SITE));
if (P_VERIFY && !s.includes('p:domain_verify')) s = s.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', m => m + '\n' + P_META);
s = s.replace(/\$29/g, '$' + PRICE);
s = s.replace(/<footer>[\s\S]*?<\/footer>/, FOOT);
wr('index.html', s);

// 2) 주문서
let o = rd('order.html');
o = o.replace(/<p class="proto">[\s\S]*?<\/p>\n?/, '');
o = o.replace(/<title>[^<]*<\/title>/, '').replace(/<meta name="claude:search"[^>]*>\n?/, '');
o = o.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', m => m + '\n' + head('Your birth details — Korean Saju Reading', DESC, SITE + 'order.html', true));
o = o.replace("const CHECKOUT_URL=''", `const CHECKOUT_URL='${CHECKOUT.replace(/'/g, '')}'`);
o = o.replace('</main>', '</main>' + FOOT);
o = o.replace("'Prototype: checkout is not connected yet. Order code that would carry over: '+code", `'Checkout could not open. Please email ${SUPPORT} and we will help.'`);
wr('order.html', o);

// 3) 무료 미리보기 예시(정적)
let m = rd('mini-a.html').replace('<head>', '<head><meta name="robots" content="noindex"><link rel="icon" href="favicon.svg" type="image/svg+xml">');
wr('sample.html', m);
s = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8').replace(/href="mini-a\.html"/g, 'href="sample.html"'); wr('index.html', s);

// 4) 정책 페이지
wr('policy.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head('Refunds, privacy & contact — Korean Saju Reading', 'Refund, regeneration and privacy policy for the Korean Saju Reading PDF by DELO.', SITE + 'policy.html')}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Inter:wght@400;600&display=swap">
<style>body{margin:0;background:#f1ebdf;color:#221c2e;font:18px/1.65 Inter,system-ui,sans-serif}main{max-width:720px;margin:0 auto;padding:28px 20px;background:#fbf7ef;min-height:100vh}
h1,h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600}h1{font-size:40px;line-height:1.1;margin:8px 0 12px}h2{font-size:27px;margin:28px 0 6px}a{color:#7a5a1f}.k{font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:#9a7631;font-weight:600}</style></head>
<body><main><a class="k" href="./">← Korean Saju Reading</a><h1>Refunds, privacy &amp; contact</h1>
<h2>Refunds</h2><p>Each reading is made from your own birth details and delivered right away, so we can't refund it once it has been delivered. If your reading never arrives or isn't what the page described, email us and we'll refund you in full. Payment is handled by Gumroad, so the refund goes back to the card or PayPal you used. If the law where you live gives you a right to cancel a digital purchase (for example in the EU or Brazil), that right still applies. Orders placed before 24 December 2026 keep the 7-day refund they were bought under.</p>
<h2>Wrong details? Free regeneration</h2><p>If your birth date, time or city was entered wrongly, reply to your delivery email with the right details and we will make a new reading for free. If you did not know your birth time and find it later, you can do the same within 30 days.</p>
<h2>Privacy</h2><p>The order form on this site does not send anything to us by itself. When you continue to checkout, your first name, birth date, birth time and birthplace time zone are passed to Gumroad as part of your order. We use them only to calculate and send your reading. We do not sell or share them, and we do not keep birth details in our code or files after your reading is delivered, apart from Gumroad's own order record. Payment details are handled by Gumroad and never reach us.</p>
<h2>What this reading is</h2><p>Saju is a traditional Korean way of describing a birth moment. Your reading is for reflection and entertainment. It is not a prediction, and it is not medical, legal, financial or psychological advice.</p>
<h2>Contact</h2><p>Email <a href="mailto:${SUPPORT}">${SUPPORT}</a>. We reply within 24 hours.</p>
<p style="font-size:15px;color:#6f6676">Seller: DELO (sole proprietorship, Republic of Korea). Sales are processed by Gumroad as merchant of record.</p></main><script src="https://sajudelo.com/v.js" defer></script>
</body></html>`);

// 5) 기타
wr('favicon.svg', FAV); wr('.nojekyll', '');
const host = new URL(SITE).host;
if (!/\.github\.io$/.test(host)) wr('CNAME', host + '\n'); // v0.2: 사용자 도메인 유지(없으면 Pages가 도메인 연결을 풂)
wr('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
wr('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'policy.html'].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
for (const a of ASSETS) { const p = path.join(OUT, a); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(SRC, a), p); }

// 6) 검사
const pages = ['index.html', 'order.html', 'policy.html', 'sample.html'];
for (const f of pages) {
  const t = fs.readFileSync(path.join(OUT, f), 'utf8');
  must(!/Private draft|Prototype|not connected|example\.invalid|claude:search|will be listed here/i.test(t), f + ': 초안 문구 남음');
  for (const [, u] of t.matchAll(/(?:src|href)="([^"#:?]+)(?:[?#][^"]*)?"/g)) if (!/^(https?|mailto|data):/.test(u) && u !== './' && !fs.existsSync(path.join(OUT, u))) errs.push(`${f}: 없는 파일 ${u}`);
  if (f !== 'sample.html') must(/<link rel="canonical"/.test(t), f + ': canonical 없음');
  must(/reflection and entertainment/i.test(t), f + ': 고지 문구 없음');
  if (!SITE.includes(OLD_HOST)) must(!t.includes(OLD_HOST), f + ': 옛 주소(github.io) 남음');
}
if (!SITE.includes(OLD_HOST)) for (const f of ['robots.txt', 'sitemap.xml']) must(!fs.readFileSync(path.join(OUT, f), 'utf8').includes(OLD_HOST), f + ': 옛 주소 남음');
const oi = fs.readFileSync(path.join(OUT, 'order.html'), 'utf8');
must(/const CHECKOUT_URL='https:\/\/[^']+'/.test(oi), 'order.html: CHECKOUT_URL 비어 있음');
must(/noindex/.test(oi), 'order.html: noindex 없음');
const ix = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
must(ix.includes('$' + PRICE) && !/\$\d/.test(ix.split('$' + PRICE).join('')), 'index.html: 가격 표기 불일치');
must(!/noindex/.test(ix), 'index.html: noindex 남음');
if (P_VERIFY) must(ix.includes(P_META), 'index.html: Pinterest 확인 메타(p:domain_verify) 없음');
if (errs.length) { console.error('검사 실패:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log(`OK: ${OUT} — 페이지 ${pages.length}개 + 자산 ${ASSETS.length}개, 가격 $${PRICE}, 주소 ${SITE}, checkout ${CHECKOUT}`);
