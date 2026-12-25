// 수요·공급 장터 규칙. 팀과 마을 사람이 부른 값을 모아 시장 가격을 정한다. 숫자는 수업용 가상 설정이다.
(function (root) {
// d: 사려는 사람이 낼 수 있는 값의 변화, s: 만드는 데 드는 값의 변화
const NEWS = [
  { id: 'persimmon', g: '감', p: 14, s: 5, t: '감나무 밭에 가뭄이 들었다', d: '올해는 감이 적게 열리고, 물을 길어 오는 데 품도 더 든다.', ans: 's-', why: '감을 내놓기 어려워져 공급이 줄었어요. 공급 곡선이 왼쪽으로 움직이면 가격은 오르고 거래량은 줄어요.', mood: 'heat' },
  { id: 'pear', g: '배', p: 13, d1: 5, t: '감값이 오르자 배를 찾는다', d: '비싼 감 대신 배를 사려는 사람이 늘었다.', ans: 'd+', why: '배는 감을 대신할 수 있는 대체재예요. 감이 비싸지면 배의 수요가 늘어 가격과 거래량이 함께 올라요.', mood: 'fall' },
  { id: 'fish', g: '조기', p: 15, s: -5, t: '조기 떼가 바다에 가득하다', d: '배마다 조기를 가득 싣고 돌아왔다.', ans: 's+', why: '조기를 쉽게 잡게 되어 공급이 늘었어요. 가격은 내리고 거래량은 늘어요.', mood: 'clear' },
  { id: 'fishrumor', g: '조기', p: 15, d1: -5, t: '조기를 먹고 탈이 났다는 말이 돈다', d: '장에 온 사람들이 조기 앞을 그냥 지나친다.', ans: 'd-', why: '사려는 사람이 줄어 수요 곡선이 왼쪽으로 움직였어요. 가격과 거래량이 함께 내려요.', mood: 'fog' },
  { id: 'hat', g: '삿갓', p: 12, d1: 6, t: '장마가 시작됐다', d: '비를 막아 줄 삿갓을 찾는 사람이 줄을 섰다.', ans: 'd+', why: '날씨가 바뀌어 수요가 늘었어요. 가격이 오르자 파는 사람도 더 많이 내놓았어요.', mood: 'rain' },
  { id: 'coat', g: '솜옷', p: 18, d1: -6, t: '겨울이 유난히 따뜻하다', d: '솜옷을 사려던 사람들이 발길을 돌린다.', ans: 'd-', why: '솜옷이 덜 필요해져 수요가 줄었어요. 가격이 내리면 팔지 않고 돌아가는 사람도 생겨요.', mood: 'dawn' },
  { id: 'cake', g: '떡', p: 12, s: 5, t: '쌀값이 크게 올랐다', d: '떡집마다 재료값 걱정이 가득하다.', ans: 's-', why: '재료값이 오르면 같은 값에 팔 수 있는 떡이 줄어요. 공급이 줄어 가격이 올라요.', mood: 'fall' },
  { id: 'mill', g: '떡', p: 14, s: -5, t: '새 물레방아가 생겼다', d: '하루 걸리던 쌀 찧기가 한나절이면 끝난다.', ans: 's+', why: '생산 기술이 좋아지면 만드는 값이 싸져 공급이 늘어요. 더 많은 사람이 싸게 살 수 있어요.', mood: 'clear' },
  { id: 'syrup', g: '조청', p: 12, d1: 5, t: '떡이 잘 팔리자 조청도 찾는다', d: '떡을 찍어 먹을 조청을 함께 사 간다.', ans: 'd+', why: '떡과 조청은 함께 쓰는 보완재예요. 떡이 많이 팔리면 조청의 수요도 늘어요.', mood: 'dawn' },
  { id: 'ice', g: '얼음', p: 14, d1: 6, t: '무더위에 얼음값이 치솟는다', d: '관아가 얼음값을 묶을지 장터 사람들에게 묻는다.', ans: 'd+', vote: ['시장에 맡기기', '최고 가격 정하기'], rule: 'cap', at: 14, why: '더워서 수요가 늘고 가격이 올랐어요. 비싸도 꼭 필요한 사람은 살 수 있었지만, 돈이 모자란 사람은 사지 못했어요.', why2: '값을 시장 가격보다 낮게 묶자 사려는 사람은 늘고 팔려는 얼음은 줄어 부족해졌어요. 싸게 산 사람도 있지만, 줄을 서고도 못 산 사람이 생겼어요.', mood: 'heat' },
  { id: 'rice', g: '쌀', p: 16, s: -6, t: '큰 풍년으로 쌀값이 떨어진다', d: '농민을 돕기 위해 쌀의 최저 가격을 정할지 의논한다.', ans: 's+', vote: ['시장에 맡기기', '최저 가격 정하기'], rule: 'floor', at: 16, why: '쌀이 흔해져 가격이 내렸어요. 많은 사람이 싸게 샀지만 농민이 한 가마에서 얻는 돈은 줄었어요.', why2: '값을 시장 가격보다 높게 정하자 팔려는 쌀은 늘고 사려는 사람은 줄어 쌀이 남았어요. 판 농민은 이득이지만 못 판 농민도 있어요.', mood: 'fall' },
  { id: 'wood', g: '장작', p: 14, d1: 5, t: '추위로 장작 연기가 마을을 덮는다', d: '맑은 공기를 위해 장작에 세금을 매길지 정한다.', ans: 'd+', vote: ['세금 없이 두기', '한 짐에 4냥 세금'], rule: 'tax', at: 4, why: '추워서 수요가 늘고 장작이 많이 거래됐어요. 연기로 생긴 불편은 장작값에 들어 있지 않아요.', why2: '세금이 붙어 사는 사람은 더 내고 파는 사람은 덜 받았어요. 거래량이 줄어 연기도 줄었어요.', mood: 'snow' },
];
const CARDS = [
  { id: 'ad', n: '소리꾼 부르기', d: '장터에 살 사람이 4명 더 와요. 수요가 늘어요.' },
  { id: 'cart', n: '이웃 마을 수레', d: '이웃 마을 상인이 물건 4개를 더 가져와요. 공급이 늘어요.' },
  { id: 'spy', n: '장터 살펴보기', d: '마을 사람들만 있을 때의 가격을 미리 알려 줘요.' },
];
const GUESS = [['d+', '수요가 는다'], ['d-', '수요가 준다'], ['s+', '공급이 는다'], ['s-', '공급이 준다']];
const COLORS = ['파랑', '주황', '초록', '보라'], START = 30, RENT = 14, BONUS = 5, MAX = 40;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// 규칙을 정하는 장은 가운데와 마지막에 한 번씩 연다.
function deck(code, rounds) {
  const r = rng(code * 6151 + 11), a = shuffle(NEWS.map((_, i) => i).filter(i => !NEWS[i].vote), r), b = shuffle(NEWS.map((_, i) => i).filter(i => NEWS[i].vote), r), mid = Math.floor(rounds / 2);
  return Array.from({ length: rounds }, (_, k) => (k === mid - 1 && rounds > 4) || k === rounds - 1 ? b.pop() : a.pop());
}
const start = (teams, rounds, code) => deal({ v: 1, code, rounds, r: 0, ph: 'turn', at: 0, votes: {}, hist: [], teams: teams.map((t, i) => ({ name: t.name, ai: t.ai, c: i, coin: START, cards: CARDS.map(c => c.id), path: [START] })) });
const news = S => NEWS[deck(S.code, S.rounds)[S.r]];
const seller = (S, c) => (c + S.r) % 2 === 0;
function deal(S) {
  const e = news(S), r = rng(S.code * 97 + S.r * 1009 + 3);
  S.teams.forEach(t => { const sell = seller(S, t.c), j = Math.floor(r() * 3) - 1; t.real = (sell ? [-7, -4, -2, 1] : [7, 4, 2, -1]).map(x => Math.max(1, e.p + x + j + (sell ? e.s || 0 : e.d1 || 0))); t.bid = t.real.slice(); t.off = [false, false, false, false]; t.guess = null; t.card = null; t.memo = ''; });
  return S;
}
// 마을 사람들이 부르는 값
function folk(S, moved = true) {
  const e = news(S), r = rng(S.code * 61 + S.r * 509 + 29), D = [], A = [];
  for (let i = 0; i < 12; i++) { D.push({ v: Math.max(1, Math.round(e.p + 9 - i * 1.4 + r() * 1.6 - 0.8 + (moved ? e.d1 || 0 : 0))) }); A.push({ v: Math.max(1, Math.round(e.p - 9 + i * 1.4 + r() * 1.6 - 0.8 + (moved ? e.s || 0 : 0))) }); }
  return { D, A };
}
function clear(D, A, rule, at, r) {
  const tie = a => a.forEach(x => { x.k = r(); }); tie(D); tie(A);
  D.sort((a, b) => b.v - a.v || a.k - b.k); A.sort((a, b) => a.v - b.v || a.k - b.k);
  const tax = rule === 'tax' ? at : 0; let q = 0; while (q < D.length && q < A.length && D[q].v >= A[q].v + tax) q++;
  let p = q ? Math.round((D[q - 1].v + A[q - 1].v + tax) / 2) : Math.round(((D[0] ? D[0].v : 10) + (A[0] ? A[0].v : 10)) / 2), buyers = D.slice(0, q), sellers = A.slice(0, q), short = 0;
  const free = p;
  if ((rule === 'cap' && p > at) || (rule === 'floor' && p < at)) {
    p = at; const b = D.filter(x => x.v >= p), s = A.filter(x => x.v <= p); q = Math.min(b.length, s.length); short = b.length - s.length;
    buyers = b.length > q ? shuffle(b, r).slice(0, q) : b; sellers = s.length > q ? shuffle(s, r).slice(0, q) : s;
  }
  return { p, get: p - tax, q, buyers, sellers, short, free };
}
function curves(S) {
  const f = folk(S), D = f.D, A = f.A, e = news(S), r = rng(S.code * 17 + S.r * 211 + 41);
  S.teams.forEach(t => { t.bid.forEach((v, i) => { if (!t.off[i]) (seller(S, t.c) ? A : D).push({ v, c: t.c, i }); }); if (t.card === 'ad') for (let i = 0; i < 4; i++) D.push({ v: Math.round(e.p + (e.d1 || 0) + 1 + r() * 7), x: 1 }); if (t.card === 'cart') for (let i = 0; i < 4; i++) A.push({ v: Math.max(1, Math.round(e.p + (e.s || 0) - 1 - r() * 7)), x: 1 }); });
  return { D, A, r };
}
const preview = S => { const f = folk(S); return clear(f.D, f.A, null, 0, rng(1)).p; };
function resolve(S) {
  const e = news(S), elder = +(rng(S.code * 3 + S.r * 71)() < 0.6), yes = S.teams.filter(t => S.votes[t.c] === 1).length + elder, on = !!e.vote && yes > (S.teams.length + 1) / 2, { D, A, r } = curves(S), m = clear(D, A, on ? e.rule : null, e.at, r), old = folk(S, false);
  // 비교용: 뉴스가 없었다면 같은 팀이 불렀을 값
  S.teams.forEach(t => t.bid.forEach((v, i) => { if (!t.off[i]) { const sell = seller(S, t.c); (sell ? old.A : old.D).push({ v: Math.max(1, v - (sell ? e.s || 0 : e.d1 || 0)) }); } }));
  const base = clear(old.D, old.A, null, 0, rng(1));
  const rows = S.teams.map(t => {
    const sell = seller(S, t.c), deals = (sell ? m.sellers : m.buyers).filter(x => x.c === t.c).map(x => x.i), gain = deals.reduce((a, i) => a + (sell ? m.get - t.real[i] : t.real[i] - m.p), 0), hit = t.guess === e.ans ? BONUS : 0;
    t.coin += gain + hit - RENT; if (t.card) t.cards = t.cards.filter(c => c !== t.card); t.path.push(t.coin);
    return { c: t.c, sell, deals, gain, hit, guess: t.guess, card: t.card, memo: t.memo, real: t.real.slice(), bid: t.bid.slice(), off: t.off.slice() };
  });
  const slim = a => a.map(x => ({ v: x.v, c: x.c })), sorted = (a, k) => slim(a).sort((x, y) => k * (x.v - y.v));
  S.hist.push({ i: NEWS.indexOf(e), on, elder: e.vote ? elder : null, p: m.p, get: m.get, q: m.q, short: m.short, free: m.free, p0: base.p, q0: base.q, D: sorted(D, -1), A: sorted(A, 1), D0: sorted(old.D, -1).map(x => x.v), A0: sorted(old.A, 1).map(x => x.v), rows, votes: { ...S.votes } }); S.ph = 'result'; return S;
}
function next(S) { if (S.r + 1 >= S.rounds) S.ph = 'end'; else { S.r++; S.at = 0; S.ph = 'turn'; S.votes = {}; deal(S); } return S; }
function ai(S, t) {
  const r = rng(S.code * 13 + S.r * 53 + t.c * 7 + 1), e = news(S), sell = seller(S, t.c); t.guess = r() < 0.65 ? e.ans : GUESS[Math.floor(r() * 4)][0];
  const k = Math.floor(r() * 3); t.bid = t.real.map(v => Math.max(1, v + (sell ? k : -k))); const want = sell ? 'ad' : 'cart'; if (t.cards.includes(want) && r() < 0.35) t.card = want;
}
const aiVote = (S, t) => { const e = news(S), sell = seller(S, t.c); return e.rule === 'floor' ? +sell : e.rule === 'cap' ? +!sell : +(rng(S.code + S.r * 3 + t.c)() < 0.5); };
root.MARKET = { NEWS, CARDS, GUESS, COLORS, START, RENT, BONUS, MAX, start, news, seller, preview, resolve, next, ai, aiVote, folk };
})(typeof window === 'undefined' ? module.exports : window);
