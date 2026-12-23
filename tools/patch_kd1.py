#!/usr/bin/env python3
"""kd1 v2: 한국어 주문서 — 생년월일 1995-01-01·시각 12:00 기본값 그대로 결제 누르면 한 번 확인.
사용: python3 tools/patch_kd1.py <ko 폴더>   (ko/, ko/love/ ... ko/akyeon/ 의 index.html)
기존 코드·가격·결제 처리·주문 코드 무변경. </body> 앞 <script id="kd1"> 한 덩어리(있으면 v2로 바꿔 끼움).
v2(카드 700): ① 빈칸·형식 오류가 있으면 kd1을 띄우지 않고 페이지 자체 검사(빈칸 오류)가 먼저 보이게
 ④(12/24 한국어점검) 확인 상자를 띄울 땐 앞서 떠 있던 빈칸 오류(예: 동의에 체크해 주세요)를 숨김 — 모든 칸이 맞을 때만 뜨므로 남은 오류는 지난 것
 ② 두 사람 상품은 '내 생년월일…'/'상대 생년월일…' ③ 무료 미리 보기(#pv·#pres) 결과 위에 기본값 그대로면 한 줄 안내."""
import sys, os, re
SNIP = r'''<script id="kd1">(function(){var f=document.getElementById('f');if(!f)return;
var D='1995-01-01',T='12:00',touched={},G=function(i){return document.getElementById(i)};
['bd','bt','bd2','bt2'].forEach(function(id){var e=G(id);if(!e)return;var o=e.value;['input','change'].forEach(function(t){e.addEventListener(t,function(){if(e.value!==o)touched[id]=1;if(box)box.hidden=true})})});
var asked=false,box=null;
function ready(){var i,e,v;
for(i of ['nm','nm2']){e=G(i);if(e&&!e.value.trim())return false}
for(i of ['bd','bd2']){e=G(i);if(e&&!/^\d{4}-\d{2}-\d{2}$/.test(e.value))return false}
for(i of ['bp','bp2','spg','spa']){e=G(i);if(e&&(!e.value||(e.value==='x'&&!f.getAttribute('data-abroad3'))))return false}
e=G('em');if(e&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value.trim()))return false;
e=G('ph');if(e&&!/^01\d{8,9}$/.test(e.value.replace(/\D/g,'')))return false;
e=G('ag');if(e&&!e.checked)return false;
v=['m1','m2','m3','m4'].map(function(k){var x=G(k);return x?x.value:''}).filter(Boolean).length;if(v&&v<4)return false;
return true}
function show(lines){if(!box){box=document.createElement('div');box.id='kd1msg';box.setAttribute('role','alert');box.style.cssText='margin:14px 0;padding:14px 16px;border:2px solid #e0a040;border-radius:12px;background:rgba(224,160,64,.12);color:inherit;font-size:16px;line-height:1.6';var g=G('go');(g&&g.parentNode?g.parentNode:f).insertBefore(box,g&&g.parentNode?g:null)}
box.innerHTML='<b>결제 전에 확인해 주세요</b><br>'+lines.join('<br>')+'<br>맞으면 <b>버튼을 한 번 더</b> 눌러 주세요.';[].forEach.call(f.querySelectorAll('.err'),function(e){e.hidden=true});box.hidden=false;try{box.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
document.addEventListener('submit',function(ev){if(ev.target!==f||asked)return;if(!ready())return;
var two=G('bd2'),L=[];
[['bd','bt','bu',''],['bd2','bt2','bu2','상대 ']].forEach(function(p){var d=G(p[0]);if(!d||!d.value)return;
if(p[0]==='bd'&&two&&two.value)p[3]='내 ';
if(d.value===D&&!touched[p[0]])L.push('· '+p[3]+'생년월일이 처음 들어 있던 <b>1995년 1월 1일</b> 그대로예요.');
var t=G(p[1]),u=G(p[2]);
if(t&&!t.disabled&&t.value===T&&!touched[p[1]]&&!(u&&u.checked))L.push('· '+p[3]+'태어난 시각이 <b>12:00</b> 그대로예요. 모르면 \'시각을 몰라요\'에 체크해 주세요.')});
if(!L.length)return;ev.preventDefault();ev.stopImmediatePropagation();asked=true;show(L)},true);
['pv','pres'].forEach(function(id){var o=G(id);if(!o||!window.MutationObserver)return;
new MutationObserver(function(){var d=G('bd');if(o.hidden||!d||d.value!==D||touched.bd||G('kd1pv'))return;if(!o.textContent.trim())return;
var n=document.createElement('p');n.id='kd1pv';n.setAttribute('role','note');n.style.cssText='margin:0 0 12px;padding:10px 14px;border:2px solid #e0a040;border-radius:12px;background:rgba(224,160,64,.12);font-size:16px;line-height:1.6';
n.innerHTML='생년월일이 처음 값(<b>1995년 1월 1일</b>) 그대로예요 — 내 생일로 바꾸면 결과가 달라져요.';o.insertBefore(n,o.firstChild)}).observe(o,{childList:true,subtree:false})});
})();</script>
'''
root = sys.argv[1]; n = 0
for dp, dn, fn in os.walk(root):
    if 'index.html' not in fn: continue
    p = os.path.join(dp, 'index.html'); s = open(p, encoding='utf-8').read()
    if 'value="1995-01-01"' not in s or '<form id="f"' not in s: continue
    if 'id="kd1"' in s:
        s2 = re.sub(r'<script id="kd1">.*?</script>\n?', lambda m: SNIP, s, count=1, flags=re.S)
    else:
        i = s.rfind('</body>'); assert i > 0, p
        s2 = s[:i] + SNIP + s[i:]
    if s2 != s:
        open(p, 'w', encoding='utf-8').write(s2); n += 1; print('patched', p)
print('total', n)
