// 삼권분립 마블 규칙. 안건과 재판관 의견 수는 모두 수업용 가상 설정이다.
// m: 민생 변화, r: 권리 변화, seats: 찬성 의석(300석), v: 헌법재판관 9명 중 위헌 의견 수
(function (root) {
const ISSUES = [
  { t: '감염병이 빠르게 퍼진다', d: '환자가 매주 두 배로 늘어 병상이 부족하다.', ex: '시행령으로 확진되지 않은 사람의 위치 기록까지 모은다.', bills: [
    { n: '확진자 동선 공개법', d: '확진자의 이름과 이동 경로를 1년 동안 누구나 볼 수 있게 한다.', m: 3, r: -3, seats: 182, v: 8, why: '이름을 숨기고 접촉자에게만 알려도 목적을 이룰 수 있어 사생활을 지나치게 침해한다.' },
    { n: '접촉자 알림법', d: '이름 없이 접촉한 사람에게만 알리고 4주 뒤 기록을 지운다.', m: 2, r: -1, seats: 214, v: 2, why: '알리는 대상과 기간을 좁혀 권리 침해를 줄였다.' },
    { n: '검사 지원법', d: '원하는 사람에게 무료 검사와 쉬는 동안의 생활비를 지원한다.', m: 1, r: 1, seats: 188, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' }] },
  { t: '청소년의 잠이 부족하다', d: '밤늦게까지 온라인 서비스를 쓰는 학생이 늘었다.', ex: '시행령으로 모든 학생의 휴대폰 사용 기록을 학교에 보내게 한다.', bills: [
    { n: '이용 시간 선택법', d: '본인이나 보호자가 요청하면 서비스 회사가 이용 시간을 제한한다.', m: 2, r: -1, seats: 205, v: 1, why: '요청한 경우에만 제한해 스스로 결정할 여지를 남겼다.' },
    { n: '밤 10시 접속 금지법', d: '18세 미만은 밤 10시부터 모든 온라인 서비스에 접속할 수 없다.', m: 2, r: -3, seats: 165, v: 7, why: '학습이나 긴급 연락까지 모두 막아 필요한 범위를 넘었다.' },
    { n: '수면 건강 지원법', d: '학교에 상담과 수면 교육을 늘리고 등교 시간을 조정하게 돕는다.', m: 1, r: 1, seats: 220, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' }] },
  { t: '큰 산불이 마을로 번진다', d: '주민이 대피하고 있지만 구조와 복구가 늦어지고 있다.', ex: '시행령으로 산불과 관계없는 지역의 출입까지 막는다.', bills: [
    { n: '긴급 통제·보상법', d: '위험 지역의 출입을 최대 72시간 막고 손해를 보상한다.', m: 3, r: -1, seats: 194, v: 2, why: '장소와 시간이 정해져 있고 손해도 보상한다.' },
    { n: '재난 보도 허가법', d: '혼란을 막기 위해 정부의 허가를 받은 언론만 현장을 보도한다.', m: 1, r: -2, seats: 209, v: 9, why: '헌법 제21조 제2항은 언론에 대한 허가와 검열을 인정하지 않는다.' },
    { n: '이재민 지원법', d: '집을 잃은 주민에게 임시 주택과 생활비를 지원한다.', m: 1, r: 1, seats: 216, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' }] },
  { t: '도심 집회 소음이 커졌다', d: '주민은 잠을 못 자고, 참가자는 목소리를 낼 곳이 필요하다고 말한다.', ex: '시행령으로 낮에 하는 조용한 집회까지 제한한다.', bills: [
    { n: '집회 허가법', d: '도심에서 집회를 하려면 내용을 미리 내고 경찰의 허가를 받아야 한다.', m: 2, r: -3, seats: 185, v: 9, why: '헌법 제21조 제2항은 집회에 대한 허가를 인정하지 않는다.' },
    { n: '집회 장소 지원법', d: '집회를 할 수 있는 광장을 늘리고 방음 시설을 만든다.', m: 1, r: 1, seats: 171, v: 0, why: '집회의 자유를 돕는 방법이다.' },
    { n: '밤 소음 기준법', d: '밤 시간 주거 지역에서만 소리 크기의 한도를 정한다.', m: 2, r: -1, seats: 209, v: 1, why: '집회는 그대로 할 수 있고 시간과 장소, 소리만 좁게 제한한다.' }] },
  { t: '온라인 사기와 거짓 정보가 늘었다', d: '유명인을 사칭한 계정에 속아 돈을 잃은 사람이 많다.', ex: '시행령으로 정부를 비판한 글까지 차단 대상에 넣는다.', bills: [
    { n: '사칭 계정 차단법', d: '사칭이 확인된 계정을 법원의 결정으로 막고 이의를 제기할 수 있게 한다.', m: 2, r: -1, seats: 197, v: 1, why: '대상이 분명하고 억울한 사람이 다툴 절차가 있다.' },
    { n: '해로운 글 처벌법', d: '사회에 해로운 글을 쓴 사람을 처벌한다. 무엇이 해로운지는 따로 정하지 않는다.', m: 2, r: -3, seats: 211, v: 8, why: '무엇이 처벌되는지 알 수 없어 명확하지 않고 표현의 자유를 크게 움츠러들게 한다.' },
    { n: '피해 예방 교육법', d: '사기 수법을 알리고 피해자의 신고와 상담을 돕는다.', m: 1, r: 1, seats: 203, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' }] },
  { t: '전세 사기 피해가 커졌다', d: '보증금을 돌려받지 못한 세입자가 전국에서 늘고 있다.', ex: '시행령으로 모든 임대인의 통장 내역을 영장 없이 살펴본다.', bills: [
    { n: '보증 가입 의무법', d: '집을 빌려주는 사람은 보증금 보험에 들어야 하고 나라가 비용 일부를 지원한다.', m: 2, r: -1, seats: 192, v: 3, why: '부담이 있지만 비용을 지원하고 세입자를 보호하는 데 필요한 정도로 제한했다.' },
    { n: '피해자 주거 지원법', d: '피해자에게 임시 주택과 무료 법률 상담을 제공한다.', m: 1, r: 1, seats: 218, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' },
    { n: '의심 임대인 몰수법', d: '사기가 의심되면 재판이 끝나기 전에도 재산을 모두 빼앗을 수 있다.', m: 3, r: -3, seats: 206, v: 8, why: '의심만으로 재판 없이 재산을 빼앗아 적법한 절차를 지키지 않았다.' }] },
  { t: '의사가 없는 마을이 늘었다', d: '응급 환자가 병원까지 두 시간을 가야 하는 지역이 있다.', ex: '시행령으로 장학금을 받지 않은 의사에게도 지역 근무를 명령한다.', bills: [
    { n: '의사 지역 근무법', d: '새로 의사가 된 사람은 3년 동안 지역에서 일해야 한다. 지역은 고를 수 있고 수당을 준다.', m: 3, r: -2, seats: 187, v: 5, why: '직업의 자유를 크게 제한하지만 의료 공백이 심하다는 의견이 맞섰다. 위헌 의견이 과반이어도 6명이 안 되면 위헌 결정을 할 수 없다.' },
    { n: '지역 장학생법', d: '장학금을 받기로 선택한 학생만 졸업 뒤 지역에서 일정 기간 일한다.', m: 2, r: -1, seats: 207, v: 2, why: '스스로 선택한 사람에게만 의무가 생긴다.' },
    { n: '이동 진료 지원법', d: '이동 병원과 병원 사이의 화상 협진을 지원한다.', m: 1, r: 1, seats: 196, v: 0, why: '권리를 제한하지 않고 지원하는 방법이다.' }] },
];
const ROLES = { L: '국회', E: '정부', J: '법원' };
const ROUNDS = 5, LIMIT = 7, MAX = 10;
const clamp = (v, hi) => Math.max(0, Math.min(hi, v));
const LAWS = {
  veto: ['정부 → 국회', '법률안 재의 요구', '헌법 제53조', '대통령은 국회가 보낸 법률안에 이의가 있으면 15일 안에 다시 의결해 달라고 요구할 수 있다.'],
  over: ['국회 → 정부', '재의결', '헌법 제53조', '재적의원 과반수가 출석하고 출석의원 3분의 2 이상이 찬성하면 법률로 확정된다.'],
  audit: ['국회 → 정부', '국정조사', '헌법 제61조', '국회는 국정을 감사하거나 특정한 일을 조사할 수 있다.'],
  refer: ['법원 → 국회', '위헌법률심판 제청', '헌법 제107조 제1항 · 제113조', '법원이 요청하면 헌법재판소가 심판한다. 재판관 6명 이상이 찬성해야 위헌으로 결정된다.'],
  void: ['법원 → 정부', '명령·처분 심사', '헌법 제107조 제2항', '명령이나 처분이 헌법이나 법률에 어긋나는지는 재판에서 법원이 판단하고 대법원이 최종 심사한다.'],
};
const start = (humans, order) => ({ v: 1, humans, order, n: 0, m: 5, r: 5, pow: { L: 3, E: 3, J: 3 }, sc: { L: 0, E: 0, J: 0 }, uses: { veto: 0, over: 0, audit: 0, refer: 0, void: 0 }, log: [], ph: 'bill', bill: null, law: false, enf: null, over: null, notes: [] });
const issue = S => ISSUES[S.order[S.n]];
const bill = S => issue(S).bills[S.bill];
const mildest = S => issue(S).bills.findIndex(b => b.r === -1);
const ROLE_OF = { bill: 'L', sign: 'E', revote: 'L', enforce: 'E', audit: 'L', court: 'J' };
const sgn = x => (x > 0 ? '+' : '') + x;

function options(S) {
  const b = S.bill === null ? null : bill(S);
  switch (S.ph) {
    case 'bill': return { q: '어떤 법률안을 통과시킬까요?', o: issue(S).bills.map((x, i) => ({ id: String(i), t: x.n, d: x.d, e: `민생 ${sgn(x.m)} · 권리 ${sgn(x.r)} · 찬성 ${x.seats}석` })) };
    case 'sign': return { q: `국회가 통과시킨 ${b.n}, 어떻게 할까요?`, o: [
      { id: 'sign', t: '공포한다', d: '법률로 확정하고 시행을 준비해요.', e: '국회 힘 +1' },
      { id: 'veto', t: '재의를 요구한다', d: `이유를 붙여 국회로 돌려보내요. 찬성이 200석 이상이면 국회가 다시 통과시킬 수 있어요. 지금은 ${b.seats}석이에요.`, e: '정부 힘 +1 · 국회 힘 -1' }] };
    case 'revote': return { q: '정부가 법률안을 돌려보냈어요. 어떻게 할까요?', o: [
      ...(b.seats >= 200 ? [{ id: 'over', t: '그대로 다시 의결한다', d: `300명이 모두 출석하면 200명이 필요해요. ${b.seats}명이 찬성해 통과할 수 있어요.`, e: '국회 힘 +2 · 정부 힘 -1' }] : []),
      ...(S.bill !== mildest(S) ? [{ id: 'deal', t: `${issue(S).bills[mildest(S)].n}으로 바꾼다`, d: '정부와 협의한 새 법률안을 통과시켜요.', e: '국회 힘 +1' }] : []),
      { id: 'drop', t: '법률안을 포기한다', d: '이번에는 법을 만들지 않아요. 문제는 그대로 남아요.', e: '민생이 나빠져요' }] };
    case 'enforce': return { q: `${b.n}을 어떻게 시행할까요?`, o: [
      { id: 'law', t: '법이 정한 대로 시행한다', d: '법률이 맡긴 범위 안에서 집행해요.', e: '정부 힘 +1' },
      { id: 'wide', t: '시행령으로 범위를 넓힌다', d: issue(S).ex, e: '민생 +1 · 권리 -1 · 정부 힘 +2' },
      { id: 'min', t: '꼭 필요한 곳에만 시행한다', d: '대상을 줄여 천천히 시행해요.', e: '민생 -1 · 권리 +1' }] };
    case 'audit': return { q: '정부의 집행을 어떻게 살필까요?', o: [
      { id: 'audit', t: '국정조사를 한다', d: '집행 과정을 조사해요. 법의 범위를 넘었다면 바로잡게 해요.', e: '정부 힘 -1 · 잘못을 찾으면 -2' },
      { id: 'watch', t: '정부에 맡긴다', d: '이번에는 집행을 지켜봐요.', e: '변화 없음' }] };
    case 'court': return { q: '시민이 권리를 침해당했다며 소송을 냈어요. 어떻게 판단할까요?', o: [
      { id: 'refer', t: '법률이 헌법에 어긋나는지 묻는다', d: '헌법재판소에 위헌법률심판을 제청해요. 법원이 직접 법률을 없앨 수는 없어요.', e: '위헌이면 법률이 효력을 잃어요' },
      { id: 'void', t: '정부의 집행이 법을 어겼다고 판단한다', d: '법률은 그대로 두고 시행령이나 처분의 적용을 막아요.', e: '범위를 넘은 집행을 바로잡아요' },
      { id: 'ok', t: '법률과 집행 모두 문제없다고 판단한다', d: '권리 제한이 필요한 정도에 그쳤다고 봐요.', e: '시민의 청구를 받아들이지 않아요' }] };
  }
}
const add = (S, k, n) => { S.pow[k] = clamp(S.pow[k] + n, MAX); };
function act(S, id) {
  const b = S.bill === null ? null : bill(S), note = t => S.notes.push(t);
  if (S.ph === 'bill') { S.bill = +id; note(`국회가 ${bill(S).n}을 통과시켰어요.`); S.ph = 'sign'; }
  else if (S.ph === 'sign') {
    if (id === 'veto') {
      S.uses.veto++; add(S, 'E', 1); add(S, 'L', -1); if (b.v >= 6) S.sc.E += 2;
      note('정부가 재의를 요구했어요.'); S.ph = 'revote';
    } else { S.law = true; note('정부가 법률을 공포했어요.'); S.ph = 'enforce'; }
  } else if (S.ph === 'revote') {
    if (id === 'over') { S.uses.over++; add(S, 'L', 1); add(S, 'E', -1); S.sc.L++; S.sc.E--; S.law = true; note(`국회가 찬성 ${b.seats}표로 다시 의결했어요.`); S.ph = 'enforce'; }
    else if (id === 'deal') { S.bill = mildest(S); S.sc.L--; S.sc.E++; S.law = true; note(`국회와 정부가 협의해 ${bill(S).n}으로 바꿨어요.`); S.ph = 'enforce'; }
    else { note('국회가 법률안을 포기했어요.'); settle(S); }
  } else if (S.ph === 'enforce') {
    S.enf = id; note({ law: '정부가 법이 정한 대로 시행했어요.', wide: '정부가 시행령으로 범위를 넓혔어요.', min: '정부가 꼭 필요한 곳에만 시행했어요.' }[id]); S.ph = 'audit';
  } else if (S.ph === 'audit') {
    if (id === 'audit') {
      S.uses.audit++;
      if (S.enf === 'wide') { add(S, 'E', -2); S.sc.L += 1; S.sc.E -= 2; S.enf = 'fixed'; note('국정조사에서 법의 범위를 넘은 집행을 찾아 바로잡았어요.'); }
      else { add(S, 'E', -1); note('국정조사를 했지만 큰 잘못은 없었어요.'); }
    } else { note('국회가 집행을 정부에 맡겼어요.'); }
    // 권리가 제한된 사람이 있어야 재판이 열린다.
    if (b.r < 0 || S.enf === 'wide') S.ph = 'court'; else { note('소송이 없어 법원이 판단할 사건이 없었어요.'); settle(S); }
  } else if (S.ph === 'court') {
    const wide = S.enf === 'wide', bad = b.v >= 6;
    if (id === 'refer') {
      S.uses.refer++;
      if (bad) { S.law = false; add(S, 'J', 1); add(S, 'L', -1); S.sc.J += 2; S.sc.L -= 1; note(`헌법재판관 ${b.v}명이 위헌이라고 보아 법률이 효력을 잃었어요.`); }
      else { S.sc.J += b.v >= 4 ? 0 : -1; note(`위헌 의견이 ${b.v}명이라 법률은 그대로 유지됐어요.`); }
    } else if (id === 'void') {
      S.uses.void++;
      if (wide) { S.enf = 'fixed'; add(S, 'J', 1); add(S, 'E', -1); S.sc.J += 2; S.sc.E -= 2; note('법원이 범위를 넓힌 시행령의 적용을 막았어요.'); }
      else { S.sc.J--; add(S, 'J', 1); add(S, 'E', -1); note('집행은 법의 범위 안에 있었는데 법원이 막아 비판을 받았어요.'); }
    } else if (bad || wide) { S.sc.J -= 2; note('법원이 문제를 찾지 못해 권리 침해가 이어졌어요.'); }
    else { S.sc.J += 1; note('법원이 청구를 받아들이지 않고 이유를 밝혔어요.'); }
    settle(S);
  }
  return S;
}
function settle(S) {
  const b = bill(S), before = { m: S.m, r: S.r }; let dm = -2, dr = 0;
  if (S.law) {
    dm += b.m; dr += b.r; add(S, 'L', 1); S.sc.L += 1;
    if (S.enf === 'law') { add(S, 'E', 1); S.sc.E += 1; }
    if (S.enf === 'fixed') add(S, 'E', 1);
    if (S.enf === 'min') { dm--; dr++; S.sc.E += 1; }
    if (S.enf === 'wide') { dm++; dr--; add(S, 'E', 2); S.sc.E += 3; }
  }
  S.m = clamp(S.m + dm, MAX); S.r = clamp(S.r + dr, MAX);
  S.log.push({ i: S.order[S.n], b: S.bill, law: S.law, enf: S.enf, notes: S.notes, dm: S.m - before.m, dr: S.r - before.r });
  const big = Object.keys(ROLES).find(k => S.pow[k] >= LIMIT);
  S.over = big ? { why: 'power', who: big } : S.r <= 0 ? { why: 'r' } : S.m <= 0 ? { why: 'm' } : S.n + 1 >= ROUNDS ? { why: 'ok' } : null;
  S.ph = 'result';
}
function next(S) { if (S.over) S.ph = 'end'; else Object.assign(S, { n: S.n + 1, ph: 'bill', bill: null, law: false, enf: null, notes: [] }); return S; }
const winners = S => { const hi = Math.max(...Object.values(S.sc)); return Object.keys(S.sc).filter(k => S.sc[k] === hi); };

// 컴퓨터가 맡은 기관의 선택. noise 만큼은 무작위로 고른다.
function ai(S, noise = 0.12, rnd = Math.random) {
  const o = options(S).o.map(x => x.id), b = S.bill === null ? null : bill(S);
  const any = o[Math.floor(rnd() * o.length)];
  if (rnd() < noise) return any;
  if (S.ph === 'bill') {
    const s = issue(S).bills.map((x, i) => [(S.m <= 3 ? 2 : 1) * x.m + (S.r <= 4 ? 1.6 : 0.6) * x.r + (x.seats >= 200 ? 0.7 : 0) + rnd() * 1.8, i]);
    return String(s.sort((x, y) => y[0] - x[0])[0][1]);
  }
  if (S.ph === 'sign') return b.v >= 6 || S.pow.L >= 5 || S.r + b.r <= 0 ? (S.pow.E >= 6 ? 'sign' : 'veto') : 'sign';
  if (S.ph === 'revote') return o.includes('deal') ? 'deal' : o.includes('over') && S.pow.L <= 4 ? 'over' : S.m <= 2 && o.includes('over') ? 'over' : 'drop';
  if (S.ph === 'enforce') return S.r <= 2 && S.m > 3 ? 'min' : S.pow.E <= 4 && S.r >= 4 && rnd() < 0.35 ? 'wide' : S.pow.E >= 5 ? 'min' : 'law';
  if (S.ph === 'audit') return S.enf === 'wide' ? (rnd() < 0.6 ? 'audit' : 'watch') : S.pow.E >= 5 ? 'audit' : 'watch';
  return b.v >= 6 ? 'refer' : S.enf === 'wide' ? 'void' : 'ok';
}
const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
root.BRANCH = { ISSUES, ROLES, ROLE_OF, ROUNDS, LIMIT, MAX, LAWS, start, issue, bill, options, act, next, ai, winners, shuffle };
})(typeof window === 'undefined' ? module.exports : window);
