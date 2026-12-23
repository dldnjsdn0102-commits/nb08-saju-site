#!/usr/bin/env python3
"""jf2 — stop downloading the Noto Sans JP web font on Japanese pages.
Every phone/PC already has a Japanese gothic font (iPhone/Mac: Hiragino Sans, Android: Noto Sans CJK JP,
Windows: Yu Gothic / Meiryo). The web font costs 0.3–0.9 MB (20–40 files) per visit.
- removes family=Noto+Sans+JP:... from the Google Fonts link
- in font stacks, 'Noto Sans JP' -> built-in Japanese gothic list (rest of the stack unchanged)
- adds preconnect for fonts.gstatic.com if missing
- --serif600: Noto Serif JP weights 400;600 -> 600 (use only where 600 is the only weight on screen; ja/order.html)
Idempotent (marker /*jf2*/ in <head>). usage: patch_jf2.py <in.html> <out.html> [--serif600]"""
import sys,re
src,dst=sys.argv[1],sys.argv[2]; serif600='--serif600' in sys.argv
s=open(src,encoding='utf-8').read()
if '<!--jf2-->' in s:
    open(dst,'w',encoding='utf-8').write(s);print('already',src);sys.exit(0)
n0=len(s)
s,k=re.subn(r'&family=Noto\+Sans\+JP:[^&"]*','',s)
if k==0: s,k=re.subn(r'family=Noto\+Sans\+JP:[^&"]*&','',s)
assert k==1,'Noto Sans JP link not found: %s'%src
JP='"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans CJK JP","Yu Gothic UI","Yu Gothic",Meiryo'
s,m=re.subn(r'''(["'])Noto Sans JP\1''',lambda mm:JP.replace('"',mm.group(1)),s)  # same quote char as found (safe inside JS strings)
if serif600:
    s,q=re.subn(r'family=Noto\+Serif\+JP:wght@400;600','family=Noto+Serif+JP:wght@600',s); assert q==1
pc='<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
add='<!--jf2-->'+('' if 'fonts.gstatic.com' in s else pc)
i=s.find('<link'); assert i>0
s=s[:i]+add+'\n'+s[i:]
open(dst,'w',encoding='utf-8').write(s);print('patched',src,'stacks',m)
