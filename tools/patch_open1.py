# 유료 이번 주·30일 화면 문장: 경고 있는 베스트 날, 낮은 점수 베스트 날, 실제로는 무난한 '쉬어 가는 날', 충 이유 뜻, 이달 기운만 있는 날
import sys
def sub(s,a,b):
    assert s.count(a)==1,(a[:60],s.count(a)); return s.replace(a,b)
# ---------- EN ----------
p='today/open/index.html'; s=open(p,encoding='utf-8').read()
s=sub(s,"""var LOWTIP={""","""var DOW={love:'Still the strongest day for love in this stretch, with one catch noted below. Reach out, but keep plans light.',money:'Still the strongest money day in this stretch, with one catch noted below. Good for a decision, but read the fine print first.',work:'Still the strongest work day in this stretch, with one catch noted below. Go ahead, and leave some slack in the schedule.',helper:'Still the strongest day to ask for help in this stretch, with one catch noted below. Ask, and confirm the time and place.'};
var DOQ={love:'The best of a quiet stretch for love. A short, easy message fits better than a big move.',money:'The best of a quiet stretch for money. Good for small sorting, not big commitments.',work:'The best of a quiet stretch for work. Good for steady progress rather than a big launch.',helper:'The best of a quiet stretch for help. A light check-in fits better than a big ask.'};
var LOWOK={love:'The lowest score in this stretch, but still a steady day. Nothing to avoid; just save the big talk for a brighter day.',money:'The lowest score in this stretch, but still a steady day. Fine for routine spending; save big decisions for a brighter day.',work:'The lowest score in this stretch, but still a steady day. Keep working as usual; save the big push for a brighter day.',helper:'The lowest score in this stretch, but still a steady day. Fine for everyday asks; save the big favor for a brighter day.'};
function warnOf(x){return !!(x.rel||x.gm||x.why.indexOf('clash')>=0)}
function doFor(x,t){return band(x.s)===0?DOQ[t]:warnOf(x)?DOW[t]:DO[t]}
function lowFor(x,t){return band(x.s)>0?LOWOK[t]:LOWTIP[t]}
var LOWTIP={""")
s=sub(s,""" clash:function(){return "the day's branch clashes with your day branch"},""",""" clash:function(t){return {love:"the day's branch clashes with your spouse seat (day branch), so moods can swing fast; don't test each other",money:"the day's branch clashes with your day branch, so money tends to move out fast; hold off on impulse buys",work:"the day's branch clashes with your day branch, so plans can change suddenly; leave slack in your schedule",helper:"the day's branch clashes with your day branch, so plans with others can shift; confirm times and places"}[t]},""")
s=sub(s,"""if(r.gm)w.push(GM(t));if(!w.length)w=['the day runs on '""","""if(r.gm)w.push(GM(t));if(w.length===1&&r.why.length===1&&r.why[0]==='month')w=['the day itself neither feeds nor blocks your '+NAME[t].toLowerCase()+' element ('+r.el+'), but the month\\'s energy carries '+r.el+', which lifts the day a little'];if(!w.length)w=['the day runs on '""")
s=sub(s,"""'</div><p>'+DO[t]+'</p><p class="why">Why: '""","""'</div><p>'+doFor(x,t)+'</p><p class="why">Why: '""")
s=sub(s,"""'</b><br>'+LOWTIP[t]+'</div>'""","""'</b><br>'+lowFor(x,t)+'<br><span class="why">Why: '+why(x,t)+'</span></div>'""")
open(p,'w',encoding='utf-8').write(s)
# ---------- JA ----------
p='ja/today/open/index.html'; s=open(p,encoding='utf-8').read()
s=sub(s,"""var LOWTIP={""","""var DOW={love:'この期間で恋愛にいちばん強い日ですが、下に注意点がひとつあります。連絡はしつつ、約束は軽めに。',money:'この期間で金運にいちばん強い日ですが、下に注意点がひとつあります。決めごとはいいですが、細かい条件を先に確認して。',work:'この期間で仕事にいちばん強い日ですが、下に注意点がひとつあります。進めてOK、ただ予定に余裕を。',helper:'この期間で人に頼るのにいちばん強い日ですが、下に注意点がひとつあります。お願いはしつつ、時間と場所をもう一度確認して。'};
var DOQ={love:'恋愛は静かな期間の中でいちばんいい日。大きな一歩より、短く気軽なメッセージが合います。',money:'金運は静かな期間の中でいちばんいい日。大きな決断より、小さな整理に向いています。',work:'仕事は静かな期間の中でいちばんいい日。大きな始動より、着実に進めるのに向いています。',helper:'人の助けは静かな期間の中でいちばんいい日。大きなお願いより、軽い声かけが合います。'};
var LOWOK={love:'この期間でいちばん低いスコアですが、ふだん通りの日です。避けることはなく、大事な話だけ明るい日に。',money:'この期間でいちばん低いスコアですが、ふだん通りの日です。日常の出費は問題なし、大きな決断だけ明るい日に。',work:'この期間でいちばん低いスコアですが、ふだん通りの日です。いつも通り進めて、大きな勝負だけ明るい日に。',helper:'この期間でいちばん低いスコアですが、ふだん通りの日です。日常の頼みごとは問題なし、大きなお願いだけ明るい日に。'};
function warnOf(x){return !!(x.rel||x.gm||x.why.indexOf('clash')>=0)}
function doFor(x,t){return band(x.s)===0?DOQ[t]:warnOf(x)?DOW[t]:DO[t]}
function lowFor(x,t){return band(x.s)>0?LOWOK[t]:LOWTIP[t]}
var LOWTIP={""")
s=sub(s,""" clash:function(){return "その日の地支があなたの日支と冲"},""",""" clash:function(t){return {love:"その日の地支があなたの日支（配偶者の座）と冲し、気持ちが揺れやすい。相手を試すような言葉は控えて",money:"その日の地支があなたの日支と冲し、お金が出ていきやすい。衝動買いは先送りに",work:"その日の地支があなたの日支と冲し、予定が急に変わりやすい。スケジュールに余裕を",helper:"その日の地支があなたの日支と冲し、人との約束が変わりやすい。時間と場所をもう一度確認して"}[t]},""")
s=sub(s,"""if(r.gm)w.push(GM(t));if(!w.length)w=['その日は「'""","""if(r.gm)w.push(GM(t));if(w.length===1&&r.why.length===1&&r.why[0]==='month')w=['その日自体はあなたの'+NAME[t]+'の五行「'+ELJ[r.el]+'」を強めも弱めもしませんが、その月の気が「'+ELJ[r.el]+'」で、少し後押ししています'];if(!w.length)w=['その日は「'""")
s=sub(s,"""'</div><p>'+DO[t]+'</p><p class="why">理由：'""","""'</div><p>'+doFor(x,t)+'</p><p class="why">理由：'""")
s=sub(s,"""'</b><br>'+LOWTIP[t]+'</div>'""","""'</b><br>'+lowFor(x,t)+'<br><span class="why">理由：'+why(x,t)+'</span></div>'""")
open(p,'w',encoding='utf-8').write(s)
print('ok')
