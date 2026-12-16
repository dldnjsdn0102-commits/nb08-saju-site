#!/usr/bin/env python3
"""NB08 gc1: 영문 가이드 끝(.end)에 무료 카드 링크 1줄 + sitemap에 무료 카드 3쪽. 표시 'gc1-card'(두 번 돌려도 already).
usage: python3 patch_gc1.py <site root>   — guide/*/index.html, guide/index.html, sitemap.xml"""
import sys,os,glob,re
root=sys.argv[1];n=0;skip=0
for p in sorted(glob.glob(os.path.join(root,'guide','*','index.html'))+[os.path.join(root,'guide','index.html')]):
    if not os.path.exists(p):continue
    s=open(p,encoding='utf-8').read()
    if 'gc1-card' in s: skip+=1;continue
    slug=os.path.basename(os.path.dirname(p)) if os.path.basename(os.path.dirname(p))!='guide' else 'index'
    m=re.search(r'(Or choose a full reading, from \$3 →</a></p>)',s)
    if not m: print('no anchor',p);continue
    add=('<p style="margin:4px 0 0;font-size:16px;text-align:center"><!-- gc1-card --><a href="/free/day-animal/?ref=guide-%s" '
         'style="color:#90d3ca;display:inline-block;padding:12px 0">Or meet your Day Pillar animal — a free 1‑minute card to share →</a></p>')%slug
    s=s[:m.end()]+add+s[m.end():];open(p,'w',encoding='utf-8').write(s);n+=1
sm=os.path.join(root,'sitemap.xml')
if os.path.exists(sm):
    s=open(sm,encoding='utf-8').read()
    if '/free/day-animal/' not in s:
        add=''.join('<url><loc>https://sajudelo.com/free/%s/</loc></url>'%c for c in ['day-animal','five-elements','love-style'])
        s=s.replace('</urlset>',add+'</urlset>');open(sm,'w',encoding='utf-8').write(s);print('sitemap +3')
    else: print('sitemap already')
print('patched',n,'already',skip)
