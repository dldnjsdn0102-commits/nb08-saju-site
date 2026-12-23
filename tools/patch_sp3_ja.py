#!/usr/bin/env python3
"""sp3-ja (NB08 A 133회차): ja/order.html#spouse — 肖像 선택을 확인 화면 전에 검사(영어 patch_sp3.py와 같은 내용).
사용: python3 tools/patch_sp3_ja.py ja/order.html"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'sp3-early' in s: print('already'); sys.exit(0)
a="if(PROD==='pick3'&&picks().length!==3){ok=false;err('e-p3','');first=first||'p3box'}"
assert s.count(a)==1,'anchor'
add=("\n /* sp3-early */if(PROD==='spouse'){const m='肖像のために選んでください。';"
     "if(!err('e-sp-g',$('sp-g').value?'':m)){ok=false;first=first||'sp-g'}"
     "if(!err('e-sp-a',$('sp-a').value?'':m)){ok=false;first=first||'sp-a'}}")
s=s.replace(a,a+add)
open(p,'w',encoding='utf-8').write(s); print('patched')
