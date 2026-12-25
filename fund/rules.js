// 펀드매니저 미션 규칙. 회사와 뉴스, 수익률은 모두 수업용 가상 설정이다.
(function (root) {
const ASSETS = [
  { id: 'bond', n: '나라 채권', d: '나라에 돈을 빌려주고 이자를 받아요. 조금씩 움직여요.', base: 0.6, vol: 0.4, risk: '낮음' },
  { id: 'food', n: '늘봄식품', d: '경기가 나빠도 사람들이 꾸준히 사는 먹거리를 만들어요.', base: 0.9, vol: 1.8, risk: '보통' },
  { id: 'gold', n: '금', d: '불안할 때 찾는 사람이 늘지만 이자는 없어요.', base: 0.6, vol: 2, risk: '보통' },
  { id: 'ship', n: '한결조선', d: '큰 배를 만들어 외국에 팔아요. 세계 경기에 민감해요.', base: 1.2, vol: 3.5, risk: '높음' },
  { id: 'energy', n: '새벽에너지', d: '기름을 정제하고 전기를 만들어요. 기름값에 민감해요.', base: 1.1, vol: 3.5, risk: '높음' },
  { id: 'chip', n: '바다반도체', d: '인공지능 서버에 들어가는 부품을 만들어요. 크게 오르내려요.', base: 1.6, vol: 4.5, risk: '매우 높음' },
];
const E = (t, d, mood, eff, why) => ({ t, d, mood, eff, why });
const NEWS = [
  E('기준금리가 오른다', '물가를 잡기 위해 중앙은행이 금리를 올린다는 소식이다.', 'dusk', { bond: -2, chip: -6, ship: -3, food: -1, energy: -2, gold: -3 }, '금리가 오르면 이미 나온 채권의 매력이 줄고, 돈을 빌려 크게 투자하는 회사의 부담이 커진다.'),
  E('기준금리가 내린다', '경기를 살리기 위해 중앙은행이 금리를 내린다는 소식이다.', 'dawn', { bond: 2, chip: 6, ship: 3, food: 1, energy: 2, gold: 3 }, '금리가 내리면 이미 나온 채권의 값이 오르고, 회사가 돈을 빌려 투자하기 쉬워진다.'),
  E('인공지능 서버 주문이 몰린다', '세계 곳곳의 데이터센터가 부품을 한꺼번에 주문한다는 소식이다.', 'night', { chip: 11, energy: 3 }, '서버가 늘면 반도체가 많이 팔리고, 서버를 돌릴 전기도 더 필요하다.'),
  E('반도체 재고가 쌓인다', '전자제품이 덜 팔려 창고에 부품이 남아돈다는 소식이다.', 'fog', { chip: -10, bond: 0.5 }, '재고가 쌓이면 값을 내려 팔아야 해서 반도체 회사의 이익이 줄어든다.'),
  E('산유국이 기름 생산을 줄인다', '기름값이 크게 오를 것이라는 소식이다.', 'dusk', { energy: 10, ship: -2, food: -3, chip: -2, gold: 3 }, '기름값이 오르면 에너지 회사는 유리하지만, 운송비와 재료비가 드는 회사는 불리하다.'),
  E('기름값이 떨어진다', '새 유전이 문을 열어 기름이 많아진다는 소식이다.', 'clear', { energy: -9, food: 3, ship: 1, chip: 1 }, '기름값이 내리면 에너지 회사의 이익은 줄고, 운송비를 쓰는 회사의 부담은 가벼워진다.'),
  E('대형 선박 주문이 들어온다', '외국 해운사가 친환경 선박 20척을 맡긴다는 소식이다.', 'clear', { ship: 10, energy: 1 }, '몇 년 치 일감이 생겨 조선사의 앞으로의 이익에 기대가 커진다.'),
  E('원화 가치가 떨어진다', '환율이 올라 1달러를 사는 데 더 많은 원화가 든다는 소식이다.', 'fog', { ship: 5, chip: 4, food: -4, gold: 4, energy: -2 }, '환율이 오르면 수출 회사는 유리하지만, 밀과 기름을 수입하는 회사는 재료비가 늘어난다.'),
  E('감염병이 퍼진다', '여러 나라가 이동을 줄인다는 소식이다.', 'rain', { food: 4, energy: -6, ship: -5, chip: -2, gold: 4, bond: 1.5 }, '이동이 줄면 기름과 배의 수요가 줄고, 집에서 먹는 식품과 안전한 자산을 찾는 사람이 늘어난다.'),
  E('큰 은행이 흔들린다', '외국의 큰 은행이 빌려준 돈을 돌려받지 못한다는 소식이다.', 'storm', { bond: 3, gold: 7, chip: -10, ship: -9, energy: -7, food: -3 }, '금융이 불안하면 위험한 자산을 팔고 채권과 금처럼 안전하다고 여기는 자산으로 돈이 몰린다.'),
  E('소비가 살아난다', '가게 매출과 일자리가 함께 늘어난다는 소식이다.', 'dawn', { food: 4, chip: 4, energy: 3, ship: 2, gold: -2, bond: -1 }, '소비가 늘면 회사들의 이익이 커지고, 안전한 자산을 찾는 사람은 줄어든다.'),
  E('태풍이 항구를 덮친다', '강한 태풍으로 부두와 창고가 멈춘다는 소식이다.', 'storm', { ship: -8, food: -4, energy: 2, gold: 1, bond: 0.5 }, '항구가 멈추면 배를 만들고 재료를 들여오는 일이 늦어진다.'),
];
const SOURCES = [
  { id: 'official', n: '공식 발표', d: '기관이나 회사가 직접 밝힌 내용', p: 0.85 },
  { id: 'report', n: '전문가 예상', d: '자료를 보고 내다본 의견', p: 0.5 },
  { id: 'rumor', n: '떠도는 소문', d: '누가 처음 말했는지 알 수 없는 글', p: 0.15 },
];
const CLIENTS = [
  { id: 'couple', n: '은퇴를 앞둔 부부', say: '노후에 쓸 돈이에요. 많이 벌기보다 잃지 않게 해 주세요.', target: 6, limit: 6, level: '차분한 도전' },
  { id: 'school', n: '학교 장학재단', say: '해마다 장학금을 줘야 해요. 꾸준히 늘려 주세요.', target: 12, limit: 9, level: '보통 도전' },
  { id: 'youth', n: '청년 창업 모임', say: '몇 년 뒤 회사를 세울 거예요. 위험을 조금 감수할게요.', target: 20, limit: 14, level: '큰 도전' },
];
const REASONS = ['뉴스가 사실이라고 봤다', '위험을 나누려고 했다', '손실을 막으려고 했다', '오래 가져가려고 했다', '목표에 맞춰 더 도전했다'];
const QUARTERS = 8, CAP = 50, FEE = 0.3, START = 100;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 같은 시장 번호를 넣으면 누구나 같은 뉴스와 같은 수익률을 만난다.
function market(code) {
  const r = rng(code * 7919 + 13), gauss = () => (r() + r() + r() + r() - 2) * 1.7;
  const deck = NEWS.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const more = NEWS.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const all = deck.concat(more), q = [];
  while (q.length < QUARTERS) {
    const a = all.shift(); let j = all.findIndex(x => x !== a), b = all.splice(j < 0 ? 0 : j, 1)[0];
    const pick = i => { const s = SOURCES[Math.floor(r() * 3)]; return { i, src: s.id, real: r() < s.p }; };
    const news = [pick(a), pick(b)], ret = {};
    ASSETS.forEach(x => {
      let v = x.base + x.vol * gauss() * 0.8;
      news.forEach(n => { const e = NEWS[n.i].eff[x.id] || 0; v += n.real ? e : -0.6 * e; });
      ret[x.id] = Math.round(v * 10) / 10;
    });
    q.push({ news, ret });
  }
  return q;
}
const start = (client, code) => ({ v: 1, client, code, q: 0, ph: 'invest', w: { bond: 40, food: 20, gold: 10, ship: 10, energy: 10, chip: 10 }, prev: null, val: START, peak: START, worst: 0, check: null, reason: null, note: '', log: [], over: null });
const total = w => Object.values(w).reduce((a, b) => a + b, 0);
function run(S, q = market(S.code)[S.q]) {
  const move = S.prev ? ASSETS.reduce((a, x) => a + Math.abs(S.w[x.id] - S.prev[x.id]), 0) / 2 : 0;
  const fee = move * FEE / 100, gross = ASSETS.reduce((a, x) => a + S.w[x.id] / 100 * q.ret[x.id], 0), net = gross - fee;
  const before = S.val; S.val = before * (1 + net / 100); S.peak = Math.max(S.peak, S.val);
  const dd = (1 - S.val / S.peak) * 100; S.worst = Math.max(S.worst, dd);
  S.log.push({ w: { ...S.w }, ret: q.ret, news: q.news, net, fee, val: S.val, dd, check: S.check, reason: S.reason, note: S.note });
  const c = CLIENTS[S.client], gain = (S.val / START - 1) * 100;
  S.over = dd > c.limit ? 'limit' : S.q + 1 >= QUARTERS ? (gain >= c.target ? 'win' : 'short') : null;
  S.prev = { ...S.w }; S.ph = 'result';
  return S;
}
function next(S) { if (S.over) S.ph = 'end'; else Object.assign(S, { q: S.q + 1, ph: 'invest', check: null, reason: null, note: '' }); return S; }
root.FUND = { ASSETS, NEWS, SOURCES, CLIENTS, REASONS, QUARTERS, CAP, FEE, START, market, start, run, next, total };
})(typeof window === 'undefined' ? module.exports : window);
