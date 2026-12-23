#!/usr/bin/env python3
"""sp3 (NB08 A 133회차): order.html#spouse — 초상 선택(I picture / Their appearance)을 확인 화면 전에 검사.
지금은 빈칸이어도 'Is this right?' 확인 화면까지 가고, 'Continue to secure checkout'을 누른 뒤에야
입력 화면으로 되돌아가 오류를 보여 줌(결제 직전 되돌림). 제출 보강 검사(pick3 줄 바로 뒤)에 같은 문구로 추가.
결제 버튼 쪽 기존 검사는 그대로(이중 안전). 가격·주문 코드·결제 무변경.
사용: python3 tools/patch_sp3.py order.html"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'sp3-early' in s: print('already'); sys.exit(0)
a="if(PROD==='pick3'&&picks().length!==3){ok=false;err('e-p3','Tick exactly 3 readings.');first=first||'p3box'}"
assert s.count(a)==1,'anchor'
add=("\n /* sp3-early */if(PROD==='spouse'){const m='Please choose this for your portrait.';"
     "if(!err('e-sp-g',$('sp-g').value?'':m)){ok=false;first=first||'sp-g'}"
     "if(!err('e-sp-a',$('sp-a').value?'':m)){ok=false;first=first||'sp-a'}}")
s=s.replace(a,a+add)
open(p,'w',encoding='utf-8').write(s); print('patched')
