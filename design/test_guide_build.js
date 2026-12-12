// NB08 test_guide_build.js v0.2(28회차: 설명 안 따옴표·설명 없음 시험 추가) / v0.1 — guide-build.js 자동 시험(가짜 seo 페이지 4개, 실제 B 페이지와 같은 뼈대). node test_guide_build.js
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execFileSync } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gb-')); const SEO = path.join(tmp, 'seo'); const OUT = path.join(tmp, 'dist');
fs.mkdirSync(SEO); fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
const page = (nn, q, title, links) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="Desc ${nn} &amp; more">
<!-- target query: ${q} / other query | DRAFT NB08-SEO-${nn} — private, not published -->
</head><body>
<div class="draft">Private draft NB08-SEO-${nn} — not published. Free-preview button is a placeholder.</div>
<header><div class="wrap"><a class="brand" href="#"><i aria-hidden="true"></i>DELO · Korean Saju</a><h1>H1 <b>${nn}</b></h1></div></header>
<div class="answer"><a class="cta" href="#free-mini-report" data-slot="free-mini-report">Get my free mini report<small>x</small></a><p class="note">For reflection and entertainment.</p></div>
<main>${links.map(l => `<a href="${l}">next →</a>`).join(' ')}
<div class="end" id="free-mini-report"><h2>See</h2><p>p</p>
<a class="cta" href="#free-mini-report" data-slot="free-mini-report">Get my free mini report</a></div></main>
<footer>DELO · Korean Saju · For reflection and entertainment only.</footer>
</body></html>
`;
fs.writeFileSync(path.join(SEO, 'page-02.html'), page('02', 'four pillars of destiny day master', 'Day Master', ['page-22.html', 'page-03.html#x']));
fs.writeFileSync(path.join(SEO, 'page-03.html'), page('03', 'missing element saju', 'Missing', ['page-02.html']));
fs.writeFileSync(path.join(SEO, 'page-22.html'), page('22', 'hidden stems saju', 'Hidden "stems"', ['page-03.html']));
fs.writeFileSync(path.join(SEO, 'page-23.html'), page('23', 'hidden stems saju', 'Dup slug', []));
fs.writeFileSync(path.join(SEO, 'notes.md'), 'ignore');
fs.writeFileSync(path.join(OUT, 'index.html'), '<footer><a href="policy.html" style="color:inherit">Refunds &amp; privacy</a></footer>');
for (const f of ['order.html', 'policy.html', 'favicon.svg', 'img/mockup.webp']) fs.writeFileSync(path.join(OUT, f), 'x');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>https://ex.test/</loc></url>\n</urlset>\n');
const env = { ...process.env, SEO_DIR: SEO, OUT, SITE_URL: 'https://ex.test' };
const gb = path.join(__dirname, 'guide-build.js');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const out1 = execFileSync('node', [gb], { env }).toString();
const rd = f => fs.readFileSync(path.join(OUT, f), 'utf8');
ok(/4쪽/.test(out1), '4쪽 처리');
ok(fs.existsSync(path.join(OUT, 'guide/four-pillars-of-destiny-day-master/index.html')), 'slug 02');
ok(fs.existsSync(path.join(OUT, 'guide/hidden-stems-saju/index.html')), 'slug 22');
ok(fs.existsSync(path.join(OUT, 'guide/hidden-stems-saju-23/index.html')), '중복 slug -NN');
const g2 = rd('guide/four-pillars-of-destiny-day-master/index.html');
ok(!/Private draft|DRAFT|data-slot/.test(g2), '초안 제거');
ok(g2.includes('href="../hidden-stems-saju/"') && g2.includes('href="../missing-element-saju/#x"'), '내부 링크 변환(해시 유지)');
ok((g2.match(/href="\.\.\/\.\.\/order\.html#free"/g) || []).length === 2, '무료 CTA 2곳');
ok(g2.includes('<a class="brand" href="../../">'), '브랜드 링크');
ok(g2.includes('<link rel="canonical" href="https://ex.test/guide/four-pillars-of-destiny-day-master/">'), 'canonical');
ok(g2.includes('full 28-page reading'), '유료 리포트 링크');
ok(g2.includes('All guides') && g2.includes('../../policy.html'), '꼬리말 링크');
ok(rd('guide/hidden-stems-saju/index.html').includes('og:title" content="Hidden &quot;stems&quot;"'), 'og 이스케이프');
const sm = rd('sitemap.xml');
ok((sm.match(/<url>/g) || []).length === 6, 'sitemap 1+5줄');
ok(rd('index.html').includes('href="guide/"'), '홈 꼬리말 Free guides');
ok(rd('guide/index.html').includes('hidden-stems-saju-23/'), '모음 페이지');
ok(rd('guide/index.html').includes('Desc 02 &amp; more') && !rd('guide/index.html').includes('&amp;amp;'), '설명 이중 이스케이프 없음');
execFileSync('node', [gb], { env });
ok((rd('sitemap.xml').match(/<url>/g) || []).length === 6, '재실행 sitemap 중복 없음');
ok((rd('index.html').match(/href="guide\/"/g) || []).length === 1, '재실행 홈 링크 1개');
const OUT2 = path.join(tmp, 'dist2'); fs.cpSync(OUT, OUT2, { recursive: true }); fs.rmSync(path.join(OUT2, 'guide'), { recursive: true });
execFileSync('node', [gb], { env: { ...env, OUT: OUT2, GUIDES: '2,22' } });
const h2 = fs.readFileSync(path.join(OUT2, 'guide/four-pillars-of-destiny-day-master/index.html'), 'utf8');
ok(h2.includes('href="../hidden-stems-saju/"') && !h2.includes('missing-element-saju') && !h2.includes('page-03'), 'GUIDES 선택: 빠진 링크 글자만');
ok(!fs.existsSync(path.join(OUT2, 'guide/missing-element-saju')), 'GUIDES 선택: 빠진 페이지 안 만듦');
let over = false; try { execFileSync('node', [gb], { env: { ...env, OUT: OUT2, MAX_PAGES: '3' }, stdio: 'pipe' }); } catch (e) { over = /초과/.test(e.stderr.toString()); }
ok(over, '주 한도 초과 → exit 1');
fs.writeFileSync(path.join(SEO, 'page-24.html'), page('24', 'luck pillars', 'Luck', ['page-99.html']));
let failed = false; try { execFileSync('node', [gb], { env, stdio: 'pipe' }); } catch (e) { failed = /page-99/.test(e.stderr.toString()); }
ok(failed, '없는 내부 링크 → exit 1');
fs.rmSync(path.join(SEO, 'page-24.html'));
const OUT3 = path.join(tmp, 'dist3'); fs.cpSync(OUT2, OUT3, { recursive: true }); fs.rmSync(path.join(OUT3, 'guide'), { recursive: true });
fs.writeFileSync(path.join(SEO, 'page-25.html'), page('25', 'saju meaning', 'Meaning', []).replace(/content="Desc 25 &amp; more"/, 'content="Saju means "four pillars": eight characters from your birth."'));
execFileSync('node', [gb], { env: { ...env, OUT: OUT3, GUIDES: '25' } });
const h3 = fs.readFileSync(path.join(OUT3, 'guide/saju-meaning/index.html'), 'utf8');
ok(h3.includes('og:description" content="Saju means &quot;four pillars&quot;: eight characters from your birth."'), '설명 안 따옴표 자동 고침(og)');
ok(fs.readFileSync(path.join(OUT3, 'guide/index.html'), 'utf8').includes('eight characters from your birth'), '설명 안 따옴표 자동 고침(모음)');
fs.writeFileSync(path.join(SEO, 'page-26.html'), page('26', 'no desc', 'NoDesc', []).replace(/<meta name="description"[^>]*>\n/, ''));
let nodesc = false; try { execFileSync('node', [gb], { env: { ...env, OUT: OUT3, GUIDES: '26' }, stdio: 'pipe' }); } catch (e) { nodesc = /description/.test(e.stderr.toString()); }
ok(nodesc, '설명 없음 → exit 1');
console.log(`test_guide_build: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
