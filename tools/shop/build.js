#!/usr/bin/env node
// 상점 메인 매대 만들기: node tools/shop/build.js
// 데이터: tools/shop/products.js (상품이 늘면 그 파일만 고친다)
// 결과: ko/shop/index.html(통째) · index.html의 #readings 구역 · ja/index.html의 #shop 구역(표시 사이만 바꿈)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const D = require('./products.js');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// 실험 링크(f.ref === false): 주소에 ref가 이미 들어 있어 그대로 쓴다. f.id·f.mark(주석)도 그대로 — 12/23 실험1·5 링크를 빌드에 옮김
const fHref = (f, ref) => f.ref === false ? esc(f.href) : withRef(f.href, ref);
const withRef = (href, ref) => { const [p, h] = href.split('#'); return p + (p.includes('?') ? '&' : '?') + 'ref=' + ref + (h ? '#' + h : ''); };

function section(lang, opt) {
  const L = D[lang], t = L.t, H = opt.h1 ? 'h1' : 'h2';
  const used = new Set(L.items.flatMap(i => i.tags));
  const chips = L.filters.filter(([k]) => k === 'all' || used.has(k))
    .map(([k, v], i) => `<button type="button" class="shp-chip" data-f="${k}" aria-pressed="${i ? 'false' : 'true'}">${esc(v)}</button>`).join('');
  const free = L.free.map(f => `${f.mark ? `<!-- ${f.mark} -->` : ''}<a class="shp-free"${f.id ? ` id="${f.id}"` : ''} href="${fHref(f, L.ref)}"><b>${esc(f.title)}</b><span>${esc(f.sub)}</span><i aria-hidden="true">→</i></a>`).join('');
  const card = it => {
    const w = L.who[it.who];
    const price = it.ab ? `<span data-ab="${it.ab}">${esc(it.price)}</span>` : esc(it.price);
    const inner = `<span class="shp-face"><img src="${w.img}" alt="${esc(w.name)}" width="128" height="128" loading="lazy"></span>
<span class="shp-body"><span class="shp-name">${esc(it.name)}</span><span class="shp-q">${esc(it.q)}</span>
<span class="shp-meta"><span class="shp-price">${price}</span>${it.soon ? `<span class="shp-soon">${esc(t.soon)}</span>` : it.free ? `<span class="shp-tag">${esc(it.free)}</span>` : ''}</span>
<span class="shp-who">${esc(it.soon ? t.soonNote : w.reads)}</span></span>`;
    return it.soon
      ? `<div class="shp-card is-soon" data-tags="${it.tags.join(' ')}" data-id="${it.id}" aria-disabled="true">${inner}</div>`
      : `<a class="shp-card" data-tags="${it.tags.join(' ')}" data-id="${it.id}" href="${withRef(it.href, L.ref)}">${inner}</a>`;
  };
  const items = [...L.items.filter(i => !i.soon), ...L.items.filter(i => i.soon)].map(card).join('\n');
  const bundles = L.bundles.length ? `<h3 class="shp-h">${esc(t.bundleH)}</h3><div class="shp-bundles">${L.bundles.map(b =>
    `<a class="shp-bundle" href="${withRef(b.href, L.ref)}"><b>${esc(b.name)}</b><span class="shp-was">${esc(b.was)}</span><span class="shp-bp">${esc(b.price)}</span><span class="shp-bn">${esc(b.note)}</span></a>`).join('')}</div>` : '';
  const langs = D.langs.map(([k, name, href]) => k === lang ? `<span class="shp-lang is-on" lang="${k}" aria-current="page">${name}</span>` : `<a class="shp-lang" lang="${k}" href="${href}">${name}</a>`).join('');
  return `<!-- shop:start (tools/shop/build.js로 만든 구역 — 직접 고치지 말 것) -->
<section class="shp" id="${opt.id}" data-lang="${lang}"><div class="shp-in">
<div class="shp-top"><p class="shp-kick">${esc(t.kicker)}</p><nav class="shp-langs shp-langs-top" aria-label="${esc(t.langH)}">${langs}</nav></div><${H} class="shp-h1">${t.h1}</${H}><p class="shp-lead">${esc(t.lead)}</p>
<h3 class="shp-h">${esc(t.freeH)}</h3><div class="shp-frees">${free}</div>${L.freeAfter || ''}
<h3 class="shp-h">${esc(t.findH)}</h3><div class="shp-chips" role="group" aria-label="${esc(t.findH)}">${chips}</div>
<h3 class="shp-h shp-sr">${esc(t.shelfH)}</h3><div class="shp-grid">
${items}
</div>
${bundles}
<nav class="shp-langs" aria-label="${esc(t.langH)}">${langs}</nav>
</div></section>
<!-- shop:end -->`;
}


