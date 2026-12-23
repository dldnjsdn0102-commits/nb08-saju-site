#!/usr/bin/env python3
"""city1: 주문서 도시 검색 보강 (order.html · ja/order.html)
- 점·쉼표·하이픈 무시, saint→st, fort→ft, mount→mt (Washington DC, St Louis, Fort Worth)
- 별칭/옛 표기: NYC, LA, SF, DC, Bombay, Saigon, Pusan, Kiev ... (JA: ひらがな 주요 도시)
- (ja) 배경 그림 경로 404 고침
- 결과 0일 때 4글자 이상이면 한 글자 오타 허용(Seol → Seoul)
사용: python3 patch_city1.py <order.html> [ja]   (제자리 수정, 두 번 적용 안 됨)
"""
import sys, json
path = sys.argv[1]
ja = len(sys.argv) > 2 and sys.argv[2] == 'ja'
s = open(path, encoding='utf-8').read()
if 'city1:' in s:
    print('already patched'); sys.exit(0)
OLD = "C.filter(c=>norm(c[0]).startsWith(q)||norm(c[0]+' '+c[1]).includes(q)).slice(0,8)"
assert s.count(OLD) == 2, s.count(OLD)
NORM = "const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();"
assert s.count(NORM) == 1, 'norm line'

NY, LA, SF, DC = 'New York|USA', 'Los Angeles|USA', 'San Francisco|USA', 'Washington, D.C.|USA'
AL = {
 'nyc': NY, 'new york city': NY, 'ny': NY, 'manhattan ny': NY, 'brooklyn': NY, 'queens ny': NY, 'bronx': NY, 'the bronx': NY, 'staten island': NY,
 'la': LA, 'hollywood': LA, 'sf': SF, 'dc': DC, 'washington dc': DC, 'washington': DC, 'philly': 'Philadelphia|USA',
 'saigon': 'Ho Chi Minh City|Vietnam', 'hcmc': 'Ho Chi Minh City|Vietnam', 'bombay': 'Mumbai|India', 'calcutta': 'Kolkata|India',
 'madras': 'Chennai|India', 'bangalore': 'Bengaluru|India', 'gurgaon': 'Gurugram|India', 'peking': 'Beijing|China',
 'kiev': 'Kyiv|Ukraine', 'yangon': 'Rangoon|Myanmar', 'cdmx': 'Mexico City|Mexico', 'ciudad de mexico': 'Mexico City|Mexico',
 'mexico df': 'Mexico City|Mexico', 'hongkong': 'Hong Kong|Hong Kong', 'koln': 'Cologne|Germany', 'munchen': 'Munich|Germany',
 'den haag': 'The Hague|Netherlands', 'kl': 'Kuala Lumpur|Malaysia',
 'pusan': 'Busan|South Korea', 'inchon': 'Incheon|South Korea', 'taegu': 'Daegu|South Korea', 'kwangju': 'Gwangju|South Korea',
 'taejon': 'Daejeon|South Korea', 'cheju': 'Jeju|South Korea', 'soul': 'Seoul|South Korea',
 '서울': 'Seoul|South Korea', '부산': 'Busan|South Korea', '인천': 'Incheon|South Korea', '대구': 'Daegu|South Korea',
}
if ja:
    AL.update({
     'とうきょう': '東京|日本', 'トウキョウ': '東京|日本', 'おおさか': '大阪|日本', 'なごや': '名古屋|日本', 'よこはま': '横浜|日本',
     'さっぽろ': '札幌|日本', 'ふくおか': '福岡|日本', 'こうべ': '神戸|日本', 'きょうと': '京都|日本', 'せんだい': '仙台|日本',
     'ひろしま': '広島|日本', 'なは': '那覇|日本', '沖縄': '那覇|日本', 'おきなわ': '那覇|日本', 'そうる': 'ソウル|韓国',
     '서울': 'ソウル|韓国', '부산': '釜山|韓国', 'seoul': 'ソウル|韓国', 'soul': 'ソウル|韓国', 'pusan': '釜山|韓国',
    })
JS = ("\n// city1: 도시 검색 보강 — 구두점 무시·별칭·한 글자 오타 허용 (C 항목 [이름,나라,zone,경도])\n"
 "const nk=s=>norm(s).normalize('NFC').replace(/\\./g,'').replace(/[,'’\\-()]/g,' ').replace(/\\bsaint\\b/g,'st').replace(/\\bfort\\b/g,'ft').replace(/\\bmount\\b/g,'mt').replace(/\\s+/g,' ').trim();\n"
 "const CAL=" + json.dumps(AL, ensure_ascii=False, separators=(',', ':')) + ";\n"
 "const cK=c=>c._k||(c._k=[nk(c[0]),nk(c[0]+' '+c[1])]);\n"
 "function d1(a,b){if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;"
 "if(la===lb)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}\n"
 "function cfind(q){const k=nk(q);if(k.length<2)return[];const out=[],seen=new Set(),add=c=>{const id=c[0]+'|'+c[1];if(!seen.has(id)){seen.add(id);out.push(c)}};\n"
 " const byId=id=>C.find(c=>c[0]+'|'+c[1]===id);if(CAL[k]){const c=byId(CAL[k]);if(c)add(c)}\n"
 " if(/[^\\x00-\\x7f]/.test(k))for(const a in CAL)if(a!==k&&a.startsWith(k)){const c=byId(CAL[a]);if(c)add(c)}\n"
 " for(const c of C){if(out.length>=8)break;if(cK(c)[0].startsWith(k))add(c)}\n"
 " for(const c of C){if(out.length>=8)break;if(cK(c)[1].includes(k))add(c)}\n"
 " if(!out.length&&k.length>=4&&!/[^\\x00-\\x7f]/.test(k))for(const c of C){if(out.length>=5)break;const n=cK(c)[0];if(d1(k,n.slice(0,k.length))||d1(k,n.slice(0,k.length+1))||d1(k,n.slice(0,k.length-1)))add(c)}\n"
 " return out.slice(0,8)}\n")
s = s.replace(NORM, NORM + JS)
s = s.replace(OLD, 'cfind(q)')
if ja:  # 덤: ja/order.html 배경 그림 상대 경로 404(/ja/img/archive-bg.webp) → 절대 경로
    assert s.count('url(img/archive-bg.webp)') == 1
    s = s.replace('url(img/archive-bg.webp)', 'url(/img/archive-bg.webp)')
open(path, 'w', encoding='utf-8').write(s)
print('patched', path, 'aliases', len(AL))
