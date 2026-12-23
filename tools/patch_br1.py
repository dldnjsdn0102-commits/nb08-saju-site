#!/usr/bin/env python3
"""br1: 한국어 주문 화면 생년월일 범위 검사(1930~2012) — 보드 737.
입력 칸 min/max는 iOS 날짜 선택기·PC 직접 입력에서 막히지 않으므로 readIn에 스크립트 검사를 더한다.
결제·발송 코드는 건드리지 않음. 여러 번 돌려도 같은 결과(idempotent)."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['ko/index.html'] + [f'ko/{p}/index.html' for p in
         ['akyeon','business','career','compat','everything','love','mbti','wealth','year']]
MSG = '1930년~2012년 사이 생년월일을 넣어 주세요.'
FMT = r"/^\d{4}-\d{2}-\d{2}$/.test("
def rng(v):
    return f"({v}<'1930-01-01'||{v}>'2012-12-31')"
n_total = 0
for rel in PAGES:
    p = ROOT / rel; s = p.read_text(encoding='utf-8'); o = s
    # 1) readIn 형태: if(!FMT bd)){er('e-bd','…');bad=bad||'bd'}  (+ 상대 bd2, two&& 형태)
    pat = re.compile(r"(if\((two&&)?!/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$/\.test\((bd2?)\)\)\{er\('(e-bd2?)','[^']*'\);bad=bad\|\|'(bd2?)'\})(?!else if\((two&&)?\((bd2?)<'1930)")
    def rep(m):
        two, v, eid, f = m.group(2) or '', m.group(3), m.group(4), m.group(5)
        msg = MSG if v == 'bd' else '상대 생년월일은 ' + MSG
        return m.group(1) + f"else if({two}{rng(v)}){{er('{eid}','{msg}');bad=bad||'{f}'}}"
    s = pat.sub(rep, s)
    # 2) ko/index.html 무료 미리보기 형태: ...$('bd').focus();return}
    pat2 = re.compile(r"(if\(!/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$/\.test\(bd\)\)\{er\('e-bd','[^']*'\);\$\('bd'\)\.focus\(\);return\})(?!if\(\(bd<'1930)")
    s = pat2.sub(lambda m: m.group(1) + f"if({rng('bd')}){{er('e-bd','{MSG}');$('bd').focus();return}}", s)
    k = s.count("<'1930-01-01'||")
    if s != o: p.write_text(s, encoding='utf-8')
    print(rel, k); n_total += k
print('total', n_total)