// 12/19 한국어 상점 개편(사장): 표지 그림 매대 · 처음이라면 · 받는 내용 · 믿을 수 있는 이유
function sectionKo() {
  const L = D.ko, t = L.t, R = L.ref;
  const all = [...L.items, ...(L.soonItems || [])];
  const used = new Set(all.flatMap(i => i.tags));
  const chips = L.filters.filter(([k]) => k === 'all' || used.has(k))
    .map(([k, v], i) => `<button type="button" class="shp-chip" data-f="${k}" aria-pressed="${i ? 'false' : 'true'}">${esc(v)}</button>`).join('');
  const who = id => L.who[id] || { name: '흑선', reads: '흑선이 읽어 줘요', img: '' };
  const cov = it => `/shop/cover/${L.covers[it.id] || it.id}.webp`;
  const pick = id => all.find(i => i.id === id);
  // 12/20 행 491: 상점→무료 미리보기 한 번에 — 카드마다 무료 단계 버튼(카드 링크와 형제, 중첩 링크 아님)
  const tryBtn = it => it.try && !it.soon ? `<a class="sk-try" data-try="${it.id}" href="${withRef(it.try[1], R)}">${esc(it.try[0])} →</a>` : '';
  const picks = (L.picks || []).map(pick).filter(Boolean).map(it => {
    const g = (L.gets[it.id] || []).map(x => `<li>${esc(x)}</li>`).join('');
    return `<div class="sk-pick" data-id="${it.id}"><a class="sk-pick-a" href="${withRef(it.href, R)}"><span class="sk-pick-img"><img src="${cov(it)}" alt="" width="640" height="640" loading="eager"></span>
<span class="sk-pick-b"><span class="sk-pick-n">${esc(it.name)}</span><span class="sk-pick-q">${esc(it.q)}</span><ul class="sk-gets">${g}</ul>
<span class="sk-row"><span class="sk-price">${esc(it.price)}</span>${it.free && !it.try ? `<span class="sk-badge">${esc(it.free)}</span>` : ''}<span class="sk-go">자세히 보기 →</span></span></span></a>${tryBtn(it)}</div>`;
  }).join('\n');
  const tile = it => {
    const w = who(it.who);
    const badge = it.soon ? `<span class="sk-badge is-soon">곧 열려요</span>` : it.free && !it.try ? `<span class="sk-badge">${esc(it.free)}</span>` : '';
    const inner = `<span class="sk-cov"><img src="${cov(it)}" alt="" width="640" height="640" loading="lazy">${w.img ? `<img class="sk-who" src="${w.img}" alt="${esc(w.name)}" width="128" height="128" loading="lazy">` : ''}</span>
<span class="sk-tn">${esc(it.name)}</span><span class="sk-tq">${esc(it.q)}</span><span class="sk-row"><span class="sk-price">${esc(it.price)}</span>${badge}</span>`;
    return it.soon ? `<div class="sk-tile shp-card is-soon" data-tags="${it.tags.join(' ')}" data-id="${it.id}" aria-disabled="true">${inner}</div>`
      : it.try ? `<div class="sk-tile shp-card has-try" data-tags="${it.tags.join(' ')}" data-id="${it.id}"><a class="sk-tile-a" href="${withRef(it.href, R)}">${inner}</a>${tryBtn(it)}</div>`
      : `<a class="sk-tile shp-card" data-tags="${it.tags.join(' ')}" data-id="${it.id}" href="${withRef(it.href, R)}">${inner}</a>`;
  };
  const bundleTile = L.bundles.map(b => `<a class="sk-tile sk-bundle shp-card" data-tags="${esc(b.tags || 'love year')}" data-id="${esc(b.id || 'bundle')}" href="${withRef(b.href, R)}"><span class="sk-cov sk-cov2">${(b.covers || ['spouse', 'year']).map(c => `<img src="/shop/cover/${c}.webp" alt="" width="640" height="640" loading="lazy">`).join('')}</span>
<span class="sk-tn">${esc(b.name)}</span><span class="sk-tq">${esc(b.tq || '두 개 같이 받으면 4,900원 아껴요')}</span><span class="sk-row"><span class="sk-price">${esc(b.price.replace(/^(함께|한 번에) /, ''))}</span><span class="sk-was">${esc(b.was.replace('따로 사면 ', ''))}</span><span class="sk-badge is-deal">묶음 할인</span></span></a>`).join('');
  const tiles = all.filter(i => !i.soon).map(tile).join('\n') + '\n' + bundleTile + '\n' + all.filter(i => i.soon).map(tile).join('\n');
  const free = L.free.map(f => `${f.mark ? `<!-- ${f.mark} -->` : ''}<a class="sk-free"${f.id ? ` id="${f.id}"` : ''} href="${fHref(f, R)}"><b>${esc(f.title)}</b><span>${esc(f.sub)}</span><i aria-hidden="true">→</i></a>`).join('');
  const crew = ['yeon', 'seon', 'kkebi'].map(k => { const w = L.who[k]; const role = { yeon: '연애·궁합·배우자', seon: '신년운세·직업·성격', kkebi: '재물·사업' }[k];
    return `<li><img src="${w.img}" alt="" width="128" height="128" loading="lazy"><b>${esc(w.name)}</b><span>${role}</span></li>`; }).join('');
  const langs = D.langs.map(([k, name, href]) => k === 'ko' ? `<span class="shp-lang is-on" lang="ko" aria-current="page">${name}</span>` : `<a class="shp-lang" lang="${k}" href="${href}">${name}</a>`).join('');
  const n = all.filter(i => !i.soon).length;
  return `<!-- shop:start (tools/shop/build.js sectionKo로 만든 구역 — 직접 고치지 말 것) -->
<section class="shp sk" id="shop" data-lang="ko"><div class="shp-in">
<header class="sk-hero"><img class="sk-hero-bg" src="/free/img/bg-market.webp" alt="" width="1200" height="800"><div class="sk-hero-in">
<p class="sk-kick">붉은실 · 사주 상점</p><h1 class="sk-h1">태어난 날 하나로<br>읽는 <em>${n}가지</em> 이야기</h1>
<p class="sk-lead">연애·결혼·돈·일·2027년까지. 내 사주로 계산한 풀이를 메일로 보내 드려요(보통 몇 분, 늦어도 1시간 안).</p>
<div class="sk-ctas"><a class="sk-cta" href="${withRef('/ko/today/', R)}">무료 운세부터 보기 →</a><a class="sk-cta2" href="#picks">상품 먼저 보기 ↓</a></div>
<ul class="sk-faces">${crew}</ul></div></header>
<h2 class="sk-h" id="picks">처음이라면 이것부터</h2>
<div class="sk-picks">${picks}</div>
<ul class="sk-trust"><li><b>결제 후 보통 몇 분</b><span>메일로 결과 도착</span></li><li><b>잘못 넣었다면</b><span>무료로 다시 만들어 드려요</span></li><li><b>먼저 무료로</b><span>미리 보기·무료 운세</span></li></ul>
<h2 class="sk-h">고민으로 찾기</h2>
<div class="shp-chips sk-chips" role="group" aria-label="고민으로 찾기">${chips}</div>
<div class="sk-grid">
${tiles}
</div>
<h2 class="sk-h">무료로 바로 해 보기</h2><div class="sk-frees">${free}</div>${L.freeAfter || ''}
<nav class="shp-langs" aria-label="다른 언어">${langs}</nav>
</div></section>
<!-- shop:end -->`;
}

