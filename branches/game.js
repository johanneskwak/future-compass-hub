(() => {
const { ISSUES, ROLES, ROLE_OF, ROUNDS, LIMIT, MAX, LAWS, start, issue, bill, options, act, next, ai, winners, shuffle, ART } = BRANCH;
const KEY = 'separation-v2', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const sgn = x => (x > 0 ? '+' : '') + x;
const JOB = { L: '법률을 만들고 정부의 집행을 살펴요.', E: '법률을 시행하고, 법률안을 돌려보낼 수 있어요.', J: '소송이 들어오면 법률과 집행에 문제가 없는지 판단해요.' };
const GOAL = { L: '시행된 법률과 찾아낸 잘못으로 신임을 얻어요.', E: '알맞은 집행과 위헌 법률안 거부로 신임을 얻어요.', J: '정확한 판단으로 신임을 얻고, 놓치면 잃어요.' };
const COMPS = [['analysis', '법률안의 내용을 비교할 때', '자료 분석'], ['reasoning', '헌법에 맞는지 따질 때', '논리적 추론'], ['negotiate', '다른 기관과 협의할 때', '협상과 설득'], ['strategy', '언제 견제할지 정할 때', '전략 수립'], ['risk', '힘이 쏠릴 위험을 살필 때', '위험 판단'], ['inquiry', '사회 문제의 해결책을 찾을 때', '사회 문제 탐구']];
let S = null, setup = { L: true, E: false, J: false }, first = true;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && Array.isArray(o.order) && o.order.every(i => ISSUES[i])) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };

