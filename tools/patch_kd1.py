#!/usr/bin/env python3
"""kd1: 한국어 주문서 — 생년월일 1995-01-01·시각 12:00 기본값 그대로 결제 누르면 한 번 확인.
사용: python3 tools/patch_kd1.py <ko 폴더>   (ko/, ko/love/ ... ko/akyeon/ 의 index.html)
기존 코드·가격·결제 처리 무변경. </body> 앞에 <script id="kd1"> 한 덩어리만 넣음(이미 있으면 건너뜀)."""
import sys, os
SNIP = r'''<script id="kd1">(function(){var f=document.getElementById('f');if(!f)return;
var D='1995-01-01',T='12:00',touched={};
['bd','bt','bd2','bt2'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var o=e.value;['input','change'].forEach(function(t){e.addEventListener(t,function(){if(e.value!==o)touched[id]=1;if(box)box.hidden=true})})});
var asked=false,box=null;
function show(lines){if(!box){box=document.createElement('div');box.id='kd1msg';box.setAttribute('role','alert');box.style.cssText='margin:14px 0;padding:14px 16px;border:2px solid #e0a040;border-radius:12px;background:rgba(224,160,64,.12);color:inherit;font-size:16px;line-height:1.6';var g=document.getElementById('go');(g&&g.parentNode?g.parentNode:f).insertBefore(box,g&&g.parentNode?g:null)}
box.innerHTML='<b>결제 전에 확인해 주세요</b><br>'+lines.join('<br>')+'<br>맞으면 <b>버튼을 한 번 더</b> 눌러 주세요.';box.hidden=false;try{box.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
document.addEventListener('submit',function(ev){if(ev.target!==f||asked)return;
var two=document.getElementById('bd2'),L=[];
[['bd','bt','bu',''],['bd2','bt2','bu2','두 번째 사람 ']].forEach(function(p){var d=document.getElementById(p[0]);if(!d||!d.value)return;
if(p[0]==='bd'&&two&&two.value)p[3]='첫 번째 사람 ';
if(d.value===D&&!touched[p[0]])L.push('· '+p[3]+'생년월일이 처음 들어 있던 <b>1995년 1월 1일</b> 그대로예요.');
var t=document.getElementById(p[1]),u=document.getElementById(p[2]);
if(t&&!t.disabled&&t.value===T&&!touched[p[1]]&&!(u&&u.checked))L.push('· '+p[3]+'태어난 시각이 <b>12:00</b> 그대로예요. 모르면 \'시각을 몰라요\'에 체크해 주세요.')});
if(!L.length)return;ev.preventDefault();ev.stopImmediatePropagation();asked=true;show(L)},true);
})();</script>
'''
root = sys.argv[1]; n = 0
for dp, dn, fn in os.walk(root):
    if 'index.html' not in fn: continue
    p = os.path.join(dp, 'index.html'); s = open(p, encoding='utf-8').read()
    if 'id="kd1"' in s or 'value="1995-01-01"' not in s or '<form id="f"' not in s: continue
    i = s.rfind('</body>'); assert i > 0, p
    open(p, 'w', encoding='utf-8').write(s[:i] + SNIP + s[i:]); n += 1; print('patched', p)
print('total', n)
