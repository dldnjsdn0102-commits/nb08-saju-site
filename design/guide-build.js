// NB08 guide-build.js v0.4 (2026-12-12 40회차: 기본 주소 https://sajudelo.com/ + 옛 github.io 주소 남으면 실패) / v0.3 (12/11 29회차: KNOWN_PAGES) / v0.2 (12/11 28회차: meta description 따옴표) / v0.1 (12/11 24회차) — B 작업의 영문 검색 페이지(seo/page-NN.html)를 공개 판매 사이트 묶음의 guide/<slug>/ 로 합친다.
// site-build.js 다음에 같은 OUT에 실행. 그 뒤 python3 rt-patch.py dist (Red Thread). 올리기·공개는 하지 않는다(파일 생성+검사만).
// 사용: SEO_DIR=<seo 폴더> OUT=dist SITE_URL=https://sajudelo.com/ [GUIDES=02,03,…] node guide-build.js
// GUIDES: 이번에 올릴 페이지 번호(상시 허용 ① 주 20쪽 한도 — 21쪽 이상이면 실패). 빼둔 페이지로 가는 링크는 글자만 남김(나중 주에 다시 빌드하면 링크가 살아남).
// 하는 일: ① 초안 배너·DRAFT 주석 제거 ② 주소: target query 첫 검색어 → slug(guide/<slug>/), 겹치면 -NN ③ page-NN.html 상호 링크 → ../<slug>/
//   ④ '무료 미니 리포트' 자리(data-slot=free-mini-report) → ../../order.html#free, 브랜드 → ../../ ⑤ canonical·og·favicon·결말 아래 유료 리포트 링크
//   ⑥ guide/index.html(모음) ⑦ sitemap.xml에 guide 추가, index.html 꼬리말에 'Free guides' 링크 ⑧ 검사(초안 문구·없는 링크·고지·canonical·중복 slug·옛 주소) 실패 시 exit 1
'use strict';
const fs = require('fs'); const path = require('path');
const SEO = process.env.SEO_DIR || 'seo'; const OUT = process.env.OUT || 'dist';
const SITE = (process.env.SITE_URL || 'https://sajudelo.com/').replace(/\/?$/, '/');
const OLD_HOST = 'dldnjsdn0102-commits.github.io';
const wr = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const dec = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 7).join('-');

