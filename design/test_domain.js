// NB08 test_domain.js v0.2 (41회차: Pinterest 확인 메타) / v0.1 (12/12 40회차) — site-build v0.2·guide-build v0.4 도메인 전환(sajudelo.com) 시험. node test_domain.js
'use strict';
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execFileSync } = require('child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dom-')); const SRC = path.join(tmp, 'src'); const OUT = path.join(tmp, 'dist'); const SEO = path.join(tmp, 'seo');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
const w = (d, f, s) => { const p = path.join(d, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const V = '<meta name="viewport" content="width=device-width,initial-scale=1">';
w(SRC, 'sales.html', `<!DOCTYPE html><html><head>${V}<title>x</title></head><body><div class="draft">d</div><p>$29</p><a href="mini-a.html">s</a><footer>f</footer></body></html>`);
w(SRC, 'order.html', `<!DOCTYPE html><html><head>${V}<title>x</title></head><body><main><p>For reflection and entertainment.</p></main><script>const CHECKOUT_URL=''</script></body></html>`);
w(SRC, 'mini-a.html', '<html><head></head><body>For reflection and entertainment.</body></html>');
for (const a of ['nb08mini.js', 'cities.js', 'miniluxe.js', 'img/l-a1.jpg', 'img/l-a2.jpg', 'img/l-a3.jpg', 'img/l-a5.jpg', 'img/l-a6.jpg', 'img/mockup.webp']) w(SRC, a, 'x');
const env = { ...process.env, SRC, OUT, CHECKOUT_URL: 'https://deloshop.gumroad.com/l/korean-saju-reading' }; delete env.SITE_URL;
const o1 = execFileSync('node', [path.join(__dirname, 'site-build.js')], { env }).toString();
const rd = f => fs.readFileSync(path.join(OUT, f), 'utf8');
ok(/OK:/.test(o1), 'site-build 기본값 통과');
ok(rd('index.html').includes('<link rel="canonical" href="https://sajudelo.com/">'), '홈 canonical sajudelo');
ok(rd('index.html').includes('$19') && !rd('index.html').includes('$29'), '기본 가격 $19');
ok((rd('index.html').match(/<meta name="p:domain_verify" content="920bd59ded5610a1a7d83072deaae386"\/>/g) || []).length === 1, '홈 Pinterest 확인 메타 1개');
ok(!rd('order.html').includes('p:domain_verify'), '주문서엔 확인 메타 없음');
ok(rd('CNAME').trim() === 'sajudelo.com', 'CNAME 작성');
ok(rd('sitemap.xml').includes('https://sajudelo.com/policy.html') && rd('robots.txt').includes('https://sajudelo.com/sitemap.xml'), 'sitemap·robots');
ok(!/github\.io/.test(['index.html', 'order.html', 'policy.html', 'sitemap.xml', 'robots.txt'].map(rd).join('')), '옛 주소 0');
// github.io 주소로 빌드하면 CNAME을 만들지 않음
const OUTg = path.join(tmp, 'distg'); execFileSync('node', [path.join(__dirname, 'site-build.js')], { env: { ...env, OUT: OUTg, SITE_URL: 'https://dldnjsdn0102-commits.github.io/nb08-saju-site/' } });
ok(!fs.existsSync(path.join(OUTg, 'CNAME')), 'github.io면 CNAME 없음');
// guide-build 기본값 + 옛 주소가 seo 초안에 있으면 실패
const pg = (nn, extra) => `<!DOCTYPE html><html><head>${V}<title>T${nn}</title>\n<meta name="description" content="D${nn}">\n<!-- target query: q${nn} saju / x | DRAFT -->\n</head><body><header><a class="brand" href="#">b</a><h1>H</h1></header><main>${extra}<div class="end" id="free-mini-report"><a class="cta" href="#free-mini-report" data-slot="free-mini-report">Free</a></div></main><footer>For reflection and entertainment only.</footer></body></html>`;
w(SEO, 'page-01.html', pg('01', ''));
const o2 = execFileSync('node', [path.join(__dirname, 'guide-build.js')], { env: { ...env, SEO_DIR: SEO } }).toString();
ok(/OK guide: 1쪽/.test(o2), 'guide-build 기본값 통과');
ok(rd('guide/q01-saju/index.html').includes('href="https://sajudelo.com/guide/q01-saju/"'), '가이드 canonical sajudelo');
ok(rd('sitemap.xml').includes('https://sajudelo.com/guide/'), 'sitemap 가이드 sajudelo');
w(SEO, 'page-02.html', pg('02', '<a href="https://dldnjsdn0102-commits.github.io/nb08-saju-site/order.html">old</a>'));
let bad = false; try { execFileSync('node', [path.join(__dirname, 'guide-build.js')], { env: { ...env, SEO_DIR: SEO }, stdio: 'pipe' }); } catch (e) { bad = /옛 주소/.test(e.stderr.toString()); }
ok(bad, '초안 속 옛 주소 → exit 1');
console.log(`test_domain: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
