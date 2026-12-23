/* 세일즈 실험 1 — next (12/24 설계, 12/25 판정 뒤 합침 대기): '내 리포트함'(/my/·/ja/my/·/ko/my/)에서 산 리포트 목록이 뜨면,
   아직 안 산 상품 하나만 '다음에 읽을 리포트'로 보여 준다(값은 기존 상품 가격 그대로, 할인·기한·후기 없음).
   목록 그리기(#out의 .it b)를 지켜보기만 하고, 결제·조회 코드는 건드리지 않는다. 묶음(여러 개 상자)·전체 묶음을 산 사람에겐 안 보임.
   숫자: /x/1-next/show/<loc>, /x/1-next/cta/<loc>-<plan> (u 비움), 주문 도착 ref x1_next_my · x1_next_jamy · x1_next_komy */
(function(){try{
var path=location.pathname,loc=/^\/ja\/my\//.test(path)?'ja':/^\/ko\/my\//.test(path)?'ko':/^\/my\//.test(path)?'en':'';if(!loc)return;
var C={
 en:{ref:'x1_next_my',h:'Read next',s:'Picked from what is already in your reading box.',btn:'See this reading →',
  names:{year:'2027 Year Ahead',love:'Love Reading',compat:'Compatibility Reading',wealth:'Wealth Reading',career:'Career Reading',business:'Business Reading',spouse:'Future Partner Reading',glance:'2027 at a Glance',pdf:'Korean Saju Report (PDF)',luckcal:'My 2027 Lucky Day Calendar',pastlife:'Past-Life Ledger',everything:'Everything',complete:'2027 Complete',prosperity:'Prosperity',workpays:'Work That Pays',heart:'Heart'},
  stop:['everything','complete'],
  next:{year:'love',love:'compat',compat:'love',spouse:'love',wealth:'career',career:'wealth',business:'wealth',glance:'year',pdf:'year',luckcal:'year',pastlife:'love',prosperity:'career',workpays:'wealth',heart:'compat'},
  fall:['year','love','compat','wealth','career'],
  sell:{year:['2027 Year Ahead','$14','The Fire Goat year for you, month by month, with your strongest and most careful months.'],
   love:['Love','$14','How you love, who you pull in, and your love months in 2027.'],
   compat:['Compatibility','$14','Two charts read together: where you click and where you rub.'],
   wealth:['Wealth & Money','$14','How you earn, where money leaks, and your 2027 money months.'],
   career:['Career & Work','$14','Your working style, the path your chart leans toward, and your 2027 work months.']},
  url:function(p){return '/order.html?ref='+this.ref+'#'+p}},
 ja:{ref:'x1_next_jamy',h:'次に読むなら',s:'マイ鑑定書にある内容から、ひとつだけ選びました。',btn:'くわしく見る →',
  names:{year:'2027年の年運',spouse:'未来のパートナー診断',love:'恋愛運',compat:'相性',wealth:'金運',career:'仕事運',business:'事業運',everything:'すべてセット',glance:'2027年ひと目でわかる運勢',pdf:'韓国四柱推命レポート（PDF）',luckcal:'私だけの開運日カレンダー2027',lovecompat:'恋愛＋相性セット',pastlife:'前世帳簿'},
  stop:['everything'],
  next:{year:'spouse',spouse:'year',lovecompat:'year',love:'year',compat:'year',glance:'spouse',pdf:'spouse',luckcal:'spouse',pastlife:'spouse',wealth:'year',career:'year',business:'year'},
  fall:['year','spouse'],
  sell:{year:['2027年の年運','','丁未（ひのとひつじ）の一年を、月ごとに。いちばん追い風の月と、慎重にいきたい月まで。'],
   spouse:['未来のパートナー診断','¥1,980','命式が引き寄せやすい相手の14の特徴と、出会いの流れ。']},
  url:function(p){return '/ja/order.html?ref='+this.ref+'#'+p}},
 ko:{ref:'x1_next_komy',h:'다음에 읽기 좋은 리포트',s:'리포트함에 있는 리포트를 보고 하나만 골랐어요.',btn:'자세히 보기 →',
  names:{spouse_ko:'미래 배우자 사주',year_ko:'2027 신년운세',bundle_ko:'미래 배우자 + 2027 신년운세',love_ko:'연애운',mbti_ko:'사주 MBTI',compat_ko:'궁합',wealth_ko:'재물운',career_ko:'직업운',business_ko:'사업운',akyeon_ko:'흑선의 인연 장부',everything_ko:'전체 운세 묶음',luckcal_ko:'2027 나만의 행운 달력',pastlife_ko:'전생 장부'},
  stop:['everything_ko'],
  next:{year_ko:'love_ko',love_ko:'compat_ko',compat_ko:'love_ko',spouse_ko:'year_ko',bundle_ko:'love_ko',mbti_ko:'love_ko',akyeon_ko:'compat_ko',wealth_ko:'career_ko',career_ko:'wealth_ko',business_ko:'wealth_ko',luckcal_ko:'year_ko',pastlife_ko:'love_ko'},
  fall:['year_ko','love_ko','compat_ko','wealth_ko','career_ko'],
  own:{bundle_ko:['spouse_ko','year_ko']},
  sell:{year_ko:['2027 신년운세','9,900원','2027년 정미년을 달마다. 힘이 실리는 달과 조심할 달까지.'],
   love_ko:['연애운','9,900원','내가 사랑하는 방식, 끌리는 사람, 2027년 연애가 열리는 달.'],
   compat_ko:['궁합','12,900원','두 사람 사주를 함께 읽어요. 잘 맞는 곳과 부딪히는 곳.'],
   wealth_ko:['재물운','9,900원','돈을 버는 방식, 새는 곳, 2027년 재물 흐름이 좋은 달.'],
   career_ko:['직업운','9,900원','일하는 방식과 사주가 가리키는 길, 2027년 일의 흐름.']},
  url:function(p){return '/ko/'+p.replace(/_ko$/,'')+'/?ref='+this.ref}}
}[loc];
var bc=function(p){try{var u='https://delo-reading.deloshopdelo.workers.dev/v?h='+encodeURIComponent(location.hostname)+'&p='+encodeURIComponent('/x/1-next/'+p)+'&r=&u=';navigator.sendBeacon?navigator.sendBeacon(u):(new Image().src=u)}catch(e){}};
var rev={};for(var k in C.names)rev[C.names[k]]=k;
function pick(owned){
 for(var i=0;i<C.stop.length;i++)if(owned[C.stop[i]])return null;
 var o={};for(var p in owned){o[p]=1;(C.own&&C.own[p]||[]).forEach(function(x){o[x]=1})}
 var c=[];for(var q in owned){var n=C.next[q];if(n)c.push(n)}c=c.concat(C.fall);
 for(var j=0;j<c.length;j++)if(!o[c[j]]&&C.sell[c[j]])return c[j];return null}
function draw(out){
 var old=document.getElementById('x1n');if(old)old.remove();
 var bs=out.querySelectorAll('.it b');if(!bs.length)return;
 var owned={},box=false;for(var i=0;i<bs.length;i++){var t=bs[i].textContent.trim(),p=rev[t];if(p)owned[p]=1;else box=true}
 if(box)return; // 여러 개 상자(묶음)는 안에 무엇이 있는지 몰라 추천하지 않음
 var p=pick(owned);if(!p)return;var s=C.sell[p];
 var d=document.createElement('div');d.id='x1n';d.style.cssText='margin:22px 0 6px;padding:18px 18px 16px;border-radius:18px;border:1px solid rgba(255,184,173,.28);background:linear-gradient(160deg,#2a1719 0,#17151a 58%);box-shadow:0 14px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07)';
 var h=document.createElement('p');h.style.cssText='margin:0 0 4px;color:#e0574a;font-weight:800;font-size:16px;letter-spacing:.04em';h.textContent=C.h;
 var sm=document.createElement('p');sm.style.cssText='margin:0 0 12px;color:#cfc3b0;font-size:16px;line-height:1.6';sm.textContent=C.s;
 var nm=document.createElement('p');nm.style.cssText='margin:0 0 4px;font-size:20px;font-weight:800;line-height:1.4';nm.textContent=s[0]+(s[1]?' · '+s[1]:'');
 var ds=document.createElement('p');ds.style.cssText='margin:0 0 14px;font-size:16px;line-height:1.65;color:#e3d8c6';ds.textContent=s[2];
 var a=document.createElement('a');a.href=C.url(p);a.textContent=C.btn;a.style.cssText='display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:14px;background:linear-gradient(180deg,#d23b33,#a9281f);box-shadow:0 6px 16px rgba(192,50,43,.4),inset 0 1px 0 rgba(255,255,255,.22);color:#fff;font-weight:800;font-size:18px;text-decoration:none';
 a.addEventListener('click',function(){bc('cta/'+loc+'-'+p)});
 d.append(h,sm,nm,ds,a);out.appendChild(d);bc('show/'+loc)}
function init(){var out=document.getElementById('out');if(!out)return;var busy=false;
 new MutationObserver(function(){if(busy)return;busy=true;try{if(!document.getElementById('x1n')||out.querySelectorAll('.it').length)draw(out)}finally{setTimeout(function(){busy=false},0)}}).observe(out,{childList:true})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
}catch(e){}})();