// 세 기관의 힘과 이번 판에서 쓴 견제를 보여 주는 그림
function board() {
  const P = { L: [200, 62], E: [70, 262], J: [330, 262] };
  const u = S.uses, arrows = [['L', 'E', u.over + u.audit, -9], ['E', 'L', u.veto, -9], ['J', 'E', u.void, 0], ['J', 'L', u.refer, 0]];
  const line = ([a, b, n, off]) => {
    const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, px = -uy * off, py = ux * off;
    const s = [x1 + ux * 56 + px, y1 + uy * 56 + py], e = [x2 - ux * 62 + px, y2 - uy * 62 + py], mx = (s[0] + e[0]) / 2 + (off ? px * 1.9 : 0), my = (s[1] + e[1]) / 2 + (off ? py * 1.9 : 0);
    return `<g opacity="${n ? 1 : .35}"><path d="M${s}L${e}" stroke="var(--${a})" stroke-width="${n ? 4 : 2}" marker-end="url(#m${a})"/>${n ? `<circle cx="${mx}" cy="${my}" r="13" fill="var(--${a})"/><text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${n}</text>` : ''}</g>`;
  };
  const node = k => {
    const [x, y] = P[k]; let dots = '';
    for (let i = 0; i < LIMIT; i++) { const t = Math.PI * (0.75 + 1.5 * i / (LIMIT - 1)); dots += `<circle cx="${x + 46 * Math.cos(t)}" cy="${y + 46 * Math.sin(t)}" r="6.5" fill="${i < S.pow[k] ? `var(--${k})` : '#fff'}" stroke="${i === LIMIT - 1 ? 'var(--warn)' : `var(--${k})`}" stroke-width="2"/>`; }
    return `<circle cx="${x}" cy="${y}" r="37" fill="var(--${k}b)"/>${ART.tag(k, x, y + 6, .3)}<text x="${x}" y="${y + 24}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--${k})">${ROLES[k]} ${S.pow[k]}</text>${dots}`;
  };
  const hot = Object.keys(ROLES).filter(k => S.pow[k] >= LIMIT - 1);
  const meter = (n, v) => `<div class="meter ${v <= 3 ? 'low' : ''}"><b>${n}</b><span class="cells" aria-hidden="true">${Array.from({ length: MAX }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span><b>${v}</b></div>`;
  return `<section class="card stack" aria-label="나라 상황"><svg class="tri" viewBox="0 0 400 324" role="img" aria-label="힘: 국회 ${S.pow.L}, 정부 ${S.pow.E}, 법원 ${S.pow.J}. ${LIMIT}이 되면 권력 집중"><defs>${['L', 'E', 'J'].map(k => `<marker id="m${k}" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--${k})"/></marker>`).join('')}</defs>${arrows.map(line).join('')}${['L', 'E', 'J'].map(node).join('')}</svg>
  ${hot.length ? `<p class="warn">${hot.map(k => ROLES[k]).join(', ')}의 힘이 위험해요. ${LIMIT}이 되면 모두 져요.</p>` : ''}
  ${meter('민생', S.m)}${meter('권리', S.r)}
  <p>신임: ${Object.keys(ROLES).map(k => `${ROLES[k]} <b>${S.sc[k]}</b>`).join(' · ')}</p></section>`;
}
const head = () => `<div class="agenda">${ART.scene(ISSUES.indexOf(issue(S)))}<div class="stack"><p class="lead">${ROUNDS}번 중 ${S.n + 1}번째 안건</p><h1>${issue(S).t}</h1><p>${issue(S).d}</p></div></div>`;
const news = a => a.length ? `<ul class="news">${a.map(x => `<li>${x}</li>`).join('')}</ul>` : '';

const VIEWS = {
  setup() {
    return `${ART.city()}<div class="stack"><h1>힘이 한곳에 쏠리면 모두 져요</h1><p class="lead">국회, 정부, 법원이 되어 안건 ${ROUNDS}개를 풀어요. 나라를 지키면서 신임을 가장 많이 얻은 기관이 이겨요. 하지만 나라가 무너지면 이긴 기관은 없어요.</p></div>
    <div class="stack"><h2>누가 맡을까요?</h2><p class="lead">한 화면을 돌려 가며 해요. 혼자 해도 되고, 모둠별로 한 기관씩 맡아도 돼요.</p><div class="seats">${Object.keys(ROLES).map(k => `<section class="seat ${k}">${ART.house(k)}<h3>${ROLES[k]}</h3><p>${JOB[k]} ${GOAL[k]}</p><div class="seg" role="group" aria-label="${ROLES[k]} 맡을 사람"><button data-h="${k}" aria-pressed="${setup[k]}">사람</button><button data-c="${k}" aria-pressed="${!setup[k]}">컴퓨터</button></div></section>`).join('')}</div></div>
    <button class="btn" id="go" ${Object.values(setup).some(Boolean) ? '' : 'disabled'}>시작하기</button>
    <div class="card stack"><h3>나라가 무너지는 경우</h3><ul><li>한 기관의 힘이 ${LIMIT}이 되면 권력이 집중돼요. 법률을 시행하면 국회와 정부의 힘이 커지고, 견제하면 줄어요.</li><li>민생이 0이 되면 시민의 생활이 무너져요. 안건마다 2씩 나빠지니 법률로 풀어야 해요.</li><li>권리가 0이 되면 시민의 자유가 사라져요.</li></ul></div>`;
  },
  play() {
    const k = ROLE_OF[S.ph], o = options(S), b = S.bill === null ? null : bill(S);
    return `${head()}<div class="table">${board()}<section class="play stack ${k}"><div class="turn"><div class="who">${ART.house(k)}<div><span>${ROLES[k]} 차례</span><h2>${o.q}</h2></div></div><span class="now">민생 ${S.m} · 권리 ${S.r} · 힘 국회 ${S.pow.L}, 정부 ${S.pow.E}, 법원 ${S.pow.J}</span></div>
    ${b ? `<div class="card stack"><h3>${b.n}</h3><p>${b.d}</p><p class="lead">민생 ${sgn(b.m)} · 권리 ${sgn(b.r)} · 찬성 ${b.seats}석</p>${S.enf === 'wide' ? `<p><b>정부의 시행:</b> ${issue(S).ex}</p>` : S.enf ? `<p><b>정부의 시행:</b> ${{ law: '법이 정한 대로 시행했다.', min: '꼭 필요한 곳에만 시행했다.', fixed: '범위를 넓혔다가 국정조사 뒤 바로잡았다.' }[S.enf]}</p>` : ''}</div>` : ''}
    ${o.o.map(x => `<button class="opt" data-o="${x.id}"><b>${x.t}</b><span>${x.d}</span><i>${x.e}</i></button>`).join('')}
    ${S.notes.length ? `<div class="card stack"><h3>지금까지</h3>${news(S.notes)}</div>` : ''}</section></div>`;
  },
  result() {
    const b = bill(S), l = S.log[S.log.length - 1];
    return `${head()}<div class="table">${board()}<section class="play stack"><h2>${S.law ? `${b.n}이 시행됐어요` : '이번에는 시행된 법률이 없어요'}</h2>
    <div class="chg"><span>민생 ${sgn(l.dm)}</span><span>권리 ${sgn(l.dr)}</span></div><p class="lead">민생에는 문제 때문에 줄어든 2가 포함돼 있어요.</p>
    <div class="card">${news(S.notes)}</div>
    <div class="card stack"><h3>${b.n}은 헌법에 맞았을까요?</h3><p>${b.why}</p><p class="lead">게임 속 헌법재판관 9명 중 ${b.v}명이 위헌이라고 봐요. ${b.v >= 6 ? '6명 이상이라 심판을 받으면 위헌으로 결정돼요.' : '6명이 되지 않아 위헌으로 결정되지 않아요.'}</p></div>
    <button class="btn" id="next">${S.over ? '결과 보기' : '다음 안건으로'}</button></section></div>`;
  },
  end() {
    const o = S.over, w = winners(S), u = S.uses, used = Object.keys(LAWS).filter(k => u[k]);
    const T = { power: [`${ROLES[o.who]}에 권력이 집중됐어요`, `${ROLES[o.who]}의 힘이 ${LIMIT}이 될 때까지 다른 기관이 충분히 견제하지 못했어요. 신임 점수와 관계없이 모두 졌어요.`], r: ['시민의 권리가 사라졌어요', '문제를 푸는 동안 자유를 너무 많이 제한했어요. 모두 졌어요.'], m: ['시민의 생활이 무너졌어요', '문제를 제때 풀지 못했어요. 견제만 하고 합의하지 못하면 나라도 움직이지 않아요. 모두 졌어요.'], ok: ['나라를 지켰어요', `신임을 가장 많이 얻은 기관은 ${w.map(k => ROLES[k]).join(', ')}${w.length > 1 ? '이에요. 공동 승리예요' : '이에요'}.`] }[o.why];
    return `${ART.city(o.why, o.who)}<div class="stack"><h1>${T[0]}</h1><p class="lead">${T[1]}</p></div><div class="table">${board()}<section class="play stack"><h2>이번 판에서 쓴 견제</h2>
    ${used.length ? used.map(k => `<div class="card stack"><h3>${LAWS[k][1]} ${u[k]}번 <span class="lead">${LAWS[k][0]}</span></h3><p>${LAWS[k][3]}</p><p class="lead">${LAWS[k][2]}</p></div>`).join('') : '<p>한 번도 견제하지 않았어요.</p>'}
    ${used.length < 5 ? `<p class="lead">쓰지 않은 견제: ${Object.keys(LAWS).filter(k => !u[k]).map(k => LAWS[k][1]).join(', ')}</p>` : ''}</section></div>
    <div class="stack"><h2>안건별 기록</h2><div class="card scroll"><table><thead><tr><th>안건</th><th>법률안</th><th>결과</th><th>민생</th><th>권리</th></tr></thead><tbody>${S.log.map(l => `<tr><td>${ISSUES[l.i].t}</td><td>${ISSUES[l.i].bills[l.b].n}</td><td>${l.law ? '시행' : '시행되지 않음'}</td><td>${sgn(l.dm)}</td><td>${sgn(l.dr)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 맡은 기관으로 직업을 추천하지는 않아요.</p><div class="seats">${COMPS.map(([id, d, n]) => `<button class="opt" data-k="${id}" aria-pressed="${(S.comp || []).includes(id)}"><b>${d}</b><span>${n}</span></button>`).join('')}</div></div>
    <div class="stack"><h2>탐구 기록</h2><p class="lead">견제 하나가 없었다면 결과가 어떻게 달라졌을까요? 이름이나 학교는 적지 마세요.</p><textarea id="ref" maxlength="600" aria-label="탐구 기록">${esc(S.ref || '')}</textarea><div class="card"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div>
    <div class="row"><button class="btn" id="again">같은 기관으로 다시 하기</button><button class="btn sub" id="home">기관 다시 정하기</button></div>`;
  },
};
function record() {
  const o = S.over, u = S.uses;
  return [`[삼권분립 마블] 맡은 기관: ${S.humans.map(k => ROLES[k]).join(', ')}`,
    `결과: ${o.why === 'ok' ? `나라를 지킴, ${winners(S).map(k => ROLES[k]).join(', ')} 승리` : o.why === 'power' ? `${ROLES[o.who]}에 권력 집중` : o.why === 'r' ? '권리 상실' : '민생 붕괴'}`,
    `민생 ${S.m}, 권리 ${S.r}, 힘 국회 ${S.pow.L}·정부 ${S.pow.E}·법원 ${S.pow.J}`,
    `쓴 견제: ${Object.keys(LAWS).filter(k => u[k]).map(k => `${LAWS[k][1]} ${u[k]}번`).join(', ') || '없음'}`,
    ...S.log.map((l, i) => `${i + 1}. ${ISSUES[l.i].t}: ${ISSUES[l.i].bills[l.b].n} (${l.law ? '시행' : '시행되지 않음'})`),
    S.ref ? `돌아보기: ${S.ref}` : '', `PS-SEPARATION|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
}
// 컴퓨터가 맡은 기관은 사람 차례나 안건 결과가 나올 때까지 이어서 진행한다.
function auto() { while (S && ROLE_OF[S.ph] && !S.humans.includes(ROLE_OF[S.ph])) act(S, ai(S)); }
function begin(h) { S = start(h, shuffle(ISSUES.map((_, i) => i)).slice(0, ROUNDS)); auto(); render(true); }
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); });
function render(top) {
  const v = !S ? 'setup' : ROLE_OF[S.ph] ? 'play' : S.ph;
  $('#app').innerHTML = VIEWS[v](); $('#restart').hidden = !S; save();
  const flip = (k, on) => { setup[k] = on; render(false); $(`[data-${on ? 'h' : 'c'}="${k}"]`).focus({ preventScroll: true }); };
  click('[data-h]', b => flip(b.dataset.h, true)); click('[data-c]', b => flip(b.dataset.c, false));
  click('#go', () => begin(Object.keys(setup).filter(k => setup[k])));
  click('[data-o]', b => { act(S, b.dataset.o); auto(); render(true); });
  click('#next', () => { next(S); auto(); render(true); });
  click('#again', () => begin(S.humans)); click('#home', () => { S = null; render(true); });
  click('[data-k]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.k); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.k); render(false); $(`[data-k="${b.dataset.k}"]`).focus({ preventScroll: true }); });
  if ($('#ref')) {
    const up = () => { $('#rec').textContent = record(); }; up();
    $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); }
  first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || confirm('지금 판을 그만두고 처음부터 할까요?')) { S = null; render(true); } };
render(true);
})();
