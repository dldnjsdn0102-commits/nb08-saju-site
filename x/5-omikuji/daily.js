/* 세일즈 실험 5 omikuji — '오늘의 한마디(매일 바뀜)' 상자 (12/24 실험5, 경쟁 서비스 bestcalendar.jp/tools/omikuji의 '今日の小さな一歩·매일 다시 오기'를 옮김).
   - 결과(.stage)가 뜨면 그 아래에 상자 1개: 오늘(KST) 일간이 내 일간에 무엇(十神)인지로 고른 한마디 10종 + '내일 바뀝니다' + 무료 오늘의 운세 링크.
   - 올해 운세(제비)는 그대로 고정. 한마디만 날짜에 따라 바뀜 → 정월 동안 다시 올 이유.
   - 연속 방문 일수는 이 브라우저 localStorage('x5omi_days')에만. 서버로 보내는 것 없음(비콘은 경로만). */
(function(){
  var JA=(document.documentElement.lang||'').indexOf('ja')===0;
  var ST='甲乙丙丁戊己庚辛壬癸';
  var GN=[['比肩','劫財'],['食神','傷官'],['偏財','正財'],['偏官','正官'],['偏印','正印']];
  var TX={
    '比肩':['今日は「自分のペース」が味方の日。人に合わせすぎず、決めたことを一つ進めて。','A day to trust your own pace. Do not over-adjust to others — move one thing you already decided.'],
    '劫財':['張り合う気持ちが力になる日。ただ、お金の貸し借りと衝動買いはひと呼吸おいて。','Friendly rivalry gives you energy today. Pause before lending money or impulse buying.'],
    '食神':['楽しむほど運が回る日。おいしいものを食べる、好きなことに30分使う、が今日の開運。','Enjoyment turns your luck today. A good meal or 30 minutes on something you love is the move.'],
    '傷官':['言葉が冴える日。思いついたことはメモに。言い方だけは、いつもより柔らかく。','Your words are sharp today. Write ideas down — and say things a little more softly than usual.'],
    '偏財':['人の縁が動く日。久しぶりの人に一言送ると、思わぬ話が来るかも。','Connections move today. A quick message to someone you have not talked to in a while may open something.'],
    '正財':['コツコツが報われる日。片づけ・家計の見直し・やり残しを一つ終わらせて。','Steady effort pays today. Tidy up, check your budget, or finish one leftover task.'],
    '偏官':['少し忙しくなりやすい日。頼まれごとは全部受けず、順番を決めると乗り切れる。','A busier day. Do not take on every request — set an order and you will get through it.'],
    '正官':['きちんとした振る舞いが見られる日。約束の時間と身だしなみを丁寧に。','People notice how you carry yourself today. Be on time and put a little care into how you look.'],
    '偏印':['ひとりの時間が冴える日。調べもの・読書・計画づくりに向いています。','Your alone time is sharp today — good for research, reading or making a plan.'],
    '正印':['助けが入りやすい日。迷ったら、目上の人や詳しい人に聞いてみて。','Help comes easily today. When unsure, ask someone older or more experienced.']};
  var EN={'比肩':'Companion','劫財':'Rival','食神':'Joy','傷官':'Expression','偏財':'Connection','正財':'Steady gains','偏官':'Pressure','正官':'Duty','偏印':'Insight','正印':'Support'};
  function kst(){var d=new Date(Date.now()+9*3600e3);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),s:d.toISOString().slice(0,10),w:d.getUTCDay()}}
  function god(d,o){var ed=Math.floor(d/2),eo=Math.floor(o/2),same=(d%2)===(o%2);return GN[(eo-ed+5)%5][same?0:1]}
  function streak(today){var a=[];try{a=JSON.parse(localStorage.getItem('x5omi_days')||'[]');if(!Array.isArray(a))a=[]}catch(e){return 1}
    if(a.indexOf(today)<0)a.push(today);a=a.filter(function(x){return /^\d{4}-\d{2}-\d{2}$/.test(x)}).sort().slice(-30);
    try{localStorage.setItem('x5omi_days',JSON.stringify(a))}catch(e){}
    var n=1,t=Date.parse(today+'T00:00:00Z');while(a.indexOf(new Date(t-n*864e5).toISOString().slice(0,10))>=0)n++;return n}
  function bc(p){try{if(typeof window.beacon==='function')window.beacon(location.pathname.replace(/\/?$/,'/')+p)}catch(e){}}
  function build(){var out=document.getElementById('out');if(!out||out.hidden)return;var st=out.querySelector('.stage');if(!st||document.getElementById('x5d'))return;
    var bd=document.getElementById('bd'),late=document.getElementById('late');if(!bd||!window.OM||!window.TIMING)return;
    var R=null;try{R=window.OM.calc(bd.value,late&&late.checked)}catch(e){R=null}if(!R)return;
    var k=kst(),P=null;try{P=window.TIMING.pillars({y:k.y,m:k.m,d:k.d,h:12,mi:0,tz:'UTC',lon:0,hourUnknown:true})}catch(e){return}
    var ts=ST.indexOf(P.day[0]);if(ts<0)return;var g=god(R.ds,ts),n=streak(k.s);
    var DJ='日月火水木金土'[k.w],DE=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][k.w],ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][k.m-1];
    var box=document.createElement('section');box.id='x5d';box.setAttribute('aria-labelledby','x5d-h');
    box.style.cssText='margin:0 0 18px;padding:16px 16px 14px;border-radius:18px;background:linear-gradient(160deg,#2a1416,#17131a 65%);border:1px solid rgba(240,194,122,.5);box-shadow:0 1px 0 rgba(255,255,255,.08) inset,0 16px 30px -14px rgba(0,0,0,.75);color:#f6ecdc';
    var head=JA?'今日の一言 <small style="font-size:16px;font-weight:700;color:#f0c27a">毎日かわります</small>':'Today’s line <small style="font-size:16px;font-weight:700;color:#f0c27a">changes daily</small>';
    var md=k.s.slice(5),SPJ={'01-01':'元日','01-02':'三が日','01-03':'三が日','01-07':'七草','01-11':'成人の日','02-03':'節分','02-04':'立春','02-14':'バレンタイン'},SPE={'01-01':'New Year’s Day','02-04':'Ipchun — the Saju year begins','02-14':'Valentine’s Day'};
    var spj=SPJ[md]?'【'+SPJ[md]+'】':'',spe=SPE[md]?SPE[md]+' · ':'';
    var date=JA?(spj+k.m+'月'+k.d+'日（'+DJ+'）・'+P.day+'の日 — あなたには「'+g+'」の日'):(spe+DE+', '+ME+' '+k.d+' — for you, a “'+EN[g]+'” day');  // 특별한 날 표시(12/24 추가, 1/11 成人の日=2027년 1월 둘째 월요일)
    var more=JA?'明日になると一言がかわります。おみくじの運勢（2027年）はそのままです。':'Tomorrow brings a new line. Your 2027 slip stays the same.';
    var stk=n>=2?(JA?'🔥 '+n+'日続けて来てくれました':'🔥 '+n+' days in a row'):'';
    var href=JA?'/ja/today/?ref=x5_omikuji_daily':'/today/?ref=x5_omikuji_en_daily';
    var su=location.origin+(JA?'/x/5-omikuji/?ref=x5_omikuji_dl':'/x/5-omikuji/en/?ref=x5_omikuji_en_dl'),stx=JA?('今日の一言（サジュおみくじ）：'+TX[g][0]+' あなたの今日の一言は？'):('Today’s Saju line for me: '+TX[g][1]+' What’s yours?');
    var sh=JA?('https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(su)+'&text='+encodeURIComponent(stx)):('https://www.threads.net/intent/post?text='+encodeURIComponent(stx)+'&url='+encodeURIComponent(su));
    var link=JA?'今日の運勢をくわしく見る（無料）→':'See today’s full fortune (free) →';
    box.innerHTML='<h2 id="x5d-h" style="margin:0 0 6px;font-family:\'Noto Serif JP\',serif;font-size:20px;line-height:1.4">'+head+'</h2>'+
      '<p style="margin:0 0 8px;font-size:16px;color:#d3c6b2">'+date+'</p>'+
      '<p style="margin:0 0 10px;font-size:17px;line-height:1.75;padding:12px 14px;border-radius:12px;background:linear-gradient(180deg,#fbf5e8,#efe3c8);color:#2a1a12;box-shadow:0 6px 14px rgba(0,0,0,.35)">'+TX[g][JA?0:1]+'</p>'+
      '<p style="margin:0 0 6px;font-size:16px;color:#d3c6b2">'+more+(stk?'<br><b style="color:#ffd9a0">'+stk+'</b>':'')+'</p>'+
      '<a id="x5d-a" href="'+href+'" style="display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:8px;border-radius:14px;border:1px solid rgba(240,194,122,.55);color:#f6ecdc;text-decoration:none;font-weight:700;font-size:16px;background:rgba(240,194,122,.08)">'+link+'</a>'+
      '<a id="x5d-s" href="'+sh+'" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:8px;border-radius:14px;color:#fff;text-decoration:none;font-weight:700;font-size:16px;background:'+(JA?'linear-gradient(180deg,#2ad66e,#06a94a)':'linear-gradient(180deg,#2b2b2b,#0b0b0b);border:1px solid rgba(246,236,220,.35)')+'">'+(JA?'今日の一言をLINEで送る':'Share today’s line on Threads')+'</a>';
    st.parentNode.insertBefore(box,st.nextSibling);
    document.getElementById('x5d-a').addEventListener('click',function(){bc('daily-link')});
    document.getElementById('x5d-s').addEventListener('click',function(){bc('daily-share')});
    if(!window.__x5dB){window.__x5dB=1;bc(n>=2?'daily-repeat':'daily')}}  // 비콘은 페이지당 한 번(다른 날짜로 다시 뽑아도 안 셈)
  function start(){var out=document.getElementById('out');if(!out)return;new MutationObserver(build).observe(out,{childList:true,attributes:true,attributeFilter:['hidden']});build()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.X5D={god:god,TX:TX};
})();
