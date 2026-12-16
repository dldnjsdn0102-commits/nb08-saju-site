#!/usr/bin/env python3
"""링크 모음 페이지 /links/·/ja/links/ 생성. 새 영상을 올리면 FEATURED만 바꾸고 다시 실행.
사용: python3 tools/make_links.py"""
import os
FEATURED = {  # 지금 올린 영상이 안내하는 것
    'en': ('From the video', 'Friend chemistry — free', 'Add your birthday, send the link to your best friend, see your score together.', '/friends/'),
    'ja': ('動画で紹介したもの', '友だち相性・無料', '誕生日を入れて、いちばん仲のいい友だちにリンクを送るだけ。ふたりの点数がわかります。', '/ja/friends/'),
}
ITEMS = {
    'en': [('Your luck today — free', 'Love, money, work and helpers, scored every day.', '/today/'),
           ('Your Day Pillar animal — free card', 'A 1-minute card to share.', '/free/day-animal/'),
           ('Your five elements — free', 'What your chart has too much or too little of.', '/free/five-elements/'),
           ('Full readings', 'Love, money, career, 2027 — built from your birth chart.', '/'),
           ('What is Korean Saju?', 'Short guides in plain English.', '/guide/')],
    'ja': [('今日の運勢・無料', '恋愛・お金・仕事・人の縁を毎日スコアで。', '/ja/today/'),
           ('友だち相性・無料', 'ふたりの赤い糸を点数で。', '/ja/friends/')],
}
T = {
 'en': dict(lang='en', title='Links · Red Thread Archive', h='Red Thread Archive', sub='Korean Saju, read for you', foot='日本語', footh='/ja/links/', ai='Readings are for reflection and entertainment.'),
 'ja': dict(lang='ja', title='リンク · 赤い糸アーカイブ', h='赤い糸アーカイブ', sub='韓国式四柱推命で、あなたの縁を読む', foot='English', footh='/links/', ai='占いは楽しみと振り返りのためのものです。'),
}
CSS = """:root{color-scheme:dark;--ink1:#121316;--card:#17181c;--moon:#f2e8d5;--moon2:#cfc5b4;--mute:#a59c8e;--cin:#c83228;--gold:#e2b866;--line:rgba(242,232,213,.14)}
*{box-sizing:border-box;margin:0}body{background:radial-gradient(120% 60% at 50% 0,#2a1215 0,#121316 60%);color:var(--moon);font:17px/1.55 Manrope,'Noto Sans JP',system-ui,sans-serif;min-height:100vh}
main{max-width:520px;margin:0 auto;padding:34px 18px 40px}
.top{text-align:center;margin-bottom:22px}.top img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:2px solid var(--cin);box-shadow:0 0 24px rgba(200,50,40,.45)}
.top h1{font:600 26px/1.3 'Noto Serif','Noto Serif JP',serif;margin-top:12px}.top p{color:var(--moon2);font-size:16px;margin-top:4px}
a{color:inherit;text-decoration:none}
.feat{display:block;padding:20px 20px 22px;border-radius:20px;background:linear-gradient(160deg,#3a1418,#1d1215);border:1.5px solid var(--cin);box-shadow:0 10px 30px rgba(200,50,40,.25);margin-bottom:16px}
.feat .k{display:inline-block;font-size:14px;font-weight:800;color:#fff;background:var(--cin);border-radius:99px;padding:3px 12px;margin-bottom:10px}
.feat b{display:block;font:600 22px/1.35 'Noto Serif','Noto Serif JP',serif}.feat span{display:block;color:var(--moon2);font-size:16px;margin-top:6px}
.feat i{display:flex;align-items:center;justify-content:center;margin-top:16px;min-height:52px;border-radius:14px;background:var(--cin);color:#fff;font-style:normal;font-weight:800;font-size:18px}
.it{display:flex;align-items:center;gap:12px;min-height:64px;padding:14px 16px;border-radius:16px;background:var(--card);border:1px solid var(--line);margin-bottom:10px}
.it div{flex:1}.it b{display:block;font-size:17px}.it span{display:block;color:var(--mute);font-size:15px}.it em{font-style:normal;color:var(--gold);font-size:20px}
footer{text-align:center;margin-top:26px;color:var(--mute);font-size:15px}footer a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:99px;color:var(--moon2);margin-bottom:12px}"""
GO = {'en': 'Start free →', 'ja': '無料ではじめる →'}
for L in ('en', 'ja'):
    t = T[L]; k, b, s, h = FEATURED[L]
    items = ''.join(f'<a class="it" href="{u}?ref=links"><div><b>{a}</b><span>{d}</span></div><em>›</em></a>' for a, d, u in ITEMS[L] if u != h)
    html = f"""<!doctype html><html lang="{t['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t['title']}</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@600&family=Noto+Serif+JP:wght@600&family=Noto+Sans+JP:wght@500;700;800&family=Manrope:wght@600;700;800&display=swap">
<style>{CSS}</style></head><body><main>
<div class="top"><img src="/img/brand/redthread-profile.jpg" alt=""><h1>{t['h']}</h1><p>{t['sub']}</p></div>
<a class="feat" href="{h}?ref=links-video"><span class="k">{k}</span><b>{b}</b><span>{s}</span><i>{GO[L]}</i></a>
{items}
<footer><a href="{t['footh']}">{t['foot']}</a><br>{t['ai']}</footer>
</main><script src="https://sajudelo.com/v.js" defer></script></body></html>
"""
    d = 'links' if L == 'en' else 'ja/links'; os.makedirs(d, exist_ok=True)
    open(f'{d}/index.html', 'w', encoding='utf-8').write(html)
print('links ok')
