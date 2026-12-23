#!/usr/bin/env python3
"""fr1 (NB08 A 133회차): order.html#free 무료 입구 정리.
가이드·홈 ~100곳의 'Get my free mini report — no payment' 링크가 order.html#free로 오는데,
화면 첫 줄이 유료 카드($3·$14…)와 '28-page $19' 제목이고 무료 입력칸은 세 번째 화면(y≈1,866px).
#free(그리고 pv=1 아님)일 때만: 제목·설명을 무료 미리보기로, 상품 고르기 칸을 접고
'See all readings instead' 링크로 펼침. 가격·결제·주문 코드·미리보기 로직 무변경.
사용: python3 tools/patch_fr1.py order.html  (이미 적용돼 있으면 그대로 둠)"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'fr1-free' in s: print('already'); sys.exit(0)
anchor="if(location.hash==='#free'){const b=document.querySelector('#form button[type=submit]');b.textContent='Show my free preview';"
assert s.count(anchor)==1, 'anchor not found'
add=("/* fr1-free */if(location.hash==='#free'&&!/(^|[?&])pv=1(&|$)/.test(location.search))setTimeout(()=>{try{"
 "$('ph').textContent='Your free chart preview';"
 "$('pl').textContent='One page built from your own birth details: your eight characters and five elements. No payment. Takes about a minute.';"
 "const pk=$('pick'),al=$('allr');pk.hidden=true;if(al)al.hidden=true;"
 "const a=document.createElement('button');a.type='button';a.className='fr1';a.textContent='Prefer a full reading? See all readings →';"
 "a.style.cssText='display:block;margin:4px 0 14px;padding:0;min-height:44px;font-size:16px;background:none;border:0;color:inherit;opacity:.85;text-decoration:underline;text-align:left;cursor:pointer;box-shadow:none;border-radius:0;width:auto';"
 "a.addEventListener('click',()=>{pk.hidden=false;if(al)al.hidden=false;a.remove();$('ph').textContent='Choose your reading'});"
 "pk.parentNode.insertBefore(a,pk);}catch(e){}},0);\n")
s=s.replace(anchor,add+anchor)
open(p,'w',encoding='utf-8').write(s); print('patched')
