#!/usr/bin/env python3
"""jh1: /ja/ 홈 — 일본어 年運·恋愛＋相性가 Gumroad 비공개(결제 불가, 보드 660)인 동안
상품 칸 2개와 메뉴 버튼 2개에 '準備中'을 미리 표시하고, 메뉴에서 未来のパートナー診断을 맨 위로.
스위치는 기존 /x/5-ja.js(window.X5JA.year) — year:true로 바뀌면 자동으로 원래 화면(코드 손댈 것 없음).
5-ja.js를 못 읽으면 아무것도 안 바뀜. 가격·링크·다른 내용 변경 없음.
사용: python3 patch_jh1.py <ja/index.html>  (두 번 돌려도 안전)"""
import sys, pathlib
f = pathlib.Path(sys.argv[1]); s = f.read_text(encoding='utf-8')
MARK = '/* jh1 */'
if MARK in s: print('already'); sys.exit(0)
JS = r'''<script src="/x/5-ja.js"></script>
<script>/* jh1 */(function(){var X=window.X5JA;if(!X||X.year!==false)return;
var T='準備中',d=document;
['year','lovecompat'].forEach(function(id){var a=d.querySelector('a.shp-card[data-id="'+id+'"]');if(!a)return;
a.style.opacity='.6';a.setAttribute('aria-label',(a.querySelector('.shp-name')||a).textContent+' — '+T);
var m=a.querySelector('.shp-meta');if(m){var t=d.createElement('span');t.className='shp-tag';t.textContent=T;t.style.fontWeight='700';m.appendChild(t);}});
var ps=[].slice.call(d.querySelectorAll('main .p'));var sp=null;
ps.forEach(function(p){var b=p.querySelector('a.btn');if(!b)return;var h=b.getAttribute('href')||'';
if(/\/ja\/spouse\//.test(h))sp=p;
if(/order\.html[^#]*#(year|love-compat)$/.test(h)){b.textContent=T+'（まもなく受付開始）';b.classList.add('ghost');p.style.opacity='.75';}});
if(sp&&ps[0]&&sp!==ps[0])ps[0].parentNode.insertBefore(sp,ps[0]);})();</script>
'''
assert s.count('</body>') == 1
f.write_text(s.replace('</body>', JS + '</body>'), encoding='utf-8'); print('patched')
