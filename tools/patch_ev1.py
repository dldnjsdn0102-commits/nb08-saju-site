#!/usr/bin/env python3
"""ev1 (NB08 A 133회차): order.html 상품 목록 — 'Everything'·'Pick any 3'에 어떤 6개인지 이름을 적음.
바로 위에 'Future Partner New $14'가 있어 'All six deep readings'에 포함된다고 읽기 쉬움(실제 SIX=love·wealth·career·business·year·compat).
문구만 바꿈. 가격·Bought separately $103·결제·주문 코드 무변경. patch_fr1 앞뒤 어느 순서든 적용 가능.
사용: python3 tools/patch_ev1.py order.html"""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if 'ev1-six' in s: print('already'); sys.exit(0)
R=[
 ("<small>Three deep readings of your choice: $8 each instead of $14.</small>",
  "<small>Any three of Love, Wealth, Career, Business, Year Ahead and Compatibility: $8 each instead of $14. (Future Partner is sold on its own.)</small>"),
 ("<small>All six deep readings, the 28-page PDF reading and your 2027 planner. Compatibility needs your partner’s birth details. Bought separately: $103.</small>",
  "<small>Love, Wealth, Career, Business, Year Ahead and Compatibility, plus the 28-page PDF reading and your 2027 planner. Future Partner is not included. Compatibility needs your partner’s birth details. Bought separately: $103.</small><!-- ev1-six -->"),
 ("l:'All six deep readings, the 28-page PDF reading and your 2027 planner, built from your own birth chart.",
  "l:'Love, Wealth, Career, Business, Year Ahead and Compatibility, plus the 28-page PDF reading and your 2027 planner, built from your own birth chart. Future Partner is not included."),
]
for a,b in R:
    assert s.count(a)==1, 'anchor: '+a[:50]
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s); print('patched')
