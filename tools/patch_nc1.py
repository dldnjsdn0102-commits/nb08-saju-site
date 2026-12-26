#!/usr/bin/env python3
"""nc1: 노코멘트(saynocomment.com)에서 온 사람에게만 밝은 화면 — 대표 12/27.
</head> 바로 앞에 짧은 조각 하나를 넣는다. 색은 shop/nc.css, 띠·맛보기 자리·셈은 shop/nc.js 한 벌.
맛보기(taste.html)를 다시 만들거나 새 상품 화면을 만들면 한 번 더 돌린다(두 번 돌려도 안전).
사용: python3 tools/patch_nc1.py [저장소 폴더]"""
import os, re, sys
R = sys.argv[1] if len(sys.argv) > 1 else '.'
K = ['love', 'compat', 'career', 'wealth', 'year', 'business', 'everything']
F = ['ko/index.html', 'ko/today/index.html', 'x/5-chemi/index.html'] + [f'ko/{k}/{p}.html' for k in K for p in ('index', 'taste')]
# ref가 노코멘트 것이면 켜고 이 방문 동안 이어 간다. 밖에서 다른 ref로 새로 들어오면 끈다
S = '''<script id="nc1">(function(){var o=false,r='';try{r=(new URLSearchParams(location.search).get('ref')||'').toLowerCase()}catch(e){}var n=/^(panjeong$|nc_|x5_chemi_nc$)/.test(r);o=n;try{var s=sessionStorage,h=document.referrer?new URL(document.referrer).hostname:'';if(n)s.setItem('nc1','1');else if(r&&h!==location.hostname)s.removeItem('nc1');o=n||s.getItem('nc1')==='1'}catch(e){}if(!o)return;document.documentElement.classList.add(/taste/.test(location.pathname)?'nct':'nc');document.write('<link rel="stylesheet" href="/shop/nc.css?v=1"><script src="/shop/nc.js?v=1" defer><\\/script>')})();</script>'''
for f in F:
    p = os.path.join(R, f)
    if not os.path.exists(p): print('없음', f); continue
    s = open(p, encoding='utf-8', newline='').read()
    t = re.sub(r'<script id="nc1">.*?</script>(?=</head>)', '', s, count=1, flags=re.S)
    # taste는 글 안에 </head>가 또 있을 수 있어 첫 번째만
    i = t.index('</head>'); t = t[:i] + S + t[i:]
    if t != s: open(p, 'w', encoding='utf-8', newline='').write(t); print('고침', f)
