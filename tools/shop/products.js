// 붉은실 상점 메인 — 세 언어 상품 목록 (이 파일 한 곳만 고치면 됨)
// 고친 뒤: node tools/shop/build.js  → /ko/shop/, / (#readings), /ja/ 의 매대가 다시 만들어진다.
// soon:true  → '곧 열려요' 카드(누를 수 없음, 결제로 보내지 않음)
// tags: love 연애 · money 돈 · work 일 · year 올해 · two 두 사람
// who: yeon(연이·붉은 실) · kkebi(도깨비 상인 깨비·재물/사업) · seon(관청 서기 선·직업/기록)
module.exports = {
  ko: {
    ref: 'ko_shop',
    who: {
      yeon: { name: '연이', reads: '연이가 읽어 줘요', img: '/free/img/yeon-face.webp' },
      kkebi: { name: '깨비', reads: '깨비가 읽어 줘요', img: '/free/img/kkebi-face.webp' },
      seon: { name: '선', reads: '선이 읽어 줘요', img: '/free/img/seon-face.webp' },
      heukseon: { name: '흑선', reads: '흑선이 읽어 줘요', img: '/free/img/heukseon-face.webp' }
    },
    filters: [['all', '전체'], ['love', '연애'], ['money', '돈'], ['work', '일'], ['year', '올해'], ['two', '두 사람']],
    free: [
      { title: '오늘의 운세', sub: '연애·재물·일·귀인 점수, 매일 무료', href: '/ko/today/' },
      { title: '2027 내 사주의 한 글자', sub: '생일만 넣으면 정미년이 나에게 가져오는 십성, 무료', href: 'https://sajudelo.com/x/1-year-ko/?ref=x1_yearko_shop', ref: false, mark: 'x1-yearko' },
      { title: '사주 MBTI 유형', sub: '내 사주의 네 글자, 유형까지 무료', href: '/ko/mbti/' },
      { title: '친구랑 사주MBTI 맞대기', sub: '친구에게 보내면 둘의 조합을 바로 비교, 무료', href: 'https://sajudelo.com/x/1-mbti-pair/?ref=x1_mbtipair', ref: false, mark: 'x1-link' }
    ],
    items: [
      { id: 'spouse', name: '미래 배우자', q: '내가 결혼할 사람, 얼굴까지 볼 수 있을까?', price: '9,900원', free: '무료 미리 보기', who: 'yeon', tags: ['love'], href: '/ko/', try: ['무료 미리 보기', '/ko/#f'] },
      { id: 'love', name: '연애운', q: '나는 어떤 사람에게 끌리고, 언제 만날까?', price: '9,900원', who: 'yeon', tags: ['love'], href: '/ko/love/', try: ['무료 맛보기', '/ko/love/taste.html'] },
      { id: 'compat', name: '궁합', q: '우리 둘, 정말 잘 맞는 사이일까?', price: '12,900원', who: 'yeon', tags: ['love', 'two'], href: '/ko/compat/', try: ['무료 맛보기', '/ko/compat/taste.html'] },
      { id: 'year', name: '2027 신년운세', q: '정미년 2027, 나에게 어떤 해가 될까?', price: '9,900원', who: 'seon', tags: ['year'], href: '/ko/year/', try: ['무료 맛보기', '/ko/year/taste.html'] },
      { id: 'mbti', name: '사주 MBTI', q: '타고난 내 성격, 네 글자로 보면?', price: '4,900원', free: '유형은 무료', who: 'seon', tags: ['love', 'two'], href: '/ko/mbti/', try: ['유형 무료로 보기', '/ko/mbti/'] },
      { id: 'wealth', name: '재물운', q: '돈이 모이는 길은 어디에 있을까?', price: '9,900원', who: 'kkebi', tags: ['money'], href: '/ko/wealth/', try: ['무료 맛보기', '/ko/wealth/taste.html'] },
      { id: 'career', name: '직업운', q: '나한테 꼭 맞는 일은 뭘까?', price: '9,900원', who: 'seon', tags: ['work'], href: '/ko/career/', try: ['무료 맛보기', '/ko/career/taste.html'] },
      { id: 'business', name: '사업운', q: '내 사업, 지금 시작해도 될까?', price: '9,900원', who: 'kkebi', tags: ['money', 'work'], href: '/ko/business/', try: ['무료 맛보기', '/ko/business/taste.html'] },
      { id: 'akyeon', name: '흑선의 인연 장부', q: '나를 돕는 사람, 피해야 할 사람은?', price: '7,900원', free: '첫 장 무료', who: 'heukseon', tags: ['love', 'two'], href: '/ko/akyeon/', try: ['첫 장 무료로 보기', '/ko/akyeon/'] },
      { id: 'pastlife', name: '전생 장부', q: '나는 전생에 무엇이었을까?', price: '4,900원', free: '무료로 보기', tags: [], href: '/ko/pastlife/', try: ['무료로 보기', '/ko/pastlife/'] },
      { id: 'luckcal', name: '2027 나만의 행운 달력', q: '내 사주로 고른 2027년 좋은 날은?', price: '6,900원', free: '1월 무료 보기', tags: ['year', 'money'], href: '/ko/luckcal/', try: ['1월 무료 보기', '/ko/luckcal/'] }
    ],
    bundles: [
      { name: '전체 운세 묶음 (연애·궁합·재물·직업·사업·2027 신년)', was: '따로 사면 62,400원', price: '한 번에 29,900원', note: '상대 생일을 넣으면 궁합 장까지 들어가요. 묶음에만 있는 교차 풀이도 함께예요.', href: '/ko/everything/', id: 'everything', tags: 'love year money work', covers: ['love', 'wealth'], tq: '여섯 가지를 한 번에(궁합은 상대 생일을 넣으면), 따로 사는 값의 절반 이하' },
      { name: '미래 배우자 + 2027 신년운세', was: '따로 사면 19,800원', price: '함께 14,900원', note: '미래 배우자 주문 화면에서 ‘2027 신년운세도 같이 받기’를 고르면 돼요.', href: '/ko/' }
    ],
    // 12/19 상점 개편(사장): 표지 그림·받는 내용·추천 묶음 — tools/shop/build.js sectionKo가 씀
    covers: { spouse: 'spouse', love: 'love', compat: 'compat', year: 'year', mbti: 'mbti', wealth: 'wealth', career: 'career', business: 'business', akyeon: 'akyeon' },
    gets: {
      spouse: ['배우자의 성격·직업 분위기', '만나는 시기와 장소 힌트', '배우자 얼굴 그림'],
      love: ['내가 끌리는 사람 유형', '연애가 잘 풀리는 달', '오래 가는 연애 습관'],
      compat: ['두 사람 사주 나란히 비교', '잘 맞는 점·부딪히는 점', '2027 함께 좋은 달'],
      year: ['2027 한 해 흐름', '열두 달 운세 달력', '조심할 달·기회의 달'],
      mbti: ['사주로 본 네 글자 유형', '내 MBTI와 다른 점', '나만의 조합 풀이'],
      wealth: ['돈이 들어오는 길', '돈이 새는 습관', '2027 돈 들어오는 달'],
      career: ['나한테 맞는 일 분야', '일할 때 강점·약점', '움직이기 좋은 때'],
      business: ['창업 적성', '맞는 업종·동업 궁합', '시작하기 좋은 시기'],
      akyeon: ['조심할 띠·나를 돕는 띠', '부딪히기 쉬운 사람 유형', '2027 관계 달력']
    },
    picks: ['spouse', 'year', 'compat'],
    soonItems: [],
    t: {
      kicker: '붉은실 · 사주 상점', h1: '궁금한 것 하나만 고르세요.<br>내 사주로 바로 읽어 드려요.',
      lead: '태어난 날과 시각으로 계산한 나만의 풀이를 이메일로 보내 드려요. 먼저 무료로 해 봐도 좋아요.',
      freeH: '무료로 바로 해 보기', findH: '고민으로 찾기', shelfH: '전체 상품', bundleH: '묶음으로 더 싸게',
      soon: '곧 열려요', soonNote: '더 좋게 고치는 중이에요', go: '보러 가기', langH: '다른 언어'
    }
  },
  en: {
    ref: 'en_shop',
    who: {
      yeon: { name: 'Yeon', reads: 'Read by Yeon', img: '/free/img/yeon-face.webp' },
      kkebi: { name: 'Kkebi', reads: 'Read by Kkebi', img: '/free/img/kkebi-face.webp' },
      seon: { name: 'Seon', reads: 'Read by Seon', img: '/free/img/seon-face.webp' }
    },
    filters: [['all', 'All'], ['love', 'Love'], ['money', 'Money'], ['work', 'Work'], ['year', '2027'], ['two', 'Two of us']],
    free: [
      { title: 'Your luck today', sub: 'Love, money, work and helpers. Free every day', href: '/today/' },
      { title: 'Free Day Pillar card', sub: 'Your birth-day animal in one minute', href: '/free/day-animal/' }
    ],
    items: [
      { id: 'spouse', name: 'Future Partner', q: 'Who will I marry, and what will they look like?', price: '$14', free: 'Free preview', who: 'yeon', tags: ['love'], href: '/spouse/' },
      { id: 'love', name: 'Love', q: 'Who do I pull in, and when do we meet?', price: '$14', free: 'Free preview', who: 'yeon', tags: ['love'], href: '/order.html#love' },
      { id: 'compat', name: 'Compatibility', q: 'Are the two of us truly a match?', price: '$14', free: 'Free preview', who: 'yeon', tags: ['love', 'two'], href: '/order.html#compat' },
      { id: 'year', name: '2027 Year Ahead', q: 'What will the Fire Goat year bring me, month by month?', price: '$14', free: 'Free preview', who: 'seon', tags: ['year'], href: '/order.html#year' },
      { id: 'glance', name: '2027 at a Glance', q: 'My 2027 theme and brightest months, on one screen', price: '$3', free: 'Free preview', who: 'seon', tags: ['year'], href: '/order.html#glance' },
      { id: 'wealth', name: 'Wealth & Money', q: 'How do I earn, and where does money leak?', price: '$14', free: 'Free preview', who: 'kkebi', tags: ['money'], href: '/order.html#wealth' },
      { id: 'career', name: 'Career & Work', q: 'What work fits me, and when do I move?', price: '$14', free: 'Free preview', who: 'seon', tags: ['work'], href: '/order.html#career' },
      { id: 'business', name: 'Business & Startup', q: 'Am I a founder, and is 2027 the year?', price: '$14', free: 'Free preview', who: 'kkebi', tags: ['money', 'work'], href: '/order.html#business' },
      { id: 'pdf', name: '28-page PDF reading', q: 'My whole chart as a printable booklet', price: '$19', who: 'seon', tags: ['year'], href: '/order.html#pdf' }
    ],
    bundles: [
      { name: 'Pick any 3', was: '$14 each', price: '$24 for three', note: 'Three deep readings of your choice: $8 each.', href: '/order.html#pick3' },
      { name: 'Everything', was: 'Six readings + PDF + planner', price: '$39', note: 'All six deep readings, the 28-page PDF and your 2027 planner.', href: '/order.html#everything' }
    ],
    t: {
      kicker: 'Red Thread · Korean Saju', h1: 'Choose your reading',
      lead: 'Every reading is built from your own birth chart and arrives by email, usually within about an hour. Full refund if it never arrives. For reflection and entertainment.',
      freeH: 'Try it free first', findH: 'Browse by topic', shelfH: 'All readings', bundleH: 'Save with a bundle',
      soon: 'Opening soon', soonNote: 'Being improved', go: 'Open', langH: 'Other languages'
    }
  },
  ja: {
    ref: 'ja_shop',
    who: {
      yeon: { name: 'ヨニ', reads: 'ヨニが読みます', img: '/free/img/yeon-face.webp' },
      kkebi: { name: 'ケビ', reads: 'ケビが読みます', img: '/free/img/kkebi-face.webp' },
      seon: { name: 'ソン', reads: 'ソンが読みます', img: '/free/img/seon-face.webp' }
    },
    filters: [['all', 'すべて'], ['love', '恋愛'], ['year', '2027年']],
    free: [
      { title: '今日の運勢', sub: '恋愛・お金・仕事・助け人。毎日無料', href: '/ja/today/' },
      { title: '日柱タイプ診断', sub: '登録不要・1分で無料', href: '/ja/free/day-animal/' },
      { title: '2027年のわたし', sub: '丁未の一年を1枚のカードで。無料', href: '/ja/free/2027/' },
      // 실험5(행 637): 1/8(KST)부터 아래 freeAfter 스크립트가 ふたりの相性スコア로 바꿈
      { title: '2027年 サジュおみくじ（無料）', sub: '生年月日で引く、あなたの2027年', href: 'https://sajudelo.com/x/5-omikuji/?ref=x5_omikuji_jahome', ref: false, id: 'x5ja' }
    ],
    // 무료 칸 바로 아래 원문 그대로: 실험5 날짜 분기(행 637) + 실험1 일본어판 링크 2줄(행 640)
    freeAfter: '<script>/* x5: 1/8~ ふたりの相性スコアへ, 2/16~ 숨김(KST, 카드 662 ④) */(()=>{try{const d=new Date(Date.now()+9*36e5).toISOString().slice(0,10);const a0=document.getElementById("x5ja");if(d>"2027-02-15"){a0.remove();return}if(d>="2027-01-08"){const a=document.getElementById("x5ja");a.href="https://sajudelo.com/x/5-valentine/ja/?ref=x5_val_ja_jahome";a.querySelector("b").textContent="ふたりの相性スコア（無料）";a.querySelector("span").textContent="ふたりの生年月日で見る相性"}}catch(e){}})();</script><!-- x5-seollal (카드 662 ②) --><p class="shp-x1" id="x5sja" hidden><a href="https://sajudelo.com/x/5-seollal/ja/?ref=x5_seollal_ja_jahome">立春は2月4日。<span style="white-space:nowrap">四柱推命の立春カード（無料）&nbsp;→</span></a></p><script>/* 1/15~2/7(KST)·페이지 공개(HEAD 200)일 때만 */(()=>{try{const d=new Date(Date.now()+9*36e5).toISOString().slice(0,10);if(d<"2027-01-15"||d>"2027-02-07")return;fetch("/x/5-seollal/ja/",{method:"HEAD"}).then(r=>{if(r.ok){const e=document.getElementById("x5sja");if(e)e.hidden=false}}).catch(()=>{})}catch(e){}})();</script>'
      + '<!-- x1-link --><p class="shp-x1"><a href="https://sajudelo.com/x/1-year12/ja/?ref=x1_year12_ja_home">2027年、あなたが輝く月は？ <span style="white-space:nowrap">無料の月ハイライト&nbsp;→</span></a><a href="https://sajudelo.com/x/1-year-ko/ja/?ref=x1_yearko_ja_home">2027年、あなたの通変星は？ <span style="white-space:nowrap">無料&nbsp;→</span></a></p>',
    items: [
      { id: 'spouse', name: '未来のパートナー診断', q: '結婚する人は、どんな顔でいつ出会う？', price: '¥1,980', free: '無料プレビュー', who: 'yeon', tags: ['love'], href: '/ja/spouse/' },
      { id: 'year', name: '2027年の年運', q: '丁未の2027年、わたしにはどんな一年？', price: '¥1,980', ab: 'year', who: 'seon', tags: ['year'], href: '/ja/order.html#year' },
      { id: 'lovecompat', name: '恋愛＋相性セット', q: 'わたしの恋の型と、あの人との相性は？', price: '¥3,980', free: 'ふたりの鑑定', who: 'yeon', tags: ['love'], href: '/ja/order.html#love-compat' }
    ],
    bundles: [],
    t: {
      kicker: 'Red Thread · 韓国四柱推命', h1: '鑑定メニュー一覧',
      lead: '生年月日・生まれた時刻・場所から計算した、あなただけの鑑定をメールでお届けします。まずは無料でどうぞ。',
      freeH: 'まずは無料で', findH: '悩みから探す', shelfH: 'すべての鑑定', bundleH: 'セット',
      soon: '準備中', soonNote: '準備中です', go: '見る', langH: 'ほかの言語'
    }
  },
  langs: [['ko', '한국어', '/ko/shop/'], ['en', 'English', '/#readings'], ['ja', '日本語', '/ja/#shop']]
};
