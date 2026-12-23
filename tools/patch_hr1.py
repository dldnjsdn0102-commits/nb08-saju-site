#!/usr/bin/env python3
"""hr1: 오늘의 운세·일주 동물 카드의 hreflang을 서로 맞게(구글은 서로 가리켜야만 인정). 본문 무변경, 멱등.
 python3 tools/patch_hr1.py <루트>
 - today/index.html, ja/today/index.html : en·ja·ko(/ko/today/)·x-default — /ja/today/의 같은 줄 두 번 반복도 정리
 - today/index.html description 181→141자(검색 결과에서 안 잘리게)
 - free/day-animal/index.html : en·ja·x-default (지금 없음 — /ja/free/day-animal/만 영어를 가리킴)
og2(행 849)와 순서 무관."""
import sys,os,re
root=sys.argv[1]; S='https://sajudelo.com'
SETS={'today':[('en','/today/'),('ja','/ja/today/'),('ko','/ko/today/'),('x-default','/today/')],
      'free/day-animal':[('en','/free/day-animal/'),('ja','/ja/free/day-animal/'),('x-default','/free/day-animal/')]}
FILES=[('today/index.html','today'),('ja/today/index.html','today'),('free/day-animal/index.html','free/day-animal')]
pat=re.compile(r'[ \t]*<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n?')
for rel,k in FILES:
    p=os.path.join(root,rel); h=open(p,encoding='utf-8').read()
    block=''.join(f'<link rel="alternate" hreflang="{l}" href="{S}{u}">\n' for l,u in SETS[k])
    if rel=='today/index.html':
        OD='<meta name="description" content="Free, every day: how today\'s energy meets your Korean saju chart for love, money, work and helpful people — a score, the reason behind it, and your best two-hour window. No sign-up.">'
        ND='<meta name="description" content="Free daily Korean saju scores for love, money, work and helpful people — the reason behind each and your best two-hour window. No sign-up.">'
        if OD in h: h=h.replace(OD,ND)
        else: assert ND in h, 'today desc 바뀜'
    cur=''.join(m.group(0).strip()+'\n' for m in pat.finditer(h))
    if cur==block and h==open(p,encoding='utf-8').read(): print('already',rel); continue
    h2=pat.sub('',h); assert h2.count('</head>')==1
    h2=h2.replace('</head>',block+'</head>',1)
    open(p,'w',encoding='utf-8').write(h2); print('patched',rel)