function run() {
  const errs = []; const must = (c, m) => { if (!c) errs.push(m); };
  const allFiles = fs.readdirSync(SEO).filter(f => /^page-\d+\.html$/.test(f)).sort();
  const pick = (process.env.GUIDES || '').split(',').map(x => x.trim()).filter(Boolean).map(x => `page-${x.padStart(2, '0')}.html`);
  const files = pick.length ? allFiles.filter(f => pick.includes(f)) : allFiles;
  for (const f of pick) if (!allFiles.includes(f)) errs.push('GUIDES에 있는데 파일 없음: ' + f);
  if (files.length > Number(process.env.MAX_PAGES || 20)) { console.error(`한 번에 ${files.length}쪽 — 상시 허용 주 ${process.env.MAX_PAGES || 20}쪽 초과. GUIDES로 고를 것`); process.exit(1); }
  if (!files.length) { console.error('SEO_DIR에 page-NN.html 없음: ' + SEO); process.exit(1); }
  const pages = []; const used = new Set();
  for (const f of files) {
    let t = fs.readFileSync(path.join(SEO, f), 'utf8');
    // v0.2: content="… "four pillars" …" 처럼 설명 안에 곧은따옴표가 있으면 설명이 잘림 → 한 줄 안의 '">'까지를 설명으로 보고 따옴표를 &quot;로
    t = t.replace(/<meta name="description" content="([^\n]*?)">/, (m, c) => c.includes('"') ? `<meta name="description" content="${c.replace(/"/g, '&quot;')}">` : m);
    const nn = f.match(/\d+/)[0];
    const q = (t.match(/<!--\s*target query:\s*([^/|]+?)\s*(?:\/|\|)/) || [])[1] || '';
    let slug = slugify(q) || 'page-' + nn; if (used.has(slug)) slug += '-' + nn; used.add(slug);
    const title = dec((t.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
    const desc = dec((t.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
    const h1 = ((t.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || title).replace(/<[^>]+>/g, '');  // h1은 HTML 그대로(이스케이프된 상태)라 dec 후 esc
    must(desc && /<meta name="description" content="[^"]*">/.test(t), `${f}: meta description 없음 또는 형식 오류(설명이 잘림)`);
    pages.push({ f, nn, slug, title, desc, h1, t });
  }
  const bySrc = Object.fromEntries(pages.map(p => [p.f, p.slug])); const held = [];
  // KNOWN_PAGES: 프로젝트에는 있지만 SEO_DIR에 내려받지 않은 페이지 번호(예 21,22,…,50) — 이들로 가는 링크도 '빼둔 페이지'로 보고 글자만 남김
  const known = new Set([...allFiles, ...(process.env.KNOWN_PAGES || '').split(',').map(x => x.trim()).filter(Boolean).map(x => `page-${x.padStart(2, '0')}.html`)]);
  for (const p of pages) {
    const url = `${SITE}guide/${p.slug}/`;
    let t = p.t;
    t = t.replace(/<div class="draft">[\s\S]*?<\/div>\n?/, '');
    t = t.replace(/<!--\s*target query:[\s\S]*?-->\n?/, '');
    t = t.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', m => m + `\n<link rel="canonical" href="${url}">\n<link rel="icon" href="../../favicon.svg" type="image/svg+xml">\n` +
      `<meta property="og:type" content="article"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}img/mockup.webp">\n<meta name="twitter:card" content="summary_large_image">`);
    t = t.replace(/href="(page-\d+\.html)(#[^"]*)?"/g, (m, src, h) => bySrc[src] ? `href="../${bySrc[src]}/${h || ''}"` : m); // 속성 순서가 다른 링크(남으면 검사에서 실패)
    t = t.replace(/<a class="brand" href="#">/, '<a class="brand" href="../../">');
    t = t.replace(/href="#free-mini-report" data-slot="free-mini-report"/g, 'href="../../order.html#free"');
    t = t.replace(/<a href="(page-\d+\.html)(#[^"]*)?">([\s\S]*?)<\/a>/g, (m, src, h, txt) => bySrc[src] ? `<a href="../${bySrc[src]}/${h || ''}">${txt}</a>` : known.has(src) ? (held.push(`${p.f}→${src}`), txt.replace(/\s*→\s*$/, '')) : (errs.push(`${p.f}: 없는 내부 링크 ${src}`), m));
    t = t.replace(/(<div class="end" id="free-mini-report">[\s\S]*?<\/a>)(<\/div>)/, '$1<p style="margin:14px 0 0;font-size:16px;text-align:center"><a href="../../" style="color:#e2c27f">Or see the full 28-page reading →</a></p>$2');
    t = t.replace(/<footer>([\s\S]*?)<\/footer>/, '<footer>$1<br><a href="../" style="color:inherit">All guides</a> · <a href="../../policy.html" style="color:inherit">Refunds &amp; privacy</a></footer>');
    wr(`guide/${p.slug}/index.html`, t); p.out = t;
  }
  // 모음 페이지
  const list = pages.map(p => `<li><a href="${p.slug}/"><b>${esc(dec(p.h1))}</b></a><span>${esc(p.desc)}</span></li>`).join('\n');
  wr('guide/index.html', `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Korean Saju guides — Four Pillars explained in plain English</title>
<meta name="description" content="Free plain-English guides to Korean Saju (Four Pillars): Day Masters, five elements, hidden stems, luck pillars and the 2027 year.">
<link rel="canonical" href="${SITE}guide/"><link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Inter:wght@400;600&display=swap">
<style>body{margin:0;background:#f1ebdf;color:#221c2e;font:18px/1.6 Inter,system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:26px 18px 40px;background:#fbf7ef;min-height:100vh}
h1{font:600 40px/1.1 'Cormorant Garamond',Georgia,serif;margin:8px 0 10px}.k{font-size:14px;letter-spacing:.16em;text-transform:uppercase;color:#9a7631;font-weight:600;text-decoration:none}
ul{list-style:none;padding:0;margin:18px 0}li{background:#fff;border:1px solid #e6dfd2;border-radius:14px;padding:14px 16px;margin:10px 0;box-shadow:0 6px 18px rgba(45,38,64,.08)}
li a{color:#221c2e;text-decoration:none;font-size:19px}li span{display:block;color:#5f5869;font-size:16px;margin-top:4px}
.cta{display:block;text-align:center;padding:14px;border-radius:12px;background:linear-gradient(180deg,#e2c27f,#c9a35a);color:#241d31;font-weight:700;text-decoration:none;box-shadow:0 5px 0 #9c7b3a}
footer{font-size:15px;color:#7d7385;text-align:center;margin-top:26px}footer a{color:inherit}</style></head>
<body><main><a class="k" href="../">← Korean Saju Reading</a><h1>Korean Saju guides</h1><p>Short, plain-English explanations of how a Saju chart works. Every example chart is calculated, not made up.</p>
<a class="cta" href="../order.html#free">See your own chart — free 1-page preview</a>
<ul>
${list}
</ul>
<footer>For reflection and entertainment only — not a prediction and not medical, legal or financial advice.<br><a href="../policy.html">Refunds &amp; privacy</a></footer></main><script src="https://sajudelo.com/v.js" defer></script>
</body></html>`);
  // sitemap·홈 꼬리말
  const smP = path.join(OUT, 'sitemap.xml');
  let sm = fs.existsSync(smP) ? fs.readFileSync(smP, 'utf8') : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n`;
  sm = sm.replace(/<url><loc>[^<]*\/guide\/[^<]*<\/loc><\/url>\n?/g, '');
  sm = sm.replace('</urlset>', [`${SITE}guide/`, ...pages.map(p => `${SITE}guide/${p.slug}/`)].map(u => `<url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>');
  wr('sitemap.xml', sm);
  const ixP = path.join(OUT, 'index.html');
  if (fs.existsSync(ixP)) { let ix = fs.readFileSync(ixP, 'utf8'); if (!ix.includes('href="guide/"')) ix = ix.replace(/(<a href="policy\.html"[^>]*>Refunds &amp; privacy<\/a>)/, '<a href="guide/" style="color:inherit">Free guides</a> · $1'); wr('index.html', ix); }
  // 검사
  const all = [...pages.map(p => [`guide/${p.slug}/index.html`, p.out]), ['guide/index.html', fs.readFileSync(path.join(OUT, 'guide/index.html'), 'utf8')]];
  if (!SITE.includes(OLD_HOST)) all.push(['sitemap.xml', sm]);
  for (const [f, t] of all) {
    if (!SITE.includes(OLD_HOST)) must(!t.includes(OLD_HOST), f + ': 옛 주소(github.io) 남음 — seo 초안 속 절대 주소 확인');
    if (f === 'sitemap.xml') continue;
    must(!/Private draft|DRAFT NB08|not published|placeholder|data-slot=/i.test(t), f + ': 초안 문구 남음');
    must(/reflection and entertainment/i.test(t), f + ': 고지 문구 없음');
    must(/<link rel="canonical"/.test(t), f + ': canonical 없음');
    must(!/noindex/.test(t), f + ': noindex 남음');
    must(!/href="#"/.test(t), f + ': 빈 링크 #');
    const dir = path.dirname(path.join(OUT, f));
    for (const [, u] of t.matchAll(/(?:src|href)="([^"#:?]+)(?:[?#][^"]*)?"/g)) {
      if (/^(https?|mailto|data):/.test(u)) continue;
      let p = path.resolve(dir, u); if (u.endsWith('/') || fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      if (!fs.existsSync(p)) errs.push(`${f}: 없는 파일 ${u}`);
    }
  }
  if (errs.length) { console.error('guide 검사 실패:\n- ' + errs.join('\n- ')); process.exit(1); }
  if (held.length) console.log(`참고: 이번에 빼둔 페이지로 가는 링크 ${held.length}개는 글자만 남김`);
  console.log(`OK guide: ${pages.length}쪽 + 모음 1쪽 → ${OUT}/guide/ (sitemap ${pages.length + 1}줄 추가, 주소 ${SITE})\n` + pages.map(p => `  ${p.f} → guide/${p.slug}/`).join('\n'));
}
if (require.main === module) run();
module.exports = { run };
