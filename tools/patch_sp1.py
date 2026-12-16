#!/usr/bin/env python3
"""sp1: add the 'Future Partner' (spouse) reading to order.html.
usage: python3 tools/patch_sp1.py order.html   (idempotent; marker /* sp1 */)
- PRODUCTS.spouse (url red-thread-future-partner) — NOT added to OPEN: checkout shows 'soon'
  until the Gumroad product exists; then add 'spouse' to OPEN (one word).
- radio in #pick, + a 'portrait' box (who you picture: man/woman/either; appearance chosen by
  the customer, never guessed). Order code suffix: '~sp:<g>.<a>' e.g. '~sp:m.eastasian'.
"""
import sys,re
p=sys.argv[1];s=open(p,encoding='utf-8').read()
if '/* sp1 */' in s: print('already');sys.exit(0)
def rep(old,new,cnt=1):
    global s
    if s.count(old)!=cnt: sys.exit('anchor not found: '+old[:60])
    s=s.replace(old,new)
# 1 product
rep(" pick3:{url:'https://deloshop.gumroad.com/l/red-thread-pick-3'",
 " spouse:{url:'https://deloshop.gumroad.com/l/red-thread-future-partner',sp:1,h:'Your Future Partner Reading',l:'Fourteen things your birth chart suggests about the person you are drawn to — their likely look and nature, when and where you may meet — with an AI portrait you choose the look of. For reflection and fun. Takes 1 minute.',nx:'Your reading link arrives by email within about a day, with your AI portrait. It opens on any phone, no app needed.'},/* sp1 */\n pick3:{url:'https://deloshop.gumroad.com/l/red-thread-pick-3'")
# 2 radio (before pick3 label)
rep(' <label class="best"><input type="radio" name="prod" value="pick3">',
 ' <label><input type="radio" name="prod" value="spouse"><b>Future Partner <span class="tag">New</span></b><span class="pr">$14</span><small>14 traits of the person your chart leans toward, when and where you may meet, plus an AI portrait whose look you choose.</small></label>\n <label class="best"><input type="radio" name="prod" value="pick3">')
# 3 portrait box (before partner checkbox)
box='''<div id="spbox" hidden><!-- sp1 -->
 <div class="ptitle">Your AI portrait</div>
 <p class="hint" style="margin:0 0 14px">The portrait is an AI-made imaginary person, not a real face or a prediction. You choose how they look; your chart adds the mood and style.</p>
 <div class="f"><label for="sp-g">I picture</label><select id="sp-g"><option value="">Choose…</option><option value="m">a man</option><option value="w">a woman</option><option value="x">either — surprise me</option></select><div class="err" id="e-sp-g" hidden></div></div>
 <div class="f"><label for="sp-a">Their appearance</label><select id="sp-a"><option value="">Choose…</option><option value="eastasian">East Asian</option><option value="southasian">South Asian</option><option value="seasian">Southeast Asian</option><option value="black">Black</option><option value="white">White</option><option value="latino">Latino / Hispanic</option><option value="mena">Middle Eastern / North African</option><option value="mixed">Mixed</option></select><div class="err" id="e-sp-a" hidden></div></div>
</div>
 <label class="chk" id="pwithl" hidden>'''
rep(' <label class="chk" id="pwithl" hidden>',box)
# 4 show/hide box in setProd
rep("$('p3box').hidden=v!=='pick3';syncTwo();",
 "$('p3box').hidden=v!=='pick3';$('spbox').hidden=v!=='spouse';syncTwo();")
# 5 code suffix at checkout
rep("$('pay').addEventListener('click',()=>{const code=$('pay').dataset.code+",
 "$('pay').addEventListener('click',()=>{if(PROD==='spouse'){const g=$('sp-g').value,a=$('sp-a').value;if(!g||!a){$('edit').click();setTimeout(()=>{err(!g?'e-sp-g':'e-sp-a','Please choose this for your portrait.');(!g?$('sp-g'):$('sp-a')).focus()},50);return}}const code=$('pay').dataset.code+(PROD==='spouse'?'~sp:'+$('sp-g').value+'.'+$('sp-a').value:'')+")
open(p,'w',encoding='utf-8').write(s);print('ok')
