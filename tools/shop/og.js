// OG 미리보기 그림(1200x630) 만들기: node tools/shop/og.js  (로컬 서버 http://127.0.0.1:8765 필요)
const { chromium } = require('playwright');
const path = require('path');
const T = {
  ko: { k: '붉은실 · 사주 상점', h: '궁금한 것 하나만 고르세요', s: '미래 배우자 · 연애운 · 궁합 · 2027 신년운세 · 사주 MBTI', f: '오늘의 운세 무료', font: "'Noto Sans KR'", serif: "'Noto Serif KR'" },
  en: { k: 'Red Thread · Korean Saju', h: 'Choose your reading', s: 'Future Partner · Love · Compatibility · 2027 · Money · Career', f: 'Free luck today', font: 'Manrope', serif: "'Noto Serif'" },
  ja: { k: 'Red Thread · 韓国四柱推命', h: '鑑定メニュー一覧', s: '未来のパートナー · 2027年の年運 · 今日の運勢', f: '今日の運勢は無料', font: "'Noto Sans JP'", serif: "'Noto Serif JP'" }
};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [l, t] of Object.entries(T)) {
    await pg.goto('http://127.0.0.1:8765/shop/shop.css');
    await pg.setContent(`<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@700;800&family=Noto+Serif+KR:wght@600&family=Noto+Sans+JP:wght@700&family=Noto+Serif+JP:wght@600&family=Noto+Serif:wght@600&family=Manrope:wght@700;800&display=swap"><style>
body{margin:0;width:1200px;height:630px;overflow:hidden;background:radial-gradient(80% 90% at 0 0,rgba(200,50,40,.45),transparent 60%),radial-gradient(60% 70% at 100% 100%,rgba(42,111,104,.4),transparent 60%),#0a0b0e;color:#f2e8d5;font-family:${t.font},sans-serif}
.w{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column}
.k{align-self:flex-start;background:#c83228;color:#ffe8e5;font-weight:800;font-size:28px;padding:8px 18px;border-radius:10px}
h1{font-family:${t.serif},serif;font-weight:600;font-size:68px;line-height:1.18;margin:30px 0 18px;max-width:820px;word-break:keep-all}
p{font-size:28px;color:#cfc5b4;margin:0;max-width:800px;line-height:1.45;word-break:keep-all}
.f{margin-top:auto;align-self:flex-start;background:#2a6f68;color:#fff;font-weight:800;font-size:30px;padding:12px 24px;border-radius:14px;box-shadow:0 4px 0 #133a36}
.faces{position:absolute;right:56px;top:60px;display:grid;gap:18px}
.faces img{width:140px;height:140px;border-radius:50%;padding:5px;background:conic-gradient(#e0473b,#e2b866,#90d3ca,#e0473b);box-shadow:0 14px 30px rgba(0,0,0,.6)}
.faces img:nth-child(2){transform:translateX(-70px)}
</style></head><body><div class="w"><span class="k">${t.k}</span><h1>${t.h}</h1><p>${t.s}</p><span class="f">${t.f}</span></div>
<div class="faces"><img src="http://127.0.0.1:8765/free/img/yeon-face.webp"><img src="http://127.0.0.1:8765/free/img/kkebi-face.webp"><img src="http://127.0.0.1:8765/free/img/seon-face.webp"></div></body></html>`, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.resolve(__dirname, '../../shop/og-' + l + '.jpg'), type: 'jpeg', quality: 86 });
  }
  await b.close(); console.log('og ok');
})();
