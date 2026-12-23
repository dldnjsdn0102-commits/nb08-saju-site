#!/usr/bin/env python3
"""ft1: 무료 카드 4쪽 바닥글 'Full 28-page reading' 링크가 홈(/)으로 가던 것을 PDF 상품 선택된 주문서로.
사용: python3 patch_ft1.py <사이트 루트>   (free/{day-animal,five-elements,love-style,2027}/index.html 수정)
이미 적용됐으면 건너뜀. 다른 내용은 바꾸지 않음."""
import sys, pathlib
root = pathlib.Path(sys.argv[1])
OLD = '<a href="https://sajudelo.com/">Full 28-page reading</a>'
REF = {'day-animal':'free-day-foot','five-elements':'free-five-foot','love-style':'free-love-foot','2027':'free-2027-foot'}
for slug, ref in REF.items():
    f = root/'free'/slug/'index.html'
    s = f.read_text(encoding='utf-8')
    new = f'<a href="https://sajudelo.com/order.html?ref={ref}#pdf">Full 28-page reading · $19</a>'
    if new in s: print(slug, 'already'); continue
    assert s.count(OLD) == 1, (slug, s.count(OLD))
    f.write_text(s.replace(OLD, new), encoding='utf-8'); print(slug, 'patched')
