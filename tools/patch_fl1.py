#!/usr/bin/env python3
"""fl1 (NB08 12/23): order.html with no reading chosen (11 paid choices, no free way in) —
add one line under the intro: 'Not sure yet? Start with a free chart preview — no payment →'
→ /order.html?ref=order_list_free#free (fr1 free view). Removed once a reading is picked.
usage: patch_fl1.py <order.html>   (idempotent). Prices, order code, checkout: unchanged."""
import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
if '/*fl1*/' in s: print('already'); sys.exit(0)
a="$('pl').textContent='Every reading is built from your exact birth date, time and place. Pick one below, then enter your details once. From $3.';"
assert s.count(a)==1,'anchor'
add=("/*fl1*/try{if(!document.querySelector('.fl1')){const a=document.createElement('a');a.className='fl1';"
     "a.href='/order.html?ref=order_list_free#free';a.textContent='Not sure yet? Start with a free chart preview \u2014 no payment \u2192';"
     "a.style.cssText='display:inline-block;min-height:44px;padding:10px 0;font-size:17px;line-height:1.4;color:inherit;text-decoration:underline;font-weight:600';"
     "$('pl').after(a);document.querySelectorAll('input[name=prod]').forEach(r=>r.addEventListener('change',()=>a.remove(),{once:true}))}}catch(e){}")
s=s.replace(a,a+add)
open(p,'w',encoding='utf-8').write(s); print('patched')
