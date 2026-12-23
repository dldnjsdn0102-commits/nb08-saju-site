#!/usr/bin/env python3
"""pv1: 영어 주문서(order.html) 무료 미리보기 → 'Get my full reading' 흐름 고침
① 미리보기에서 돌아오면 입력이 전부 비어 있던 것 → 입력값을 sessionStorage(이 탭, 1시간)에 두었다가
   ?pv=1 로 돌아오면 복원하고 확인 화면('Is this right?' + 결제 버튼)을 바로 띄움
③ Compatibility 무료 미리보기가 'name missing or too long'으로 항상 실패하던 것(2인 코드 A||B를 그대로 넘김) → 첫 사람 코드만 넘김
② 미리보기 맨 아래 'In your full 28-page reading'(PDF 설명)이 고른 상품과 무관하게 나오던 것 →
   고른 상품 이름·가격·설명으로 바꿈(PDF를 고른 경우는 그대로), 버튼에 가격
사용: python3 patch_pv1.py <order.html>   (제자리 수정, 두 번 적용 안 됨)
"""
import sys
path = sys.argv[1]
s = open(path, encoding='utf-8').read()
if 'pv1:' in s:
    print('already patched'); sys.exit(0)
A = "function preview(code){try{const pv=(document.querySelector('input[name=prod]:checked')||{}).value||'';let h=NB08Mini.build(code);"
assert s.count(A) == 1, 'preview head'
s = s.replace(A, A.replace("let h=NB08Mini.build(code);", "pvSave(pv);code=String(code||'').split('||')[0].split('##')[0];let h=NB08Mini.build(code);"))
B = "window.scrollTo(0,0)}catch(e){$('payinfo')"
assert s.count(B) == 1, 'preview tail'
s = s.replace(B, "pvUpsell(pv);" + B)
END = "})();\n</script></main><footer"
assert s.count(END) == 1, 'iife end'
JS = r"""
// pv1: 무료 미리보기 왕복 시 입력 유지 + 미리보기 끝 상자를 고른 상품에 맞춤
const PVK='nb08pv';
function pvSave(pv){try{const f={};document.querySelectorAll('#form input,#form select').forEach(e=>{const c=e.type==='checkbox'||e.type==='radio';if(!e.id&&!e.name)return;f[e.id?e.id:'n:'+e.name+':'+e.value]=c?e.checked:e.value});sessionStorage.setItem(PVK,JSON.stringify({f,place,pplace,prod:pv,t:Date.now()}))}catch(e){}}
function pvLabel(pv){const r=document.querySelector('input[name=prod][value="'+pv+'"]');const l=r&&r.closest('label');const t=l?l.innerText.replace(/\s+/g,' ').trim():'';return {price:(t.match(/\$\d+/)||[''])[0],desc:(l&&l.querySelector('p,small,.d,span:last-child')||{}).textContent||''}}
const PVL=(()=>{const o={};document.querySelectorAll('input[name=prod]').forEach(r=>{o[r.value]=pvLabel(r.value)});return o})();
function pvUpsell(pv){try{if(!pv||pv==='pdf'||!PRODUCTS[pv])return;const box=document.querySelector('.card.lock');if(!box)return;const L=PVL[pv]||{};const name=PRODUCTS[pv].h.replace(/^Your /,'');const h=box.querySelector('h2'),ul=box.querySelector('ul');
 if(h)h.textContent='In your full '+name+(L.price?' · '+L.price:'');
 if(ul){ul.textContent='';[L.desc.trim()||PRODUCTS[pv].l.split(' Takes ')[0],'Built from the same birth details you just entered — you won’t need to type them again.'].forEach(t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li)})}
 document.querySelectorAll('a[href^="order.html"]').forEach(a=>{if(/full reading/i.test(a.textContent)&&L.price)a.textContent='Get my full reading · '+L.price+' →'})}catch(e){}}
(()=>{try{if(!/(^|&)pv=1(&|$)/.test(location.search.slice(1)))return;const s=JSON.parse(sessionStorage.getItem(PVK)||'null');if(!s||Date.now()-s.t>36e5)return;const h=location.hash.slice(1);if(s.prod&&h&&s.prod!==h)return;
 const set=(e,v)=>{if(e.type==='checkbox'||e.type==='radio'){if(e.checked!==v){e.checked=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}else if(e.value!==v){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};
 const ks=Object.keys(s.f).sort((a,b)=>(/(^|-)dd$/.test(a))-(/(^|-)dd$/.test(b)));
 for(const k of ks){const v=s.f[k];if(k==='city'||k==='p-city')continue;if(k.startsWith('n:')){const p=k.split(':');const e=[...document.querySelectorAll('#form input[name="'+p[1]+'"]')].find(x=>x.value===p.slice(2).join(':'));if(e&&e.name!=='prod')set(e,v)}else{const e=document.getElementById(k);if(e)set(e,v)}}
 if(s.place){place=s.place;$('city').value=place.name+', '+place.country;showTz()}
 if(s.pplace){pplace=s.pplace;$('p-city').value=pplace.name+', '+pplace.country;$('p-tz').textContent='✓ '+pplace.zone.replace(/_/g,' ')}
 setTimeout(()=>{try{$('form').requestSubmit()}catch(e){}},80)}catch(e){}})();
"""
s = s.replace(END, JS + END)
open(path, 'w', encoding='utf-8').write(s)
print('patched', path)
