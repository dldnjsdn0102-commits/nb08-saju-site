#!/usr/bin/env python3
"""jc1 (NB08 12/23): ja/order.html — while Gumroad 年運(red-thread-ja-year/-b) and
恋愛＋相性(red-thread-ja-love-compat) are unpublished (board row 660), close them on the
Japanese order page so customers are not sent to a 'not currently for sale' page, and
point them to the open 未来のパートナー診断.

usage: patch_jc1.py <ja/order.html>            apply (idempotent: prints 'already')
       patch_jc1.py <ja/order.html> --revert   undo (when 660 is solved)
Price, order code, checkout code: unchanged.
"""
import sys, re

p = sys.argv[1]
rev = '--revert' in sys.argv
s = open(p, encoding='utf-8').read()

OPEN_OLD = "const OPEN=['year','spouse','lovecompat'];"
OPEN_NEW = "const OPEN=['spouse'];/*jc1-open 12/23: 年運·恋愛＋相性 Gumroad 비공개(보드 660) 동안 닫음 — 공개되면 tools/patch_jc1.py --revert*/"

SET_OLD = " $('pay').textContent=CHECKOUT_URL?'お支払いへ進む':'まもなく受付開始'};"
SET_NEW = (" $('pay').textContent=CHECKOUT_URL?'お支払いへ進む':'まもなく受付開始';"
           "/*jc1-note*/if(!OPEN.includes(v))err('e-prod','この鑑定は準備中です（まもなく受付開始）。いま受付中は「未来のパートナー診断」¥1,980 です。')};")

PAY_OLD = "if(!CHECKOUT_URL){$('payinfo').textContent='この鑑定はまもなく受付を始めます。';return}"
PAY_NEW = ("if(!CHECKOUT_URL){/*jc1-pay*/const pi=$('payinfo');pi.textContent='この鑑定はまもなく受付を始めます。いま受付中：';"
           "const a=document.createElement('a');a.href='#spouse';a.textContent='未来のパートナー診断 ¥1,980 →';"
           "a.style.cssText='color:inherit;font-weight:700;display:inline-block;padding:10px 0;min-height:44px';"
           "a.addEventListener('click',e=>{e.preventDefault();pi.textContent='';$('edit').click();setProd('spouse');"
           "try{history.replaceState(null,'','#spouse')}catch(_){}setTimeout(()=>{const b=$('spbox');b&&b.scrollIntoView({block:'center'})},60)});"
           "pi.append(a);return}")

pairs = [(OPEN_OLD, OPEN_NEW), (SET_OLD, SET_NEW), (PAY_OLD, PAY_NEW)]
if rev:
    pairs = [(b, a) for a, b in pairs]
    if 'jc1-open' not in s:
        print('already reverted'); sys.exit(0)
else:
    if 'jc1-open' in s:
        print('already'); sys.exit(0)

for a, b in pairs:
    n = s.count(a)
    if n != 1:
        sys.exit(f'FAIL: anchor found {n} times: {a[:60]}')
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8').write(s)
print('reverted' if rev else 'applied')