function replaceBlock(html, block, fallback) {
  const re = /<!-- shop:start[\s\S]*?<!-- shop:end -->/;
  if (re.test(html)) return html.replace(re, block);
  const out = fallback(html);
  if (out === html) throw new Error('매대 넣을 자리를 못 찾음');
  return out;
}
const HEAD = '<link rel="stylesheet" href="/shop/shop.css"><script src="/shop/shop.js" defer></script>';

// 12/24 보드 853: 세 언어 홈이 서로 가리키게(en·ja·ko·x-default) — 빌드를 다시 돌려도 유지, 이미 있으면 그대로
const ALT = { en: 'https://sajudelo.com/', ja: 'https://sajudelo.com/ja/', ko: 'https://sajudelo.com/ko/shop/', 'x-default': 'https://sajudelo.com/' };
function ensureAlt(h) {
  const miss = Object.keys(ALT).filter(l => !new RegExp('hreflang="' + l + '"').test(h));
  if (!miss.length) return h;
  const tags = miss.map(l => `<link rel="alternate" hreflang="${l}" href="${ALT[l]}">`).join('');
  const m = h.match(/<link rel="alternate" hreflang="[^"]+" href="[^"]*">(?![\s\S]*<link rel="alternate" hreflang)/);
  return m ? h.replace(m[0], m[0] + tags) : h.replace(/(<link rel="canonical"[^>]*>)/, '$1' + tags);
}
const addHead = h => h.includes('/shop/shop.css') ? h : h.replace('</head>', HEAD + '</head>');

