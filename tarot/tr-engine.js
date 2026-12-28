/* 붉은실 타로 엔진 (en) — nb08-pipeline tarot.js + tarot_en.js 묶음, tools/tarot/build_free_intl.py가 자동 생성. 직접 고치지 말 것 */
(function(){var module={exports:{}};var require=function(){return {webcrypto:window.crypto}};
// NB08 붉은실 타로 v0.0 (2026-12-26 사주 상품 발굴방, 보드 행 1037·1060) — 메이저 22장 뜻 표(한국어) + 주문 코드 읽기 + 뽑기.
// 카드 뜻은 널리 알려진 전통 의미를 우리 말로 새로 쓴 것(현대 덱 해설 문장 옮기지 않음). '재미로 보는 것' 상품.
// 지킬 것: 공포 문구 0(죽음=끝과 새 시작, 탑=급한 변화), 건강·투자·법률 단정 0, 상대 감시·마음 조종 유도 0.
// 뽑기는 손님 화면에서 crypto.getRandomValues로 한다(나쁜 카드 가중 없음). 뽑은 카드는 주문 코드에 실려
// 유료 리포트가 같은 카드를 푼다 → 결제 뒤 카드가 바뀌지 않는다. 이 파일은 같은 코드 → 같은 결과.


// up/rev: key(한 낱말) · core(지금 무슨 흐름인지) · tip(해 볼 한 가지)
const MAJOR = [
  { n: 0, id: 'fool', ko: '바보', up: { key: '새 출발', core: '계산보다 마음이 먼저 움직이는 때예요. 아직 정해진 길이 없어서 오히려 가볍게 첫발을 뗄 수 있어요.', tip: '완벽한 계획을 기다리지 말고, 오늘 할 수 있는 가장 작은 시작 하나를 해 보세요.' },
    rev: { key: '서두름', core: '들뜬 마음이 앞서 발밑을 덜 보고 있을 수 있어요. 시작은 좋지만 준비가 반 박자 늦은 흐름이에요.', tip: '출발 전에 꼭 챙길 것 세 가지만 적어 보세요.' } },
  { n: 1, id: 'magician', ko: '마법사', up: { key: '해낼 힘', core: '필요한 재료는 이미 손에 있어요. 어떻게 꺼내 쓰느냐가 남은 문제예요.', tip: '가진 것 가운데 아직 안 써 본 것 하나를 이번 고민에 써 보세요.' },
    rev: { key: '흩어진 힘', core: '재주는 충분한데 여러 곳에 나뉘어 힘이 덜 모이는 흐름이에요. 말이 행동보다 앞서 있을 수도 있어요.', tip: '하고 싶은 일 중 하나만 남기고 나머지는 잠시 내려놓으세요.' } },
  { n: 2, id: 'priestess', ko: '여사제', up: { key: '조용한 직감', core: '겉으로 드러난 것보다 아직 말하지 않은 것이 더 중요한 때예요. 이미 마음 한편은 답을 알고 있어요.', tip: '하루만 결정을 미루고, 떠오르는 생각을 그대로 적어 보세요.' },
    rev: { key: '흐린 마음', core: '남의 말이 많아 내 목소리가 잘 안 들리는 흐름이에요. 확인 안 된 이야기에 마음이 흔들릴 수 있어요.', tip: '들은 말과 직접 본 것을 나눠 적어 보세요.' } },
  { n: 3, id: 'empress', ko: '여황제', up: { key: '풍요', core: '돌본 만큼 자라는 때예요. 관계든 일이든 따뜻하게 가꾸면 눈에 보이는 결실로 돌아와요.', tip: '이번 주에 나를 위해 넉넉하게 쓰는 시간을 한 번 만드세요.' },
    rev: { key: '지친 돌봄', core: '남을 챙기느라 나를 비워 둔 흐름이에요. 주는 쪽만 계속되면 마음이 마를 수 있어요.', tip: '부탁을 하나 거절하고 그 시간을 나에게 쓰세요.' } },
  { n: 4, id: 'emperor', ko: '황제', up: { key: '단단한 틀', core: '마음보다 질서가 힘이 되는 때예요. 기준을 세우고 지키면 흔들리던 일이 자리를 잡아요.', tip: '이 고민에 대한 나만의 기준 한 줄을 정해 보세요.' },
    rev: { key: '굳은 고집', core: '틀이 너무 단단해 숨 쉴 틈이 줄어든 흐름이에요. 내 방식만 고집하면 도움이 비껴갈 수 있어요.', tip: '오늘 한 번은 상대 방식대로 해 보세요.' } },
  { n: 5, id: 'hierophant', ko: '교황', up: { key: '배움과 조언', core: '혼자 길을 찾기보다 먼저 걸어 본 사람의 지혜가 도움이 되는 때예요. 익숙한 방법이 오히려 맞을 수 있어요.', tip: '믿을 만한 사람 한 명에게 이 고민을 짧게 물어보세요.' },
    rev: { key: '내 길', core: '남들이 맞다고 하는 방식이 나에게는 안 맞는 흐름이에요. 정해진 답보다 내 답을 찾을 때예요.', tip: '꼭 따라야 한다고 믿던 규칙 하나를 다시 따져 보세요.' } },
  { n: 6, id: 'lovers', ko: '연인', up: { key: '마음이 맞는 선택', core: '마음과 가치가 같은 방향을 보는 때예요. 좋아하는 것과 옳다고 믿는 것이 겹치는 쪽을 고르면 돼요.', tip: '두 갈래 중 더 나다운 쪽이 어디인지 소리 내어 말해 보세요.' },
    rev: { key: '엇갈림', core: '마음과 머리가 다른 곳을 가리키는 흐름이에요. 바라는 것과 고르는 것이 조금 어긋나 있을 수 있어요.', tip: '내가 정말 바라는 것 한 가지를 먼저 분명히 하세요.' } },
  { n: 7, id: 'chariot', ko: '전차', up: { key: '밀고 나감', core: '방향만 정하면 힘 있게 나아가는 때예요. 흩어진 마음을 한쪽으로 모으는 것이 이기는 방법이에요.', tip: '이번 주 목표 하나를 정하고 매일 한 걸음씩 기록하세요.' },
    rev: { key: '헛바퀴', core: '열심히 달리는데 방향이 자주 바뀌는 흐름이에요. 속도보다 핸들을 먼저 잡을 때예요.', tip: '멈춰서 지금 가는 방향이 맞는지 한 번 확인하세요.' } },
  { n: 8, id: 'strength', ko: '힘', up: { key: '부드러운 힘', core: '세게 밀기보다 차분하게 다독이는 쪽이 통하는 때예요. 인내가 곧 실력이에요.', tip: '급한 마음이 들 때 세 번 숨 쉬고 말하세요.' },
    rev: { key: '자신 없음', core: '할 수 있는데도 스스로를 덜 믿는 흐름이에요. 작은 실수에 마음이 크게 흔들릴 수 있어요.', tip: '최근에 잘 해낸 일 세 가지를 적어 보세요.' } },
  { n: 9, id: 'hermit', ko: '은둔자', up: { key: '혼자 생각할 시간', core: '바깥 소리를 줄이고 안을 들여다볼 때예요. 혼자 있는 시간이 답을 데려와요.', tip: '하루 30분, 휴대폰 없이 걷거나 적는 시간을 가지세요.' },
    rev: { key: '고립', core: '혼자 생각이 길어져 혼자 갇힌 흐름이에요. 이제는 문을 조금 열 때예요.', tip: '오래 연락 못 한 사람에게 안부 한 줄을 보내세요.' } },
  { n: 10, id: 'wheel', ko: '운명의 수레바퀴', up: { key: '흐름의 전환', core: '판이 한 번 돌아가는 때예요. 멈춰 있던 일이 움직이고, 우연처럼 보이는 기회가 찾아와요.', tip: '들어온 제안이나 기회를 한 번은 열어 보세요.' },
    rev: { key: '잠시 정체', core: '흐름이 잠깐 늦게 도는 때예요. 내 탓이라기보다 때가 아직 안 온 거예요.', tip: '기다리는 동안 다음 기회를 위한 준비 하나를 해 두세요.' } },
  { n: 11, id: 'justice', ko: '정의', up: { key: '균형과 공정', core: '한 만큼 돌아오는 때예요. 솔직하고 공정하게 판단하면 결과도 그만큼 분명해져요.', tip: '장점과 단점을 같은 개수로 적고 견주어 보세요.' },
    rev: { key: '기운 저울', core: '한쪽 사정만 크게 보이는 흐름이에요. 억울함이 판단을 흐릴 수 있어요.', tip: '상대 쪽 입장에서 한 문단을 써 보세요.' } },
  { n: 12, id: 'hanged', ko: '매달린 사람', up: { key: '다르게 보기', core: '밀어붙이기보다 잠시 멈춰 보는 쪽이 길을 여는 때예요. 거꾸로 보면 다른 답이 보여요.', tip: '이 고민을 친구 일이라고 생각하고 조언해 보세요.' },
    rev: { key: '미룸', core: '멈춤이 길어져 결정만 미뤄지는 흐름이에요. 기다림이 답이 아닐 수 있어요.', tip: '결정 날짜를 하나 정해 달력에 적으세요.' } },
  { n: 13, id: 'death', ko: '죽음', alias: '끝과 새 시작', up: { key: '끝과 새 시작', core: '한 장이 닫히고 새 장이 열리는 때예요. 무서운 뜻이 아니라, 다 쓴 것을 정리해야 새것이 들어온다는 카드예요.', tip: '이제 그만 붙들어도 되는 것 하나를 정리해 보세요.' },
    rev: { key: '놓지 못함', core: '끝난 것을 아직 손에서 못 놓은 흐름이에요. 익숙함이 새 출발을 늦추고 있어요.', tip: '오래 미뤄 둔 정리 하나(물건·연락·습관)를 오늘 끝내세요.' } },
  { n: 14, id: 'temperance', ko: '절제', up: { key: '알맞게 섞기', core: '서두르지 않고 알맞게 맞춰 가는 때예요. 서로 다른 것을 잘 섞으면 생각보다 좋은 답이 나와요.', tip: '극단 대신 중간 길 하나를 찾아 적어 보세요.' },
    rev: { key: '넘침', core: '한쪽으로 지나치게 쏠린 흐름이에요. 너무 많이, 너무 빨리 하려는 마음을 덜어 낼 때예요.', tip: '이번 주 하나를 줄이세요(약속·지출·일 중 하나).' } },
  { n: 15, id: 'devil', ko: '악마', up: { key: '얽매임', core: '알면서도 끊기 어려운 끈이 있는 때예요. 무엇이 나를 붙잡고 있는지 이름을 붙이면 힘이 약해져요.', tip: '나를 붙잡는 습관이나 생각에 이름을 하나 붙여 적어 보세요.' },
    rev: { key: '풀려남', core: '오래 묶여 있던 것에서 조금씩 풀려나는 흐름이에요. 스스로 선택할 힘이 돌아오고 있어요.', tip: '이번 주 한 번, 늘 하던 대로 하지 않는 선택을 해 보세요.' } },
  { n: 16, id: 'tower', ko: '탑', alias: '급한 변화', up: { key: '급한 변화', core: '예상 못 한 변화가 판을 흔드는 때예요. 흔들림은 약하게 지어진 부분을 드러내 더 단단히 다시 짓게 해 줘요.', tip: '바뀐 상황에서 지킬 것 하나와 바꿀 것 하나를 나눠 적으세요.' },
    rev: { key: '미뤄 둔 변화', core: '바꿔야 할 걸 알면서 버티는 흐름이에요. 작게 먼저 바꾸면 큰 흔들림을 피할 수 있어요.', tip: '미뤄 둔 이야기 하나를 부드럽게 먼저 꺼내 보세요.' } },
  { n: 17, id: 'star', ko: '별', up: { key: '희망', core: '어려운 시간을 지나 마음이 다시 맑아지는 때예요. 바라는 것을 꾸준히 향하면 길이 보여요.', tip: '1년 뒤 바라는 모습을 한 문장으로 적어 두세요.' },
    rev: { key: '흐린 희망', core: '기대가 잠깐 흐려진 흐름이에요. 바람은 그대로인데 믿음이 조금 지쳤어요.', tip: '오늘 감사한 일 세 가지를 적어 보세요.' } },
  { n: 18, id: 'moon', ko: '달', up: { key: '흐릿한 길', core: '모든 것이 또렷하지 않은 때예요. 불안이 실제보다 그림을 크게 그릴 수 있어요.', tip: '걱정을 적고, 그중 확인된 사실에만 밑줄을 그어 보세요.' },
    rev: { key: '안개 걷힘', core: '헷갈리던 것이 조금씩 드러나는 흐름이에요. 오해가 풀리고 진짜 모습이 보이기 시작해요.', tip: '궁금했던 것 하나를 직접 물어보세요.' } },
  { n: 19, id: 'sun', ko: '태양', up: { key: '환한 기쁨', core: '숨길 것 없이 밝게 드러나는 때예요. 솔직하게 웃으면 사람과 기회가 따라와요.', tip: '좋은 소식이나 마음을 아끼지 말고 먼저 나눠 보세요.' },
    rev: { key: '가려진 해', core: '기쁨이 있는데 잠깐 구름에 가린 흐름이에요. 작은 걱정이 큰 기쁨을 덮고 있어요.', tip: '이미 잘되고 있는 것 하나를 크게 칭찬해 주세요.' } },
  { n: 20, id: 'judgement', ko: '심판', up: { key: '부름', core: '지난 일을 돌아보고 다시 일어서는 때예요. 미뤄 둔 결심에 답할 시간이 왔어요.', tip: '예전에 하려다 멈춘 일 하나를 다시 꺼내 보세요.' },
    rev: { key: '자기 탓', core: '지난 일을 너무 엄하게 심판하는 흐름이에요. 이미 지난 일보다 다음 한 걸음이 중요해요.', tip: '스스로에게 하는 말 하나를 친구에게 하듯 바꿔 보세요.' } },
  { n: 21, id: 'world', ko: '세계', up: { key: '완성', core: '한 바퀴를 다 돌아 매듭을 짓는 때예요. 애쓴 일이 열매를 맺고 다음 무대로 넘어가요.', tip: '이번 일을 마무리하며 스스로에게 작은 상을 주세요.' },
    rev: { key: '마지막 한 조각', core: '거의 다 왔는데 마지막 매듭이 남은 흐름이에요. 조금만 더 하면 끝나요.', tip: '끝내지 못한 일의 마지막 단계 하나만 오늘 하세요.' } },
];

const POS = [
  { id: 'now', ko: '지금', lead: '지금 이 고민은' },
  { id: 'block', ko: '걸림돌', lead: '발목을 잡는 것은' },
  { id: 'next', ko: '다음 한 걸음', lead: '다음 한 걸음은' },
];

// 고민 유형(손님이 고른 번호만 주문 코드에 실림 — 고민 문장은 저장하지 않음)
const TOPIC = [
  { id: 'love', ko: '연애' }, { id: 'reunion', ko: '재회' }, { id: 'work', ko: '일' },
  { id: 'money', ko: '돈' }, { id: 'relation', ko: '관계' }, { id: 'self', ko: '나' },
];

// 주문 코드: 't|<유형 0~5>|<카드>,<카드>,<카드>' — 카드 = 번호 0~21 + 'u'(정) 또는 'r'(역). 무료는 카드 1장.
function parse(code) {
  const m = /^t\|([0-5])\|((?:\d{1,2}[ur])(?:,\d{1,2}[ur]){0,2})$/.exec(String(code || '').trim());
  if (!m) return null;
  const cards = m[2].split(',').map(s => ({ n: +s.slice(0, -1), rev: s.slice(-1) === 'r' }));
  if (cards.some(c => c.n > 21)) return null;
  if (new Set(cards.map(c => c.n)).size !== cards.length) return null; // 같은 카드 두 번 금지
  return { topic: +m[1], cards };
}

// 뽑기: rnd(k)는 0..k-1 정수를 고르게 돌려준다(브라우저에서는 crypto.getRandomValues 기반). 가중 없음.
function draw(count, rnd) {
  const deck = MAJOR.map(c => c.n); const out = [];
  for (let i = 0; i < count; i++) {
    const j = rnd(deck.length); out.push({ n: deck.splice(j, 1)[0], rev: rnd(2) === 1 });
  }
  return out;
}
function cryptoRnd(k) { // 거부 표본으로 치우침 없음
  const c = (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) ? globalThis.crypto : require('crypto').webcrypto;
  const lim = Math.floor(0x100000000 / k) * k; const a = new Uint32Array(1);
  do { c.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % k;
}
function encode(topic, cards) { return 't|' + topic + '|' + cards.map(c => c.n + (c.rev ? 'r' : 'u')).join(','); }

function cardView(c, posIdx) {
  const k = MAJOR[c.n]; const s = c.rev ? k.rev : k.up;
  return { n: k.n, id: k.id, name: k.ko, alias: k.alias || '', rev: c.rev, dir: c.rev ? '역방향' : '정방향', key: s.key, core: s.core, tip: s.tip,
    pos: posIdx == null ? null : POS[posIdx].ko, lead: posIdx == null ? null : POS[posIdx].lead };
}

// 무료 한 장 결과(세 줄)
function free(code) {
  const p = parse(code); if (!p) return null;
  const v = cardView(p.cards[0], null);
  return { topic: TOPIC[p.topic].ko, card: v,
    lines: [`${v.name}${v.alias ? '(' + v.alias + ')' : ''} · ${v.dir}` + (v.key === v.alias ? '' : ` — ‘${v.key}’`), v.core, '해 볼 것: ' + v.tip],
    note: '재미로 보는 타로예요. 중요한 결정은 꼭 스스로, 필요하면 전문가와 함께 정하세요.' };
}

module.exports = { MAJOR, POS, TOPIC, parse, draw, cryptoRnd, encode, cardView, free };

var T=module.exports;module={exports:{}};
// NB08 붉은실 타로 — 영어 문장 표 (2026-12-28 발굴방). tarot.js의 한국어 뜻 표와 같은 순서·같은 뜻.
// 직역이 아니라 영어 독자에게 자연스러운 말로 새로 씀. 공포 문구 0, 건강·투자·법률 단정 0.

module.exports = {
  MAJOR: [
    { name: 'The Fool', up: ['A fresh start', 'Your heart is moving ahead of your calculations. No path is fixed yet, which makes it easier to take a light first step.', 'Don’t wait for the perfect plan. Take the smallest possible first step today.'],
      rev: ['Rushing', 'Excitement may be keeping your eyes off the ground. A good beginning, but the preparation is half a beat behind.', 'Before you set off, write down just three things you must not forget.'] },
    { name: 'The Magician', up: ['The power to make it happen', 'Everything you need is already in your hands. What’s left is how you use it.', 'Pick one thing you have but haven’t used yet, and bring it to this question.'],
      rev: ['Scattered energy', 'You have plenty of skill, but it’s spread across too many places to gather force. Words may be running ahead of action.', 'Keep one thing you want to do and set the rest down for now.'] },
    { name: 'The High Priestess', up: ['Quiet intuition', 'What hasn’t been said matters more than what’s on the surface. Part of you already knows the answer.', 'Hold off on deciding for one day, and write down whatever comes to mind.'],
      rev: ['A clouded mind', 'So many voices around you that your own is hard to hear. Unconfirmed stories may be shaking you.', 'Split a page in two: what you heard, and what you saw for yourself.'] },
    { name: 'The Empress', up: ['Abundance', 'What you nurture grows. Tend your relationships or work warmly, and the results become visible.', 'Set aside one generous block of time just for yourself this week.'],
      rev: ['Worn-out caring', 'You’ve been looking after everyone but yourself. If you only ever give, your heart can run dry.', 'Turn down one request and spend that time on you.'] },
    { name: 'The Emperor', up: ['Solid structure', 'Order is your strength right now. Set a standard and keep it, and shaky things settle into place.', 'Write one line: your own rule for this situation.'],
      rev: ['Stubbornness', 'The structure has become so rigid there’s little room to breathe. Insisting on your way may push help aside.', 'Today, try doing one thing the other person’s way.'] },
    { name: 'The Hierophant', up: ['Learning and advice', 'Wisdom from someone who has walked this road can help more than searching alone. The familiar way may be the right one.', 'Ask one person you trust about this, briefly.'],
      rev: ['Your own path', 'The way everyone says is right doesn’t fit you. It’s time to find your answer, not the standard one.', 'Take one rule you thought you had to follow and question it again.'] },
    { name: 'The Lovers', up: ['A choice that feels right', 'Your heart and your values point the same way. Choose where what you love and what you believe overlap.', 'Say out loud which of the two paths feels more like you.'],
      rev: ['Out of step', 'Heart and head are pointing in different directions. What you want and what you choose may not quite line up.', 'First, get clear on the one thing you truly want.'] },
    { name: 'The Chariot', up: ['Driving forward', 'Once you set a direction, you move with real force. Gathering your scattered focus in one direction is how you win.', 'Choose one goal for this week and log one step toward it every day.'],
      rev: ['Spinning wheels', 'You’re running hard but changing direction often. Grab the steering wheel before you add speed.', 'Stop once and check that you’re heading the right way.'] },
    { name: 'Strength', up: ['Gentle strength', 'Calm reassurance works better than force right now. Patience is your skill.', 'When you feel rushed, take three breaths before you speak.'],
      rev: ['Self-doubt', 'You can do this, but you’re not quite trusting yourself. Small mistakes may shake you more than they should.', 'Write down three things you did well recently.'] },
    { name: 'The Hermit', up: ['Time to think alone', 'Turn down the outside noise and look inward. Time alone brings the answer.', 'Take 30 minutes a day to walk or write without your phone.'],
      rev: ['Isolation', 'Thinking alone for too long has closed you in. It’s time to open the door a little.', 'Send a one-line hello to someone you haven’t talked to in a while.'] },
    { name: 'Wheel of Fortune', up: ['A turning point', 'The wheel is turning. Stalled things start moving, and chances that look like luck come your way.', 'Give one offer or opportunity that comes in a real look.'],
      rev: ['A brief pause', 'The wheel is turning slowly for a moment. It’s less about you and more that the timing isn’t here yet.', 'While you wait, prepare one thing for the next chance.'] },
    { name: 'Justice', up: ['Balance and fairness', 'What you put in comes back. Judge honestly and fairly, and the outcome becomes just as clear.', 'List the pros and cons in equal numbers and weigh them side by side.'],
      rev: ['Tilted scales', 'Only one side of the story looks big. A sense of unfairness may be clouding your judgment.', 'Write one paragraph from the other person’s point of view.'] },
    { name: 'The Hanged Man', up: ['Seeing it differently', 'Pausing opens the way more than pushing does. Turn the picture upside down and a different answer appears.', 'Pretend this is a friend’s problem and give them advice.'],
      rev: ['Putting it off', 'The pause has gone on so long that only the decision is being delayed. Waiting may not be the answer.', 'Pick a decision date and put it on your calendar.'] },
    { name: 'Death', alias: 'Endings & New Beginnings', up: ['Endings & New Beginnings', 'One chapter closes and another opens. This isn’t a frightening card — it says that clearing out what’s finished makes room for something new.', 'Choose one thing you no longer need to hold on to, and let it go.'],
      rev: ['Holding on', 'You haven’t yet let go of something that has ended. Familiarity is delaying a fresh start.', 'Finish one long-postponed clear-out today — an object, a contact or a habit.'] },
    { name: 'Temperance', up: ['The right blend', 'This is a time to adjust gently, without rushing. Mix different things well and the answer is better than expected.', 'Instead of an extreme, find one middle path and write it down.'],
      rev: ['Overflow', 'Things have tipped too far one way. Let go of wanting to do too much, too fast.', 'Cut back one thing this week — a plan, a purchase or a task.'] },
    { name: 'The Devil', up: ['Ties that bind', 'There’s a tie you know is hard to cut. Give it a name, and its hold gets weaker.', 'Name the habit or thought that keeps holding you, and write it down.'],
      rev: ['Breaking free', 'You’re slowly loosening something that held you for a long time. Your power to choose is coming back.', 'Once this week, make a choice that isn’t what you always do.'] },
    { name: 'The Tower', alias: 'Sudden Change', up: ['Sudden Change', 'An unexpected change is shaking things up. The shake reveals what was built weakly, so you can rebuild it stronger.', 'In the new situation, write one thing to keep and one thing to change.'],
      rev: ['Postponed change', 'You know something needs to change, but you’re holding out. Change a little first and you can avoid a big shake.', 'Gently bring up one conversation you’ve been putting off.'] },
    { name: 'The Star', up: ['Hope', 'After a hard stretch, your mind is clearing again. Keep heading toward what you hope for, and the path appears.', 'Write one sentence describing where you hope to be a year from now.'],
      rev: ['Dimmed hope', 'Your expectations have dimmed for a moment. The wish is still there; your faith is just a little tired.', 'Write down three things you’re grateful for today.'] },
    { name: 'The Moon', up: ['A hazy road', 'Not everything is clear right now. Worry can paint the picture bigger than it really is.', 'Write down your worries, then underline only the ones that are confirmed facts.'],
      rev: ['The fog lifting', 'What was confusing is slowly coming into view. Misunderstandings clear and the real picture begins to show.', 'Ask directly about one thing you’ve been wondering.'] },
    { name: 'The Sun', up: ['Bright joy', 'Everything is out in the open, nothing to hide. Smile honestly, and people and chances follow.', 'Don’t hold back good news or kind feelings — share them first.'],
      rev: ['A hidden sun', 'The joy is there, but a cloud is covering it for now. Small worries are hiding a bigger happiness.', 'Give real praise to one thing that’s already going well.'] },
    { name: 'Judgement', up: ['A calling', 'Look back on the past and rise again. It’s time to answer a decision you’ve been postponing.', 'Bring back one thing you once started and stopped.'],
      rev: ['Self-blame', 'You’re judging the past too harshly. The next step matters more than what’s already done.', 'Take one thing you say to yourself and reword it as you would for a friend.'] },
    { name: 'The World', up: ['Completion', 'A full circle comes to a close. Your efforts bear fruit, and you move on to the next stage.', 'As you wrap this up, give yourself a small reward.'],
      rev: ['The last piece', 'You’re almost there, but one final knot remains. A little more and it’s done.', 'Do just the last step of something unfinished, today.'] },
  ],
  POS: ['Now', 'Obstacle', 'Next step'],
  TOPIC: ['Love', 'Getting back together', 'Work', 'Money', 'Relationships', 'Myself'],
  CHIP: ['Love', 'Reunion', 'Work', 'Money', 'People', 'Myself'], // 무료 화면 고민 단추(좁은 칸용 짧은 이름)
  DIR: ['Upright', 'Reversed'],
  // 자리 풀이 앞말 — 뒤에 "‘낱말’." + core
  LENS: {
    love: { now: ['Right now, between the two of you (or someone on the way), the card shows', 'Part of your heart feels a little empty right now. In that space, the card shows'],
      block: ['What snags on the way to each other’s hearts:', 'The shadow standing in front of the spark:'],
      next: ['The next step that opens up your love life:', 'Before rushing, the thing to take care of first:'] },
    reunion: { now: ['The distance between you since the breakup:', 'In the corner of your heart that hasn’t settled yet, the card shows'],
      block: ['What stands in the way of reconnecting:', 'What keeps you circling the same spot:'],
      next: ['A step to take before reaching out:', 'Before thinking of getting back together, something to do for yourself:'] },
    work: { now: ['The current flow of your work:', 'Where your energy is leaking at work:'],
      block: ['What’s slowing down your results:', 'The real reason work keeps getting tangled:'],
      next: ['Your next move at work:', 'The first move to reset the board:'] },
    money: { now: ['The current flow of your money:', 'Where your wallet is leaking, the card shows'],
      block: ['The habit that keeps money from building up:', 'What makes money worries feel heavier:'],
      next: ['A small step to change how money flows:', 'What to sort out first with money:'] },
    relation: { now: ['Where things stand with that person (or people):', 'Where hurt feelings have piled up, the card shows'],
      block: ['What makes the relationship feel awkward:', 'What makes your words cross wires:'],
      next: ['The next step to ease things:', 'What to look after first to protect the relationship:'] },
    self: { now: ['How your heart is doing right now:', 'In the place that’s wearing you out, the card shows'],
      block: ['What brings you to a halt:', 'What keeps making you feel small:'],
      next: ['Your next step, for you:', 'What to do first to find your energy again:'] },
  },
  FLOW: {
    uuu: ['Tailwind', 'All three cards are upright. Your current flow, the obstacle and the next step point the same way, so the obstacle is one you can get over. Hesitate less and you may move faster than you expect.'],
    uur: ['The last hurdle', 'Your flow is good and the obstacle is small, but the next-step card is reversed. Rather than rushing on good momentum, take a little more time to choose that last step.'],
    uru: ['One stone in the road', 'The flow and the next step are upright; only the obstacle in the middle is reversed. The road is right — you just need to move one stone out of the way. Read the obstacle card most carefully.'],
    urr: ['Pace yourself', 'A good start, but the last two cards are reversed. Pushing on early momentum alone may wear you out. Acknowledge the obstacle first and break the next step into small pieces to keep the flow.'],
    ruu: ['Rising from the bottom', 'Only the Now card is reversed; the other two are upright. This is the most frustrating point, and from here the picture goes up. The obstacle and the next step are both within your reach.'],
    rur: ['Catch your breath', 'The Now and Next-step cards are reversed; only the Obstacle card is upright. What’s in the way is fairly clear, so face it first and the other two can turn upright again. It’s fine to decide a little later.'],
    rru: ['Light at the end', 'The first two cards are reversed, but the final next-step card is upright. It may look tangled now, but what to do is already on the table. Hold on to that one card and go.'],
    rrr: ['Rebuild the plan', 'All three cards are reversed. It isn’t a bad sign — it means the current way isn’t carrying your strength well. Pause once and rearrange things, and the same worry can look completely different.'],
  },
  BRIDGE: { blockUp: 'When a bright card lands in the Obstacle spot, read it this way: the snag is a strength you haven’t fully used yet, or one you’re leaning on too much.',
    nextRev: 'A reversed card in the Next-step spot means: untie this knot first, and the way opens. The “one thing to try” below is that first knot.',
    nextHeavy: 'When a heavy card lands upright in the Next-step spot, read it as the thing to face first rather than step around. The “one thing to try” below is that first step.',
    blockRevUp: 'When a card that brightens in reverse lands in the Obstacle spot, read it this way: something has just begun to change, and the snag is not trusting it yet and drifting back to the old way.' },
  BASE_LINE: 'The energy beneath your three cards. Sum up this whole question in one word, and this is the card.',
  ASK: {
    love: ['In this relationship, are you really looking for excitement or for comfort?', 'Not the other person — what is something you could change?'],
    reunion: ['If you got back together, what would be different from before?', 'Do you miss that person, or who you were back then?'],
    work: ['If you’re still doing this work three months from now, what would you like to be different?', 'Is the thing you spend the most time on also the most important?'],
    money: ['Of what you spent last month, what was most worth it?', 'If you had a little more money, what would you protect first?'],
    relation: ['What is the one thing you most want to hear in this relationship?', 'Keeping some distance or cutting ties — which do you need right now?'],
    self: ['When did you last really laugh?', 'Take away other people’s expectations — what do you truly want to do?'],
  },
  ASK_BLOCK: k => `‘${k}’ — where does this idea from your obstacle card show up in your days lately?`,
  WEEK: {
    love: ['Tell someone you like (or yourself) one thing you’re grateful for, out loud.', 'Write down three things you won’t compromise on in love.', 'Take yourself on a solo date — one place you’d enjoy even on your own.', 'Look back on how your feelings shifted this week, in one line.'],
    reunion: ['Put away one keepsake from your time together, or tuck it in a box.', 'Write the reasons you broke up in two columns: your side and theirs.', 'Start one new thing that doesn’t involve them.', 'Look back on how your feelings shifted this week, in one line.'],
    work: ['Cross one thing off your list that doesn’t actually need doing.', 'Pick one person to ask for help, and ask briefly.', 'Write down three things you got done this week.', 'Decide in advance the single most important task for next week.'],
    money: ['Sort last week’s spending into three groups: needed, wanted, just because.', 'Check one subscription or auto-payment you no longer use.', 'Make one day a no-spend day.', 'Set next month’s money goal in one line.'],
    relation: ['Send a short hello first.', 'Write what hurt you in one sentence, without blame.', 'Make one small plan you can laugh about together.', 'Note one good moment in your relationships this week.'],
    self: ['Make 30 minutes for doing nothing at all.', 'Write three sentences praising yourself.', 'Finish one small thing you’ve been putting off.', 'Note the moment you felt most like yourself this week.'],
  },
  FROM: ['After the Now card’s “One thing to try”', 'After the Obstacle card’s “One thing to try”', 'After the Next-step card’s “One thing to try”', 'Look back'],
  TOPIC_Q: ['love', 'getting back together', 'work', 'money', 'your relationships', 'yourself'],
  SUMMARY: (tq, keys, ups, flow) => `Your three cards for your question about ${tq}: ${keys.map(k => '‘' + k + '’').join(' → ')}. ${ups === 3 ? 'All three upright' : ups === 0 ? 'All three reversed' : ups + ' upright, ' + (3 - ups) + ' reversed'} — this spread is called ‘${flow}’.`,
  NOTE: 'This tarot reading is for fun. The cards are a mirror for how you feel now; they don’t decide your future. Make important decisions yourself, and with a professional when needed.',
};

var D=module.exports,Q=["‘", "’"];
function view(c){var d=D.MAJOR[c.n],s=c.rev?d.rev:d.up;return {n:c.n,id:T.MAJOR[c.n].id,name:d.name,alias:d.alias||'',rev:c.rev,dir:D.DIR[c.rev?1:0],key:s[0],core:s[1],tip:s[2]}}
window.TAROT={TOPIC:D.TOPIC.map(function(n,i){return {id:T.TOPIC[i].id,name:(D.CHIP||D.TOPIC)[i]}}),draw:T.draw,cryptoRnd:T.cryptoRnd,encode:T.encode,parse:T.parse,
 free:function(code){var p=T.parse(code);if(!p)return null;return {topic:D.TOPIC[p.topic],card:view(p.cards[0]),note:D.NOTE}}};})();
