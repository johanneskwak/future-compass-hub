// 글로벌 모의투자 규칙. 나라와 사건, 숫자는 모두 수업용 가상 설정이다.
(function (root) {
// eff: 나라별 [주가 변화 %, 원화로 본 그 나라 돈값 변화 %]
const LANDS = [
  { id: 'verd', n: '베르디아', m: '리프', d: '밀과 과일을 길러 온 세계에 팔아요.', tag: '농업' },
  { id: 'arkan', n: '아르칸', m: '아르', d: '큰 은행과 소비 시장이 있어요. 세계 무역에서 이 나라 돈을 많이 써요.', tag: '금융·소비' },
  { id: 'sola', n: '솔라네', m: '솔', d: '기름과 가스를 캐서 팔아요.', tag: '에너지' },
  { id: 'coral', n: '코랄리아', m: '펄', d: '바다 여행을 오는 손님으로 먹고살아요.', tag: '관광' },
  { id: 'nuri', n: '누리', m: '원', d: '우리 팀이 사는 나라예요. 반도체와 배를 수출하고, 환율이 바뀌어도 원화 그대로예요.', tag: '첨단 수출' },
  { id: 'mirko', n: '미르코', m: '미르', d: '큰 공장에서 만든 물건을 여러 나라에 팔아요.', tag: '제조업' },
];
const EVENTS = [
  { id: 'rateup', mood: 'dusk', t: '아르칸이 기준금리를 올린다', d: '아르칸 중앙은행이 물가를 잡으려고 금리를 올려요.', q: '이자를 더 주는 나라의 돈은 인기가 많아질까요, 줄어들까요?', eff: { arkan: [-5, 8], nuri: [-3, 0], mirko: [-4, -3], coral: [-2, -3], sola: [-2, -1], verd: [-2, -2] }, why: '금리가 오르면 이자를 받으려고 아르칸 돈을 찾는 사람이 늘어요. 하지만 돈을 빌린 회사들은 부담이 커져 주가가 내려요.' },
  { id: 'ratedown', mood: 'dawn', t: '아르칸이 기준금리를 내린다', d: '아르칸 중앙은행이 경기를 살리려고 금리를 내려요.', q: '아르칸의 주가와 돈값은 같은 방향으로 움직일까요?', eff: { arkan: [7, -7], nuri: [3, 0], mirko: [4, 3], coral: [2, 3], sola: [2, 1], verd: [1, 2] }, why: '금리가 내리면 회사가 돈을 빌리기 쉬워 주가가 오르지만, 아르칸 돈의 인기는 줄어요. 주가가 올라도 환율 때문에 이익이 사라질 수 있어요.' },
  { id: 'oilcut', mood: 'dusk', t: '솔라네가 기름 생산을 줄인다', d: '세계의 기름값이 빠르게 오르고 있어요.', q: '기름을 파는 나라와 사는 나라는 어떻게 달라질까요?', eff: { sola: [12, 5], mirko: [-6, -2], coral: [-5, -2], nuri: [-4, 0], verd: [-2, 0], arkan: [-2, 0] }, why: '기름을 파는 솔라네는 돈을 더 벌어요. 공장과 비행기를 돌리는 나라는 비용이 늘어요.' },
  { id: 'green', mood: 'clear', t: '값싼 태양광 전지가 나온다', d: '누리와 미르코 회사가 전기를 싸게 만드는 전지를 내놓았어요.', q: '기름을 덜 쓰게 되면 누가 웃고 누가 울까요?', eff: { sola: [-10, -5], nuri: [6, 0], mirko: [5, 1], coral: [3, 1] }, why: '기름을 덜 찾게 돼 솔라네의 수입이 줄어요. 전지를 만드는 나라는 수출이 늘어요.' },
  { id: 'tariff', mood: 'storm', t: '아르칸과 미르코가 관세로 다툰다', d: '아르칸이 미르코 물건에 높은 세금을 매기려고 해요.', q: '두 나라가 다투면 그 자리를 대신 채울 나라는 어디일까요?', vote: ['관세를 그대로 두기', '관세를 함께 낮추기'], eff: { mirko: [-10, -4], arkan: [-5, 1], nuri: [-4, 0], verd: [5, 1], coral: [-1, 0] }, eff2: { mirko: [8, 3], arkan: [4, 0], nuri: [3, 0], verd: [-3, 0], sola: [2, 0] }, why: '관세가 붙으면 미르코 물건이 비싸져 덜 팔리고, 아르칸 사람들도 비싸게 사야 해요. 농산물은 베르디아가 대신 팔아요.', why2: '관세가 낮아지면 물건이 오가기 쉬워 공장과 가게가 함께 살아나요. 대신 팔던 베르디아의 이익은 줄어요.' },
  { id: 'drought', mood: 'dusk', t: '베르디아에 큰 가뭄이 든다', d: '밀 수확이 절반으로 줄었어요.', q: '먹거리를 수입하는 나라는 어떤 영향을 받을까요?', eff: { verd: [-10, -3], coral: [-4, -1], mirko: [-3, 0], nuri: [-2, 0], arkan: [2, 1] }, why: '팔 곡식이 줄어 베르디아가 가장 크게 흔들려요. 먹거리를 수입하는 나라는 물가가 올라요. 농사도 짓는 아르칸은 곡식을 비싸게 팔아요.' },
  { id: 'virus', mood: 'fog', t: '새로운 감염병이 퍼진다', d: '여러 나라가 국경을 닫을지, 백신을 나눌지 고민해요.', q: '사람의 이동이 멈추면 가장 먼저 흔들릴 나라는 어디일까요?', vote: ['나라마다 국경 닫기', '백신을 함께 나누기'], eff: { coral: [-14, -5], sola: [-7, -2], mirko: [-6, -2], arkan: [-4, 3], nuri: [-3, 0], verd: [2, 0] }, eff2: { coral: [-4, -1], sola: [-2, 0], mirko: [1, 0], arkan: [2, 0], nuri: [4, 0], verd: [1, 0] }, why: '이동이 멈춰 관광과 기름이 크게 줄어요. 불안할 때는 많이 쓰이는 아르칸 돈을 찾는 사람이 늘어요.', why2: '백신을 나누면 이동이 빨리 되살아나 피해가 작아져요. 백신 장비를 만드는 누리의 수출도 늘어요.' },
  { id: 'ai', mood: 'night', t: '인공지능 열풍이 분다', d: '세계의 회사들이 서버와 반도체를 앞다투어 사요.', q: '반도체 말고도 더 많이 필요해질 것은 무엇일까요?', eff: { nuri: [10, 0], arkan: [6, 2], sola: [4, 1], mirko: [2, 0] }, why: '반도체를 만드는 누리와 인공지능 회사가 많은 아르칸이 올라요. 서버를 돌릴 전기도 필요해 솔라네도 조금 올라요.' },
  { id: 'climate', mood: 'rain', t: '세계 기후 회의가 열린다', d: '탄소를 많이 내보내는 회사에 세금을 매길지 정해요.', q: '세금이 생기면 부담이 큰 나라와 도움을 받는 나라는 어디일까요?', vote: ['세금 없이 지금처럼 하기', '탄소에 세금 매기기'], eff: { coral: [-7, -2], verd: [-6, -1], sola: [5, 1], mirko: [3, 0] }, eff2: { sola: [-9, -3], mirko: [-5, -1], nuri: [4, 0], verd: [5, 1], coral: [6, 1] }, why: '기름과 공장은 당장 부담이 없지만, 바닷가와 농사짓는 나라는 태풍과 가뭄 피해가 커져요.', why2: '기름과 공장은 세금 부담이 커져요. 친환경 기술을 파는 누리와 기후 피해가 줄어드는 나라는 도움을 받아요.' },
  { id: 'travel', mood: 'dawn', t: '해외여행이 인기를 끈다', d: '코랄리아로 가는 비행기 표가 모두 팔렸어요.', q: '여행자가 늘면 코랄리아 돈을 찾는 사람은 어떻게 될까요?', eff: { coral: [11, 5], sola: [4, 1], verd: [2, 0], arkan: [1, 0], nuri: [-1, 0] }, why: '여행자는 그 나라 돈으로 바꿔 써요. 그래서 코랄리아의 주가와 돈값이 함께 올라요. 비행기 연료를 파는 솔라네도 도움을 받아요.' },
  { id: 'wondown', mood: 'fog', t: '원화 가치가 떨어진다', d: '1아르를 사는 데 원화가 더 많이 들어요.', q: '이미 다른 나라에 투자한 팀은 좋을까요, 나쁠까요?', eff: { nuri: [4, 0], arkan: [0, 7], sola: [0, 6], verd: [0, 6], mirko: [-1, 6], coral: [-1, 6] }, why: '다른 나라 돈의 값이 원화보다 비싸져서 해외에 투자한 팀이 유리해요. 누리의 수출품은 외국에서 더 싸 보여 잘 팔려요.' },
  { id: 'wonup', mood: 'clear', t: '원화 가치가 오른다', d: '1아르를 더 적은 원화로 살 수 있어요.', q: '해외 투자의 값을 원화로 다시 세면 어떻게 될까요?', eff: { nuri: [-2, 0], arkan: [0, -6], sola: [0, -5], verd: [0, -5], mirko: [1, -5], coral: [3, -5] }, why: '해외 주가가 그대로여도 원화로 바꾸면 값이 줄어요. 누리 수출품은 외국에서 비싸 보여 덜 팔려요.' },
  { id: 'bubble', mood: 'storm', t: '미르코의 집값 거품이 꺼진다', d: '큰 건설 회사가 빚을 갚지 못했어요.', q: '미르코에 재료를 팔던 나라는 어떻게 될까요?', eff: { mirko: [-13, -5], sola: [-5, -1], verd: [-4, -1], nuri: [-3, 0], arkan: [1, 3], coral: [-2, 0] }, why: '빚을 못 갚는 회사가 늘어 미르코가 크게 흔들려요. 미르코에 기름과 곡식을 팔던 나라도 함께 어려워져요.' },
  { id: 'canal', mood: 'clear', t: '새로운 바닷길이 열린다', d: '배가 돌아가던 길이 절반으로 짧아졌어요.', q: '물건을 배로 많이 보내는 나라는 어디일까요?', eff: { mirko: [7, 1], verd: [7, 2], nuri: [5, 0], sola: [-3, 0], arkan: [1, 0] }, why: '운송비가 줄어 물건과 곡식을 수출하는 나라가 유리해요. 배가 기름을 덜 써서 솔라네는 조금 손해예요.' },
];
const DICE = [
  { id: 'strong', n: '예상보다 큰 충격', k: 1.5, p: 0.25 }, { id: 'normal', n: '예상한 만큼의 충격', k: 1, p: 0.45 },
  { id: 'weak', n: '예상보다 작은 충격', k: 0.4, p: 0.17 }, { id: 'priced', n: '이미 값에 들어 있던 소식', k: -0.4, p: 0.13 },
];
const START = 1000, ACTS = 3, LOT = 3, FEE = 0.01, DIV = 0.01, TOP = 5, BONUS = 20, INS = 15;
const COLORS = ['파랑', '주황', '초록', '보라'];
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const world = (code, rounds) => {
  const r = rng(code * 104729 + 7), deck = EVENTS.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return deck.slice(0, rounds).map(i => {
    let x = r(), d = 0; while (d < DICE.length - 1 && x > DICE[d].p) { x -= DICE[d].p; d++; }
    if (EVENTS[i].vote && DICE[d].k < 0) d = 1;
    return { i, d, n: LANDS.map(l => [(r() + r() - 1) * 6 - 0.5, l.id === 'nuri' ? 0 : (r() + r() - 1) * 4]) };
  });
};
const empty = v => Object.fromEntries(LANDS.map(l => [l.id, v]));
function start(teams, rounds, code) {
  return { v: 1, code, rounds, r: 0, ph: 'turn', at: 0, price: empty(100), rate: empty(100), supply: 2 * teams.length + 4, votes: {}, hist: [],
    teams: teams.map((t, i) => ({ name: t.name, ai: t.ai, c: i, cash: START, own: empty(0), acts: ACTS, ins: [], guess: null, memo: '', path: [START], fx: 0, log: [] })) };
}
const cost = (S, id) => S.price[id] * S.rate[id] / 100;
const worth = (S, t) => t.cash + LANDS.reduce((a, l) => a + t.own[l.id] * cost(S, l.id), 0);
const left = (S, id) => S.supply - S.teams.reduce((a, t) => a + t.own[id], 0);
const order = S => S.teams.map((_, i) => (i + S.r) % S.teams.length);
const event = S => EVENTS[world(S.code, S.rounds)[S.r].i];
function trade(S, t, id, n) {
  if (t.acts < 1 || !n || Math.abs(n) > LOT) return false;
  const v = cost(S, id) * Math.abs(n), f = v * FEE;
  if (n > 0) { if (left(S, id) < n || t.cash < v + f) return false; t.cash -= v + f; } else { if (t.own[id] < -n) return false; t.cash += v - f; }
  t.own[id] += n; t.acts--; t.log.push({ r: S.r, k: n > 0 ? 'buy' : 'sell', id, n: Math.abs(n) }); return true;
}
function insure(S, t, id) { if (id === 'nuri' || t.acts < 1 || t.cash < INS || !t.own[id] || t.ins.includes(id)) return false; t.cash -= INS; t.acts--; t.ins.push(id); t.log.push({ r: S.r, k: 'ins', id }); return true; }
// 거래: a가 give를 주고 b에게서 take를 받는다. {id, n, cash}
const can = (t, o) => t.cash >= o.cash && (!o.n || t.own[o.id] >= o.n);
function swap(S, a, b, give, take) {
  if (a === b || !can(a, give) || !can(b, take) || give.n + take.n === 0) return false;
  a.cash += take.cash - give.cash; b.cash += give.cash - take.cash;
  if (give.n) { a.own[give.id] -= give.n; b.own[give.id] += give.n; } if (take.n) { b.own[take.id] -= take.n; a.own[take.id] += take.n; }
  a.log.push({ r: S.r, k: 'deal', w: b.c }); b.log.push({ r: S.r, k: 'deal', w: a.c }); return true;
}
function resolve(S) {
  const w = world(S.code, S.rounds)[S.r], e = EVENTS[w.i]; let second = false;
  if (e.vote) { const yes = S.teams.filter(t => S.votes[t.c] === 1).length; second = yes > S.teams.length / 2; }
  const eff = second ? e.eff2 : e.eff, k = DICE[w.d].k, ch = {}, before = S.teams.map(t => worth(S, t));
  LANDS.forEach((l, i) => {
    const f = eff[l.id] || [0, 0], p = f[0] * k + w.n[i][0], r = l.id === 'nuri' ? 0 : f[1] * k + w.n[i][1];
    ch[l.id] = { p, r, t: ((1 + p / 100) * (1 + r / 100) - 1) * 100 };
  });
  const old = { ...S.rate };
  LANDS.forEach(l => { S.price[l.id] *= 1 + ch[l.id].p / 100; S.rate[l.id] *= 1 + ch[l.id].r / 100; });
  const best = LANDS.slice().sort((a, b) => ch[b.id].t - ch[a.id].t)[0].id;
  const rows = S.teams.map((t, i) => {
    let fx = 0, div = 0, ins = 0, top = 0;
    LANDS.forEach(l => {
      const g = t.own[l.id] * S.price[l.id] * (S.rate[l.id] - old[l.id]) / 100; fx += g;
      if (t.ins.includes(l.id) && g < 0) ins -= g;
      div += t.own[l.id] * cost(S, l.id) * DIV;
      if (t.own[l.id] && S.teams.every(o => o === t || o.own[l.id] < t.own[l.id])) top += TOP;
    });
    const hit = t.guess === best ? BONUS : 0; t.cash += div + ins + top + hit; t.fx += fx + ins;
    const v = worth(S, t); t.path.push(v);
    return { c: t.c, d: v - before[i], v, fx, div, ins, top, hit, guess: t.guess, memo: t.memo };
  });
  S.hist.push({ i: w.i, d: w.d, second, ch, best, rows, votes: { ...S.votes } }); S.ph = 'result'; return S;
}
function next(S) {
  if (S.r + 1 >= S.rounds) { S.ph = 'end'; return S; }
  S.r++; S.ph = 'turn'; S.at = 0; S.votes = {}; S.teams.forEach(t => Object.assign(t, { acts: ACTS, ins: [], guess: null, memo: '' })); return S;
}
// 컴퓨터 팀: 뉴스를 어느 정도 맞게 읽지만 가끔 틀린다.
function view(S, t, noise = 4) {
  const e = event(S), r = rng(S.code * 31 + S.r * 977 + t.c * 13 + 5), sc = {};
  LANDS.forEach(l => { const a = e.eff[l.id] || [0, 0], b = (e.eff2 || e.eff)[l.id] || [0, 0]; sc[l.id] = (a[0] + a[1] + b[0] + b[1]) / 2 * 0.85 + (r() + r() - 1) * noise * 2; }); return sc;
}
function ai(S, t, noise) {
  const sc = view(S, t, noise), rank = LANDS.map(l => l.id).sort((a, b) => sc[b] - sc[a]); t.guess = rank[0];
  for (const id of rank.slice().reverse()) if (t.acts > 1 && t.own[id] && sc[id] < -2) trade(S, t, id, -Math.min(LOT, t.own[id]));
  for (const id of rank) while (t.acts && sc[id] > -1) { const n = Math.min(LOT, left(S, id), Math.floor(t.cash / (cost(S, id) * (1 + FEE)))); if (n < 1 || !trade(S, t, id, n)) break; }
}
const aiVote = (S, t) => { const e = event(S), v = f => LANDS.reduce((a, l) => { const x = f[l.id] || [0, 0]; return a + t.own[l.id] * cost(S, l.id) * (x[0] + x[1]); }, 0); return v(e.eff2) >= v(e.eff) ? 1 : 0; };
const aiDeal = (S, t, get, pay) => { const sc = view(S, t), v = o => o.cash + (o.n ? o.n * cost(S, o.id) * (1 + sc[o.id] / 100) : 0); return v(get) >= v(pay) * 1.01; };
root.WORLD = { LANDS, EVENTS, DICE, COLORS, START, ACTS, LOT, FEE, DIV, TOP, BONUS, INS, world, start, cost, worth, left, order, event, trade, insure, can, swap, resolve, next, ai, aiVote, aiDeal };
})(typeof window === 'undefined' ? module.exports : window);
