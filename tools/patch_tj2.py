#!/usr/bin/env python3
"""tj2: /ja/tokushoho/ 引き渡し時期 — 未来のパートナー診断(AI肖像)は主文書・注文書・Gumroadと同じ「1日ほど」に揃える.
usage: patch_tj2.py <in index.html> <out index.html>"""
import sys
src=open(sys.argv[1],encoding='utf-8').read()
old='（ポートレートは当日中）'
new='（AI肖像つきの未来のパートナー診断は1日ほど）'
assert src.count(old)==1, 'expected exactly one occurrence'
open(sys.argv[2],'w',encoding='utf-8').write(src.replace(old,new))
print('ok')
