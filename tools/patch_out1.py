#!/usr/bin/env python3
"""NB08 out1: order.html 결제 버튼 클릭을 방문 집계(/v)에 '/out/<gumroad 경로>'로 1회 기록.
이유: v.js는 <a> 클릭만 세는데 주문서 결제는 location.href 이동이라 /v/sum out이 늘 0.
사용: python3 tools/patch_out1.py order.html   (두 번 돌려도 'already')"""
import sys
p=sys.argv[1];s=open(p,encoding='utf-8').read()
if '/* out1 */' in s: print('already');sys.exit(0)
a="if(CHECKOUT_URL&&code){location.href="
if s.count(a)!=1: sys.exit('FAIL: anchor count %d'%s.count(a))
b=("if(CHECKOUT_URL&&code){/* out1 */try{const q=new URLSearchParams(location.search),U=new URL(CHECKOUT_URL),"
   "W='https://delo-reading.deloshopdelo.workers.dev/v?h='+encodeURIComponent(location.hostname)+'&p='+encodeURIComponent('/out/'+U.hostname+U.pathname.slice(0,60))"
   "+'&r='+encodeURIComponent(document.referrer||'')+'&u='+encodeURIComponent(q.get('utm_source')||q.get('ref')||'');"
   "navigator.sendBeacon?navigator.sendBeacon(W):(new Image().src=W)}catch(e){}location.href=")
s=s.replace(a,b);open(p,'w',encoding='utf-8').write(s);print('ok')
