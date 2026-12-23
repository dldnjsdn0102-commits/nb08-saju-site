#!/usr/bin/env python3
"""ts1: 한국어 무료 맛보기(taste.html) — 키 작은 폰(667px·인스타 앱 안)에서 첫 그림이 커서
연이 첫 말풍선이 아래 고정 메뉴에 가려지는 것. 그림 높이만 화면 높이에 맞춰 줄임(글·메뉴·기능 무변경).
사용: python3 tools/patch_ts1.py <ko 폴더>  (ko/*/taste.html, 두 번 돌려도 안전)"""
import sys, glob, os
CSS = '<style id="ts1">@media (max-height:900px){.yeon.art{height:max(220px,min(58vh,520px,calc(100svh - 410px)))}}</style>\n'
n = 0
for p in sorted(glob.glob(os.path.join(sys.argv[1], '*', 'taste.html'))):
    s = open(p, encoding='utf-8').read()
    if 'id="ts1"' in s: continue
    i = s.find('</head>'); assert i > 0, p
    open(p, 'w', encoding='utf-8').write(s[:i] + CSS + s[i:]); n += 1; print('patched', p)
print('total', n)
