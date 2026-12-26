(() => {
const { CASES, FALLACY, other, val, oppEvidence, attackTarget, judge } = TRIAL;
// 게임마다 다른 문구. 알렉산드로스 재판은 alexander.js에서 바꾼다.
const M = Object.assign({
  key: 'reversal-trial-v2', code: 'PS-REVERSAL', name: '역전의 명수', judge: '재판장', judgeFace: '🧑‍⚖️',
  h1: '이길 수도, 질 수도 있는 재판', lead: n => `사건을 고르고 한쪽 편을 맡으세요. 조사할 기회는 ${n}번뿐이에요. 어떤 증거를 찾고, 무엇을 검증하고, 어떻게 주장하느냐에 따라 판결이 달라져요.`,
  meta: c => `${c.field} · ${c.kind}재판`, words: s => s, stance: null,
  reflect: '판결을 바꿀 수 있었던 증거 하나를 골라 이유를 써 보세요. 이름이나 학교는 적지 마세요.',
}, TRIAL.MODE);
const AP = 8, KEY = M.key;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const COMPS = [['reasoning', '논리적 추론', '증거와 규칙을 이어 결론을 낼 때'], ['analysis', '자료 분석', '증거의 약점을 찾고 검증할 때'], ['negotiate', '협상과 설득', '재판부를 설득할 말을 고를 때'], ['strategy', '전략 수립', '조사할 순서를 정할 때'], ['inquiry', '사회 문제 탐구', '사건이 왜 생겼는지 생각할 때'], ['record', '기록과 근거 제시', '판단한 이유를 글로 쓸 때']];
let S = null;
try {
  const o = JSON.parse(localStorage.getItem(KEY));
  if (o && CASES[o.c] && ['side', 'invest', 'rebut', 'argue', 'attack', 'result', 'end'].includes(o.ph)) S = o;
} catch (e) { /* 저장된 기록이 없으면 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장이 막혀도 진행 */ } };
const C = () => CASES[S.c];
const me = () => C()[S.side], opp = () => C()[other(S.side)];
const ART = TRIAL.ART, ALEX = !!M.stance, BG = { A: '#cfe0ee', B: '#f1dcd2' };
// 법정 그림: 지금 말하는 쪽을 비추고, 앞선 쟁점의 결과를 표정에 담는다.
const courtNow = () => { const h = S.ph === 'result' ? S.hist[S.k] : S.k ? S.hist[S.k - 1] : null, on = S.ph === 'result' ? 'J' : S.ph === 'argue' ? S.side : other(S.side); return ART.court(C().id, ALEX, { on, a: h ? (h.aWins ? 1 : -1) : 0, b: h ? (h.aWins ? -1 : 1) : 0 }); };
let first = true;
function go(ph) { S.ph = ph; render(true); }

function setupIssue() {
  const c = C(), k = S.k, o = oppEvidence(c, k, S.side)[0], is = c.issues[k];
  S.t = { picks: [], ver: S.ver, reason: null, rebutIdx: o, rebutOk: null, attacked: null, response: null, note: '' };
  S.flaws = shuffle([o, ...shuffle(c.ev.map((_, i) => i).filter(i => i !== o)).slice(0, 2)]);
  const g = S.side === 'A' ? is.ga : is.gb, b = (S.side === 'A' ? is.ba : is.bb)[0];
  S.reasons = shuffle([[g, '', 1], [b[0], b[1], 0], [...FALLACY[(S.c + k) % 3], 0]]);
}
function scale(a) {
  const r = Math.max(-14, Math.min(14, -a * 4));
  return `<svg class="scale" style="--r:0deg" data-r="${r}" viewBox="0 0 400 190" role="img" aria-label="${a > 0 ? C().A : a < 0 ? C().B : '양쪽이 비슷'}${a ? ' 쪽으로 기운 저울' : '한 저울'}">
  <path d="M200 40V168M150 172h100" stroke="#1b2a38" stroke-width="8" stroke-linecap="round"/>
  <g class="beam"><path d="M70 48H330" stroke="#1b2a38" stroke-width="7" stroke-linecap="round"/><circle cx="200" cy="48" r="10" fill="#a8281f"/>
  ${[[70, C().A], [330, C().B]].map(([x, n]) => `<g class="pan" style="transform-origin:${x}px 48px"><path d="M${x} 48L${x - 34} 108M${x} 48L${x + 34} 108" stroke="#51616f" stroke-width="2.5"/><path d="M${x - 42} 108h84q-6 26-42 26t-42-26z" fill="#c9a95c"/><text x="${x}" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#1b2a38">${n}</text></g>`).join('')}</g></svg>`;
}
const strength = v => v >= 3 ? '강하게 뒷받침' : v === 2 ? '어느 정도 뒷받침' : v === 1 ? '조금 뒷받침' : v === 0 ? '이 쟁점과 관련 없음' : '상대에게 유리';
const say = (who, text, mine) => `<div class="say ${mine ? 'me' : ''}"><div class="face" aria-hidden="true">${who === M.judge ? ART.judge(ALEX, true) : ART.portrait(C().id, mine ? S.side : other(S.side), 0, true, BG[mine ? S.side : other(S.side)])}</div><div class="bub"><small>${who}</small>${text}</div></div>`;
const burdenOf = (c, s) => { const n = c.issues.filter(i => i.burden === s).length; return n > 1 ? '증명할 책임이 많아 더 어려워요.' : '상대의 증명에 빈틈이 있는지 살펴요.'; };
const src = e => e.src ? `<p class="src">${e.src}</p>` : '';
const stance = (k, label) => `<div class="stack"><h3>${label}</h3><div class="stance">${M.stance.map((x, i) => `<button class="opt" data-${k}="${i}" aria-pressed="${S[k] === i}">${x}</button>`).join('')}</div></div>`;
const steps = () => `<ol class="steps">${['상대 증거 반박', '내 주장', '상대의 공격', '쟁점 판단'].map((n, i) => `<li ${['rebut', 'argue', 'attack', 'result'][i] === S.ph ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>`;
const issueHead = () => { const is = C().issues[S.k]; return `${courtNow()}<div class="stack">${steps()}<h2>쟁점 ${S.k + 1}. ${is.t}?</h2></div><div class="paper stack"><p>${is.rule}</p><p class="law">${is.law}<br>증명해야 하는 쪽: <b>${C()[is.burden]}</b>${C().kind === '형사' ? ' · 형사재판이라 더 확실하게 증명해야 해요.' : ''}</p></div>`; };

const VIEWS = {
  home() {
    return `<div class="hero">${ART.court(CASES[0].id, ALEX, { a: 1, b: 1 })}</div><div class="stack"><h1>${M.h1}</h1><p class="lead">${M.lead(AP)}</p></div>
    <div class="cases">${CASES.map((c, i) => `<button class="case" data-c="${i}">${ART.scene(c.id)}<h3>${c.title}</h3><span>${c.ask}</span><span class="meta">${M.meta(c)}</span></button>`).join('')}</div>`;
  },
  side() {
    const c = C();
    return `<div class="intro">${ART.scene(c.id, `${c.title} 장면 그림`)}<div class="stack"><h1>${c.title}</h1><p class="lead">${c.story}</p></div></div>
    ${M.stance ? stance('pre', '시작하기 전, 알렉산드로스는 어떤 사람에 가깝다고 생각하나요?') : ''}
    <div class="stack"><h2>누구를 맡을까요?</h2><div class="sides">${['A', 'B'].map(s => `<button class="opt pickside" data-s="${s}">${ART.portrait(c.id, s, 1, false, BG[s])}<h3>${c[s]}</h3><span>${c.issues[0][s === 'A' ? 'a' : 'b']}</span><span class="law">${burdenOf(c, s)}</span></button>`).join('')}</div></div>
    <div class="paper stack"><h3>이 재판에서 따질 것</h3><ul>${c.issues.map(i => `<li>${i.t}</li>`).join('')}</ul></div>`;
  },
  invest() {
    const c = C();
    return `<div class="stack"><h1>증거 조사</h1><p class="lead">단서를 조사하거나 이미 찾은 증거의 약점을 검증하세요. 둘 다 한 번씩 써요. 내게 불리한 증거가 나올 수도 있어요. 검증한 증거는 법정에서 공격받아도 흔들리지 않아요.</p></div>
    <div class="ap" role="status"><span>남은 조사 <b>${S.ap}번</b></span><span class="pips" aria-hidden="true">${'●'.repeat(S.ap)}${'○'.repeat(AP - S.ap)}</span></div>
    <div class="leads">${c.ev.map((e, i) => {
      const f = S.found.includes(i), v = S.ver.includes(i);
      return f ? `<div class="ev${v ? ' checked' : ''}"><div class="evh">${ART.icon(e.n)}<h3>${e.n}</h3></div>${src(e)}<p>${e.d}</p><p class="${v ? 'fix' : 'flaw'}">${v ? '검증함: ' + e.fix : '약점: ' + e.flaw}</p>${v ? '' : `<button class="btn sub sm" data-v="${i}" ${S.ap ? '' : 'disabled'} aria-label="${e.n} 검증하기">검증하기</button>`}</div>`
        : `<div class="ev closed"><div class="evh">${ART.icon(e.n)}<h3>${e.n}</h3></div>${src(e)}<p>${e.tease}</p><button class="btn sm" data-f="${i}" ${S.ap ? '' : 'disabled'} aria-label="${e.n} 조사하기">조사하기</button></div>`;
    }).join('')}</div>
    <div class="paper stack"><h3>따질 쟁점</h3><ul>${c.issues.map(i => `<li>${i.t}</li>`).join('')}</ul></div>
    <button class="btn" id="court" ${S.found.length ? '' : 'disabled'}>${S.ap ? `조사 ${S.ap}번을 남기고 법정으로` : '법정으로'}</button>`;
  },
  rebut() {
    const c = C(), is = c.issues[S.k], e = c.ev[S.t.rebutIdx], done = S.t.rebutOk !== null;
    return `${issueHead()}${say(opp(), `<p>${is[other(S.side) === 'A' ? 'a' : 'b']}</p><p>증거로 <b>${e.n}</b> 자료를 제출합니다. ${e.d}</p>${src(e)}`)}
    <div class="stack"><h3>이 증거의 약점은 무엇일까요?</h3>${S.flaws.map(i => `<button class="opt" data-w="${i}" aria-pressed="${S.t.rebutPick === i}" ${done ? 'disabled' : ''}>${c.ev[i].flaw}</button>`).join('')}</div>
    ${done ? `<p class="fb ${S.t.rebutOk ? 'ok' : ''}" role="status">${S.t.rebutOk ? '반박이 통했어요. 이 증거의 힘이 절반으로 줄었어요.' : `이 증거와 맞지 않는 반박이에요. 실제 약점은 "${e.flaw}"였어요.`}</p><button class="btn" id="next">내 주장 펼치기</button>` : ''}`;
  },
  argue() {
    const c = C(), is = c.issues[S.k], t = S.t;
    return `${issueHead()}${say(me(), is[S.side === 'A' ? 'a' : 'b'], true)}
    <div class="stack"><h3>증거를 2개까지 고르세요</h3><p class="lead">관련 없는 증거는 도움이 안 되고, 상대에게 유리한 증거를 내면 오히려 불리해져요. 낼 만한 증거가 없으면 비워 둬도 돼요.</p><div class="leads">${S.found.map(i => `<button class="opt" data-p="${i}" aria-pressed="${t.picks.includes(i)}"><span class="evh">${ART.icon(c.ev[i].n)}<h3>${c.ev[i].n}${S.ver.includes(i) ? ' ✓ 검증함' : ''}</h3></span>${c.ev[i].src ? `<span class="src">${c.ev[i].src}</span>` : ''}<span>${c.ev[i].d}</span></button>`).join('')}</div></div>
    <div class="stack"><h3>주장을 뒷받침할 논리를 고르세요</h3>${S.reasons.map((r, i) => `<button class="opt" data-r="${i}" aria-pressed="${t.rPick === i}">${r[0]}</button>`).join('')}</div>
    <div class="stack"><label for="note"><b>왜 이 증거를 골랐나요?</b> 한 줄로 적어 두면 마지막 기록에 남아요. (선택)</label><textarea id="note" maxlength="300"></textarea></div>
    <button class="btn" id="submit" ${t.rPick == null ? 'disabled' : ''}>${t.picks.length ? '주장하기' : '증거 없이 주장하기'}</button>`;
  },
  attack() {
    const e = C().ev[S.t.attacked];
    return `${issueHead()}${say(opp(), `<p><b>${e.n}</b>, 이 증거를 그대로 믿을 수 있을까요? ${e.flaw}</p>`)}
    <div class="stack"><h3>어떻게 답할까요?</h3>
    <button class="opt" data-a="narrow"><b>한계를 인정한다</b><span>확실히 말할 수 있는 만큼만 주장해요. 증거의 힘은 절반이 남아요.</span></button>
    <button class="opt" data-a="hold"><b>그대로 믿을 수 있다고 버틴다</b><span>같은 쟁점을 뒷받침하는 다른 증거도 냈다면 힘을 모두 지켜요. 없다면 이 증거는 힘을 잃어요.</span></button></div>`;
  },
  result() {
    const c = C(), is = c.issues[S.k], h = S.hist[S.k], win = h.aWins === (S.side === 'A'), r = S.reasons[S.t.rPick];
    return `${issueHead()}${scale(h.a)}
    ${say(M.judge, `<p><b>${h.aWins ? c.A : c.B}의 주장을 받아들입니다.</b></p><p>${!h.aWins && is.burden === 'A' ? `${c.A}이 충분히 증명하지 못했습니다.` : h.aWins && is.burden === 'B' ? `${c.B}이 충분히 증명하지 못했습니다.` : '제출된 증거가 주장을 뒷받침합니다.'}</p>`)}
    <div class="paper stack"><h3>${win ? '이 쟁점에서 이겼어요' : '이 쟁점에서 졌어요'}</h3><ul>
    ${S.t.picks.map(i => `<li><b>${c.ev[i].n}</b>: ${strength(val(c.ev[i], S.k, S.side))}${i === S.t.attacked ? (S.t.response === 'narrow' ? ' → 한계를 인정해 절반만 반영' : S.t.held ? ' → 다른 증거가 받쳐 줘 모두 반영' : ' → 받쳐 줄 증거가 없어 반영되지 않음') : ''}</li>`).join('') || '<li>증거를 내지 않았어요.</li>'}
    <li><b>논리</b>: ${r[2] ? '쟁점과 증거를 알맞게 연결했어요.' : r[1]}</li>
    <li><b>상대의 ${c.ev[S.t.rebutIdx].n}</b>: ${S.t.rebutOk ? '반박에 성공해 절반만 반영됐어요.' : '반박하지 못해 모두 반영됐어요.'}</li></ul></div>
    <button class="btn" id="next">${S.k < 2 ? '다음 쟁점으로' : '판결 듣기'}</button>`;
  },
  end() {
    const c = C(), v = c.verdict(S.hist.map(h => h.aWins)), mine = v[0] === S.side, missed = c.ev.map((_, i) => i).filter(i => !S.found.includes(i));
    const cnt = f => S.hist.filter(f).length;
    return `${ART.court(c.id, ALEX, { on: 'J', a: v[0] === 'A' ? 1 : v[0] === 'B' ? -1 : 0, b: v[0] === 'B' ? 1 : v[0] === 'A' ? -1 : 0 })}<div class="paper verdict"><div class="stamp">${v[0] === 'part' ? '일부<br>인정' : mine ? '승소' : '패소'}</div><div class="stack"><h1>${v[1]}</h1><p>${v[2]}</p></div></div>
    <div class="stack"><h2>쟁점별 판단</h2><div class="tbl paper"><table><thead><tr><th>쟁점</th><th>재판부 판단</th><th>내가 낸 증거</th></tr></thead><tbody>${c.issues.map((is, k) => `<tr><td>${is.t}</td><td>${S.hist[k].aWins ? c.A : c.B}</td><td>${S.hist[k].picks.map(i => c.ev[i].n).join(', ') || '없음'}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="stack"><h2>나의 변론 돌아보기</h2><p class="lead">판결과 변론의 질은 달라요. 잘 변론해도 증명할 책임 때문에 질 수 있어요.</p><div class="paper"><ul>
      <li>알맞은 논리를 고른 쟁점: 3개 중 ${cnt(h => h.good)}개</li><li>상대 증거의 약점을 찾은 쟁점: 3개 중 ${cnt(h => h.rebutOk)}개</li><li>도움이 되는 증거만 낸 쟁점: 3개 중 ${cnt(h => h.clean)}개</li><li>조사한 증거 ${S.found.length}개, 그중 검증한 증거 ${S.ver.length}개</li></ul></div></div>
    ${missed.length ? `<div class="stack"><h2>찾지 못한 증거</h2><div class="paper"><ul>${missed.map(i => `<li><b>${c.ev[i].n}</b>: ${c.ev[i].d}</li>`).join('')}</ul></div></div>` : ''}
    ${M.stance ? stance('post', '재판을 마친 지금은 어떻게 생각하나요?') : ''}
    <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 맡은 역할로 직업을 추천하지는 않아요.</p><div class="sides">${COMPS.map(([id, n, d]) => `<button class="opt" data-k="${id}" aria-pressed="${S.comp.includes(id)}"><b>${d}</b><span>${n}</span></button>`).join('')}</div></div>
    <div class="stack"><h2>탐구 기록</h2><p class="lead">${M.reflect}</p><textarea id="reflect" maxlength="600" aria-label="탐구 기록"></textarea><div class="paper"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div>
    <div class="row"><button class="btn" id="swap">${opp()}으로 다시 하기</button><button class="btn sub" id="home">다른 사건 고르기</button></div>`;
  },
};
function record() {
  const c = C(), v = c.verdict(S.hist.map(h => h.aWins));
  return [`[${M.name}] ${c.title} · ${me()}`, `판결: ${v[1]}`, ...c.issues.map((is, k) => `쟁점 ${k + 1}. ${is.t}\n  받아들인 주장: ${S.hist[k].aWins ? c.A : c.B}\n  낸 증거: ${S.hist[k].picks.map(i => c.ev[i].n).join(', ') || '없음'}${S.hist[k].note ? `\n  고른 이유: \u0001${k}\u0001` : ''}`), M.stance ? `생각의 변화: ${M.stance[S.pre] || '고르지 않음'} → ${M.stance[S.post] || '고르지 않음'}` : '', S.reflect ? '돌아보기: \u0001r\u0001' : '', `${M.code}|C:${S.comp.join(',') || '-'}|O:-`].filter(Boolean).map(M.words).join('\n').replace(/\u0001(\w)\u0001/g, (m, x) => x === 'r' ? S.reflect : S.hist[x].note);
}
function finishIssue() {
  const c = C(), t = S.t, sup = t.picks.filter(i => val(c.ev[i], S.k, S.side) > 0);
  t.held = sup.length > 1;
  const j = judge(c, S.k, S.side, t);
  S.hist[S.k] = { a: j.a, aWins: j.aWins, picks: t.picks, note: t.note, good: t.reason, rebutOk: t.rebutOk, clean: t.picks.length > 0 && sup.length === t.picks.length };
  go('result');
}
function start(c, side) { S = { c, side, pre: S.pre, ap: AP, found: [], ver: [], k: 0, hist: [], comp: [], reflect: '' }; go('invest'); }
const click = (sel, f) => $$(sel).forEach(b => { b.onclick = () => f(b); });
// 같은 화면을 다시 그릴 때 키보드 위치를 지킨다.
function redraw(sel) { render(false); const el = $(sel); if (el && !el.disabled) el.focus({ preventScroll: true }); }
function render(top) {
  const ph = S ? S.ph : 'home';
  $('#app').innerHTML = M.words(VIEWS[ph]());
  $('#restart').hidden = !S;
  save();
  click('[data-c]', b => { S = { c: +b.dataset.c }; go('side'); });
  click('[data-s]', b => start(S.c, b.dataset.s));
  ['pre', 'post'].forEach(k => click(`[data-${k}]`, b => { S[k] = +b.dataset[k]; redraw(`[data-${k}="${S[k]}"]`); }));
  click('[data-f]', b => { const i = +b.dataset.f; S.ap--; S.found.push(i); redraw(`[data-v="${i}"]`); });
  click('[data-v]', b => { S.ap--; S.ver.push(+b.dataset.v); redraw('#court'); });
  click('#court', () => { S.k = 0; setupIssue(); go('rebut'); });
  click('[data-w]', b => { S.t.rebutPick = +b.dataset.w; S.t.rebutOk = S.t.rebutPick === S.t.rebutIdx; redraw('#next'); });
  click('[data-p]', b => { const i = +b.dataset.p, p = S.t.picks, x = p.indexOf(i); if (x >= 0) p.splice(x, 1); else { if (p.length > 1) p.shift(); p.push(i); } redraw(`[data-p="${i}"]`); });
  click('[data-r]', b => { S.t.rPick = +b.dataset.r; S.t.reason = !!S.reasons[S.t.rPick][2]; redraw(`[data-r="${b.dataset.r}"]`); });
  click('#submit', () => { const a = attackTarget(C(), S.k, S.side, S.t.picks, S.ver); if (a === undefined) finishIssue(); else { S.t.attacked = a; go('attack'); } });
  click('[data-a]', b => { S.t.response = b.dataset.a; finishIssue(); });
  click('#next', () => { if (ph === 'rebut') go('argue'); else if (S.k < 2) { S.k++; setupIssue(); go('rebut'); } else go('end'); });
  click('[data-k]', b => { const i = S.comp.indexOf(b.dataset.k); if (i >= 0) S.comp.splice(i, 1); else if (S.comp.length < 3) S.comp.push(b.dataset.k); redraw(`[data-k="${b.dataset.k}"]`); });
  click('#swap', () => start(S.c, other(S.side)));
  click('#home', () => { S = null; render(true); });
  if ($('#note')) $('#note').value = S.t.note;
  if ($('#reflect')) $('#reflect').value = S.reflect;
  if ($('#note')) $('#note').oninput = e => { S.t.note = e.target.value; save(); };
  if ($('#reflect')) {
    const up = () => { $('#rec').textContent = record(); };
    up(); $('#reflect').oninput = e => { S.reflect = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
  }
  const sc = $('.scale'); if (sc) setTimeout(() => sc.style.setProperty('--r', sc.dataset.r + 'deg'), 60);
  if (top && !first) { window.scrollTo(0, 0); $('#app').focus({ preventScroll: true }); }
  first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || S.ph === 'side' || confirm('지금 재판을 그만두고 사건을 다시 고를까요?')) { S = null; render(true); } };
render(true);
})();
