#!/usr/bin/env python3
"""NB08 sh1: free cards share bar (Web Share image + WhatsApp/X/LINE/copy) with ?ref=share-<ch> and share beacons.
usage: python3 patch_sh1.py <card.html> <slug>   (idempotent, marker 'sh1-share')"""
import sys, re
p, slug = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
if 'sh1-share' in s:
    print('already'); sys.exit(0)
btn = '<button class="btn ghost" id="cp" type="button">Copy share line</button>'
assert s.count(btn) == 1, 'cp button not found once'
bar = ('<!-- sh1-share --><div class="shb" id="shb">'
       '<button class="btn" id="sh-img" type="button">Share my card image</button>'
       '<div class="shg"><a class="btn ghost" id="sh-wa" target="_blank" rel="noopener">WhatsApp</a>'
       '<a class="btn ghost" id="sh-x" target="_blank" rel="noopener">X</a>'
       '<a class="btn ghost" id="sh-line" target="_blank" rel="noopener">LINE</a></div></div>')
s = s.replace(btn, bar + btn)
css = ('<style id="sh1css">.shg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
       '.shg .btn{margin-top:8px;font-size:17px;padding:0 4px}</style>')
s = s.replace('</head>', css + '</head>', 1)
old_cp = re.search(r"\$\('cp'\)\.onclick=\(\)=>\{navigator\.clipboard\.writeText\(R\.share\+' https://sajudelo\.com/free/" + re.escape(slug) + r"/'\)", s)
assert old_cp, 'cp handler not found'
s = s.replace(old_cp.group(0), "$('cp').onclick=()=>{sh1b('copy');navigator.clipboard.writeText(R.share+' '+sh1u('copy'))")
js = ('<script id="sh1js">/* sh1-share: share bar + beacons (NB08 A 97회차) */\n'
      'var SH1_SLUG=%r;\n' % slug +
      "function sh1u(ch){return 'https://sajudelo.com/free/'+SH1_SLUG+'/?ref=share-'+ch;}\n"
      "function sh1b(ch){try{var u='https://delo-reading.deloshopdelo.workers.dev/v?h='+encodeURIComponent(location.hostname)+'&p='+encodeURIComponent('/share/'+SH1_SLUG+'/'+ch)+'&r=&u=share-'+ch;if(navigator.sendBeacon)navigator.sendBeacon(u);else{var i=new Image();i.src=u;}}catch(e){}}\n"
      "function sh1t(){return (typeof R!=='undefined'&&R&&R.share)?R.share:'My Korean saju card. What\\'s yours?';}\n"
      "function sh1set(){var t=sh1t();\n"
      " document.getElementById('sh-wa').href='https://wa.me/?text='+encodeURIComponent(t+' '+sh1u('wa'));\n"
      " document.getElementById('sh-x').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(t)+'&url='+encodeURIComponent(sh1u('x'));\n"
      " document.getElementById('sh-line').href='https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(sh1u('line'))+'&text='+encodeURIComponent(t);}\n"
      "['wa','x','line'].forEach(function(c){var a=document.getElementById('sh-'+c);a.addEventListener('pointerdown',sh1set);a.addEventListener('focus',sh1set);a.addEventListener('click',function(){sh1set();sh1b(c);});});\n"
      "sh1set();\n"
      "document.getElementById('sh-img').onclick=function(){var b=this,img=document.getElementById('shot');sh1b('img');\n"
      " var t=sh1t()+' '+sh1u('img');\n"
      " if(!img||!img.src){return;}\n"
      " fetch(img.src).then(function(r){return r.blob();}).then(function(bl){var f=new File([bl],'my-saju-card.png',{type:bl.type||'image/png'});\n"
      "  if(navigator.canShare&&navigator.canShare({files:[f]})){return navigator.share({files:[f],text:t});}\n"
      "  var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='my-saju-card.png';document.body.appendChild(a);a.click();a.remove();b.textContent='Image saved — post it to your story';\n"
      " }).catch(function(){});};\n"
      '</script>')
s = s.replace('</body>', js + '</body>', 1) if '</body>' in s else s + js
open(p, 'w', encoding='utf-8').write(s)
print('ok')
