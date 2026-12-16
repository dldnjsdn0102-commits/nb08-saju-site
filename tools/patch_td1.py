#!/usr/bin/env python3
"""td1 (NB08 A, 12/16): /today/ 공유 카드에 오늘 기둥 + 공유 클릭 집계 + 무료 카드→/today/ 연결.
사용: python3 patch_td1.py <사이트 루트>   (여러 번 돌려도 같은 결과)
대상: today/index.html, ja/today/index.html, ja/today/open/index.html, free/{day-animal,five-elements,love-style}/index.html
"""
import sys, os
root = sys.argv[1]
BEACON = ("try{var _q=new URLSearchParams(location.search);navigator.sendBeacon('https://delo-reading.deloshopdelo.workers.dev/v?h='"
          "+encodeURIComponent(location.hostname)+'&p=%s&r=&u='+encodeURIComponent(_q.get('utm_source')||_q.get('ref')||''))}catch(e){}")
def patch(rel, pairs):
    p = os.path.join(root, rel)
    s = open(p, encoding='utf-8').read(); o = s
    for old, new, mark in pairs:
        if mark in s: continue
        if s.count(old) != 1: sys.exit('FAIL %s: %r 찾기 %d번' % (rel, old[:60], s.count(old)))
        s = s.replace(old, new)
    if s != o: open(p, 'w', encoding='utf-8').write(s); print('patched', rel)
    else: print('same', rel)
# 영어 /today/
patch('today/index.html', [
 ("sub:function(p){return 'Read from a Korean saju chart'}",
  "sub:function(gz){var n=gzName(gz);return (/^[AEIOU]/.test(n)?'An ':'A ')+n+' day, read against my Korean saju chart'}/*td1*/", "/*td1*/"),
 ("sub:CARD.sub(me),", "sub:CARD.sub(last.love.gz),", "CARD.sub(last.love.gz)"),
 ("window.RTCard.share(blob,'my-luck-today.png',txt,CARD.url,btn,CARD.done)}",
  "window.RTCard.share(blob,'my-luck-today.png',txt,CARD.url,btn,CARD.done);" + BEACON % '/share/today' + "}", "p=/share/today"),
])
# 일본어 /ja/today/
patch('ja/today/index.html', [
 ("sub:function(p){return '韓国四柱推命(サジュ)で読む'}",
  "sub:function(gz){return gzJ(gz)+'の日・韓国四柱推命で読む'}/*td1*/", "/*td1*/"),
 ("sub:CARD.sub(me),", "sub:CARD.sub(last.love.gz),", "CARD.sub(last.love.gz)"),
 ("window.RTCard.share(blob,'my-luck-today.png',txt,CARD.url,btn,CARD.done)}",
  "window.RTCard.share(blob,'my-luck-today.png',txt,CARD.url,btn,CARD.done);" + BEACON % '/share/ja/today' + "}", "p=/share/ja/today"),
 ("<b>未来の結婚相手</b>", "<b>未来のパートナー診断</b>", "<b>未来のパートナー診断</b>"),
])
patch('ja/today/open/index.html', [("未来の結婚相手", "未来のパートナー診断", "未来のパートナー診断")])
# 무료 카드 3종 → /today/
for f in ['day-animal', 'five-elements', 'love-style']:
    patch('free/%s/index.html' % f, [
     ('<a href="https://sajudelo.com/">Full 28-page reading</a></footer>',
      '<a href="https://sajudelo.com/">Full 28-page reading</a> · <a href="https://sajudelo.com/today/?ref=free-%s">Your luck today, free</a></footer>' % f,
      '/today/?ref=free-')])