// 1) 한국어 /ko/shop/
let ko = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>붉은실 사주 상점 — 연애·궁합·신년운세·미래 배우자 한눈에</title>
<meta name="description" content="붉은실의 사주 풀이를 한곳에서. 미래 배우자·연애운·궁합·2027 신년운세·사주 MBTI. 오늘의 운세와 사주 MBTI 유형은 무료로 바로 해 볼 수 있어요.">
<link rel="canonical" href="https://sajudelo.com/ko/shop/"><link rel="alternate" hreflang="ko" href="https://sajudelo.com/ko/shop/"><link rel="alternate" hreflang="en" href="https://sajudelo.com/"><link rel="alternate" hreflang="ja" href="https://sajudelo.com/ja/"><link rel="alternate" hreflang="x-default" href="https://sajudelo.com/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:url" content="https://sajudelo.com/ko/shop/"><meta property="og:title" content="붉은실 사주 상점 — 궁금한 것 하나만 고르세요"><meta property="og:description" content="미래 배우자·연애운·궁합·2027 신년운세·사주 MBTI. 오늘의 운세는 무료."><meta property="og:image" content="https://sajudelo.com/shop/og-ko.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;700;800&family=Noto+Serif+KR:wght@600&family=Manrope:wght@600;700;800&display=swap">
${HEAD}<link rel="stylesheet" href="/shop/shop-ko.css">
<style>body{margin:0;background:#0a0b0e;color:#f2e8d5;font:18px/1.7 'Noto Sans KR','Apple SD Gothic Neo',sans-serif;overflow-x:clip}
.kfoot{max-width:1080px;margin:0 auto;padding:28px 18px 56px;border-top:1px solid rgba(242,232,213,.14);font-size:16px;line-height:1.8;color:#a59c8e}.kfoot a{display:inline-flex;align-items:center;min-height:44px;margin-right:14px;color:#cfc5b4}</style>
</head><body>
${sectionKo()}
<footer class="kfoot"><a href="/ko/info/">사업자 정보·환불 규정·개인정보 처리</a><br>결제 후 바로 만들어지는 디지털 콘텐츠라 결과를 보낸 뒤에는 단순 변심 환불(청약철회)이 제한돼요. 결과가 오지 않았거나 안내와 다르면 전액 환불해 드려요. 입력을 잘못했다면 무료로 다시 만들어 드려요.<br>참고와 재미를 위한 해석이에요. 의료·법률·금융 조언이 아니에요. 그림은 AI로 만든 캐릭터예요.<br>DELO(델로) · 대표 이원우 · 사업자등록번호 814-17-02064 · 통신판매업 제2026-성남분당A-0348호 · 경기도 성남시 분당구 매화로 51, 302-317 · 070-8065-7025 · deloshopdelo@gmail.com · 결제대행 페이앱</footer>
<script src="https://sajudelo.com/v.js" defer></script>
</body></html>
`;
// 12/28 고도화: 노코멘트 방이 따로 붙인 <script id="nc1">(밝은 화면)이 다시 빌드할 때 빠지지 않게 기존 파일에서 옮겨 둠
{ const koP = path.join(ROOT, 'ko/shop/index.html');
  const prev = fs.existsSync(koP) ? fs.readFileSync(koP, 'utf8') : '';
  const m = prev.match(/<script id="nc1">[\s\S]*?<\/script>/);
  if (m && !ko.includes('id="nc1"')) ko = ko.replace('</head>', () => m[0] + '</head>');
  fs.writeFileSync(koP, ko); }

// 2) 영어 루트: 기존 <section class="band" id="readings"> 를 매대로 (id="readings" 유지)
const enP = path.join(ROOT, 'index.html');
let en = fs.readFileSync(enP, 'utf8');
en = replaceBlock(en, section('en', { id: 'readings' }), h => h.replace(/<section class="band" id="readings">[\s\S]*?<\/section>/, () => section('en', { id: 'readings' })));
fs.writeFileSync(enP, ensureAlt(addHead(en)));

// 3) 일본어 /ja/: 머리 바로 아래에 매대, 기존 내용은 그 아래
const jaP = path.join(ROOT, 'ja/index.html');
let ja = fs.readFileSync(jaP, 'utf8');
ja = replaceBlock(ja, section('ja', { id: 'shop' }), h => h.replace('</header>\n<main class="wrap">', () => '</header>\n' + section('ja', { id: 'shop' }) + '\n<main class="wrap">'));
// 12/24 보드 853 ④: /ja/에서는 Noto Serif KR(언어 버튼 '한국어' 한 단어에 아이폰 491KB)을 받지 않음 — 일본어 제목은 Noto Serif JP로
ja = ja.replace('&family=Noto+Serif+KR:wght@600', '');
fs.writeFileSync(jaP, ensureAlt(addHead(ja)));
console.log('ok: ko/shop/index.html, index.html#readings, ja/index.html#shop');
