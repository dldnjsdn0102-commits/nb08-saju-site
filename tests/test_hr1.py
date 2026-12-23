#!/usr/bin/env python3
"""python3 tests/test_hr1.py <고친 루트> <원본 루트> — 고친 3쪽과 실사이트 짝(/ko/today/, /ja/free/day-animal/)이 서로 가리키는지, 중복 0, 본문(태그 뺀 글자) 같음"""
import sys,os,re,subprocess
P,O=sys.argv[1:3]; S='https://sajudelo.com'; f=0
def alts(h): return re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"',h)
def live(u): return subprocess.run(['curl','-s','-A','HeadlessChrome QA',u],capture_output=True).stdout.decode()
pages={S+'/today/':open(f'{P}/today/index.html').read(),S+'/ja/today/':open(f'{P}/ja/today/index.html').read(),S+'/free/day-animal/':open(f'{P}/free/day-animal/index.html').read(),
       S+'/ko/today/':live(S+'/ko/today/'),S+'/ja/free/day-animal/':live(S+'/ja/free/day-animal/')}
def ck(ok,m):
    global f; print('PASS' if ok else 'FAIL',m); f+=not ok
for u in [S+'/today/',S+'/ja/today/',S+'/free/day-animal/']:
    a=alts(pages[u]); ck(len(a)==len(set(a)),u+' 중복 0'); ck(u in [x[1] for x in a],u+' 자기 자신 포함')
    for l,t in a:
        if l=='x-default' or t==u: continue
        ck(u in [x[1] for x in alts(pages.get(t,live(t)))],f'{u} ↔ {t} 서로 가리킴')
body=lambda h:re.sub(r'<[^>]+>','',re.sub(r'<head>.*?</head>','',h,flags=re.S))
for rel in ['today','ja/today','free/day-animal']:
    ck(body(open(f'{P}/{rel}/index.html').read())==body(open(f'{O}/{rel}/index.html').read()),rel+' 본문 같음')
print('ALL PASS' if not f else f'FAIL {f}'); sys.exit(1 if f else 0)
