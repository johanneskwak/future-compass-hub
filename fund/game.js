(() => {
const { ASSETS, NEWS, SOURCES, CLIENTS, REASONS, QUARTERS, CAP, FEE, START, market, start, run, next, total } = FUND;
const KEY = 'fund-manager-v2', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pct = (x, d = 1) => `${x >= 0 ? '+' : '-'}${Math.abs(x).toFixed(d)}%`, cls = x => (x >= 0 ? 'up' : 'down'), src = id => SOURCES.find(s => s.id === id), qn = i => `${Math.floor(i / 4) + 1}년 차 ${i % 4 + 1}분기`;
const gain = () => (S.val / START - 1) * 100;
const COMPS = [['analysis', '뉴스와 숫자를 살필 때', '자료 분석'], ['risk', '손실 한도를 지킬 때', '위험 판단'], ['strategy', '돈을 나눌 때', '전략 수립'], ['care', '고객의 사정을 생각할 때', '배려와 돌봄'], ['reasoning', '뉴스의 영향을 따질 때', '논리적 추론'], ['record', '투자 이유를 적을 때', '기록과 근거 제시']];
let S = null, code = 1000 + Math.floor(Math.random() * 9000), city = false, pick = null, first = true;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && CLIENTS[o.client] && ['invest', 'result', 'end'].includes(o.ph)) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };

// 고객 그림
const person = (x, y, s, skin, hair, top, style) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 92Q-44 34 0 32Q44 34 46 92Z" fill="${top}"/><path d="M-11 18h22v20q-11 9-22 0z" fill="${skin}"/><path d="M-11 27q11 8 22 0v5q-11 9-22 0z" opacity=".18"/><ellipse cy="-2" rx="25" ry="28" fill="${skin}"/>${{ bun: `<circle cy="-39" r="12" fill="${hair}"/><path d="M-27 0Q-30-34 0-34Q30-34 27 0Q18-17 0-18Q-18-17-27 0Z" fill="${hair}"/>`, short: `<path d="M-27-3Q-31-36 2-35Q31-34 27-3Q22-15 14-20Q-4-12-22-17Z" fill="${hair}"/>`, bob: `<path d="M-30 18Q-38-37 0-37Q38-37 30 18Q24 21 21 14Q25-8 12-18Q-6-8-21-9Q-24 6-21 14Q-24 21-30 18Z" fill="${hair}"/>`, curl: `<g fill="${hair}"><circle cx="-20" cy="-20" r="13"/><circle cx="-6" cy="-32" r="14"/><circle cx="11" cy="-31" r="14"/><circle cx="22" cy="-18" r="12"/></g>` }[style]}<circle cx="-9" cy="0" r="2.6" fill="#23303a"/><circle cx="9" cy="0" r="2.6" fill="#23303a"/><path d="M-7 12q7 6 14 0" fill="none" stroke="#23303a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-15" cy="8" r="4" fill="#e2643f" opacity=".28"/><circle cx="15" cy="8" r="4" fill="#e2643f" opacity=".28"/></g>`;
const PIC = {
  couple: `<svg viewBox="0 0 320 170" aria-hidden="true"><path fill="#f7c78f" d="M0 0h320v170H0z"/><circle cx="238" cy="58" r="34" fill="#fff0c9"/><path d="M0 118Q80 78 160 112T320 98V170H0Z" fill="#7fae7a"/><path d="M0 138Q90 112 190 136T320 126V170H0Z" fill="#4d8a66"/><path d="M34 128V74h50v54z" fill="#fff6e3"/><path d="M26 78 59 48l33 30z" fill="#c4452a"/><path d="M51 128v-24h16v24z" fill="#176672"/>${person(138, 84, .95, '#f1c9a5', '#b9bcc0', '#176672', 'short')}${person(208, 88, .9, '#f3cfb0', '#d9d9d6', '#c4452a', 'bun')}</svg>`,
  school: `<svg viewBox="0 0 320 170" aria-hidden="true"><path fill="#9fd4dd" d="M0 0h320v170H0z"/><path d="M52 150V72h216v78z" fill="#f3e2c2"/><path d="M128 74 160 34l32 40z" fill="#c4452a"/><circle cx="160" cy="62" r="9" fill="#fffaf0"/><path d="M160 57v5h4" stroke="#12323a" stroke-width="2" fill="none"/>${[68, 96, 206, 234].map(x => `<path d="M${x} 88h18v22h-18z" fill="#176672"/>`).join('')}<path d="M0 140h320v30H0z" fill="#6fa86f"/>${person(108, 98, .82, '#e9b98f', '#2b2a33', '#f2bd3a', 'bob')}${person(160, 92, .92, '#f1c9a5', '#4b3327', '#12323a', 'short')}${person(214, 98, .82, '#c98f63', '#241d1c', '#c4452a', 'curl')}</svg>`,
  youth: `<svg viewBox="0 0 320 170" aria-hidden="true"><path fill="#28495c" d="M0 0h320v170H0z"/>${[14, 60, 104, 226, 270].map((x, i) => `<path d="M${x} 170V${52 + i * 9 % 34}h36V170z" fill="#1b3646"/>${[0, 1, 2, 3].map(j => `<path d="M${x + 7} ${72 + j * 20 + i * 4}h7v8h-7zM${x + 21} ${72 + j * 20 + i * 4}h7v8h-7z" fill="${(i + j) % 3 ? '#f2bd3a' : '#3d6072'}"/>`).join('')}`).join('')}<path d="M0 148h320v22H0z" fill="#e2643f"/>${person(118, 88, .94, '#f1c9a5', '#8a4f3a', '#2f8fa0', 'bob')}${person(200, 88, .94, '#d9a277', '#1d1b22', '#f2bd3a', 'curl')}<path d="M138 130h44l6 22h-56z" fill="#dfe8e8"/></svg>`,
};
// 뉴스 그림: 날씨 색과 상징물
const SKY = { clear: ['#8fd0e6', '#1b8a9a'], dawn: ['#f7b48f', '#d9704e'], dusk: ['#6b5488', '#f08a63'], night: ['#14234a', '#2c5c86'], fog: ['#c6d0d0', '#83a0a3'], rain: ['#6f8b99', '#3b6472'], storm: ['#35425a', '#1f475a'] };
const ICON = [
  '<path d="M30 118h68M36 112V74h56v38M30 72l34-24 34 24z" fill="#fffaf0" stroke="#12323a" stroke-width="4" stroke-linejoin="round"/><path d="M52 112V80M64 112V80M76 112V80" stroke="#12323a" stroke-width="5"/><path d="M64 38V12m-11 11 11-12 11 12" stroke="#f2bd3a" stroke-width="7" fill="none"/>',
  '<path d="M30 118h68M36 112V74h56v38M30 72l34-24 34 24z" fill="#fffaf0" stroke="#12323a" stroke-width="4" stroke-linejoin="round"/><path d="M52 112V80M64 112V80M76 112V80" stroke="#12323a" stroke-width="5"/><path d="M64 12v26m-11-11 11 12 11-12" stroke="#176672" stroke-width="7" fill="none"/>',
  '<path d="M34 34h60v84H34z" fill="#1c3f4a"/><path d="M42 44h44v14H42zM42 66h44v14H42zM42 88h44v14H42z" fill="#5fe3ff"/><circle cx="79" cy="51" r="3"/><circle cx="79" cy="73" r="3"/><circle cx="79" cy="95" r="3"/>',
  '<g stroke="#12323a" stroke-width="3"><path d="M22 88h40v32H22zM66 88h40v32H66zM44 54h40v32H44z" fill="#e0ac6b"/></g><path d="M38 88v11h8V88zM82 88v11h8V88zM60 54v11h8V54z" fill="#fffaf0"/>',
  '<path d="M64 26q30 38 30 58a30 30 0 0 1-60 0q0-20 30-58z" fill="#12323a"/><path d="M47 84q1 15 15 19" stroke="#fffaf0" stroke-width="6" fill="none" stroke-linecap="round"/>',
  '<path d="M36 46h56v72H36z" fill="#c4452a"/><path d="M36 66h56v7H36zM36 92h56v7H36z" fill="#8d2c1a"/><path d="M36 46a28 9 0 0 1 56 0 28 9 0 0 1-56 0z" fill="#e2643f"/>',
  '<path d="M14 90h100l-14 26H30z" fill="#c4452a"/><path d="M28 62h22v26H28z" fill="#fffaf0"/><path d="M54 70h16v18H54z" fill="#f2bd3a"/><path d="M72 70h16v18H72z" fill="#176672"/><path d="M54 50h16v18H54z" fill="#e98b3a"/><path d="M8 118q14-9 28 0t28 0 28 0 28 0" stroke="#fffaf0" stroke-width="5" fill="none"/>',
  '<circle cx="50" cy="66" r="29" fill="#f2bd3a" stroke="#12323a" stroke-width="4"/><circle cx="84" cy="90" r="25" fill="#7cbf9a" stroke="#12323a" stroke-width="4"/><path d="M38 56l6 21 6-17 6 17 6-21M35 65h30" stroke="#12323a" stroke-width="4" fill="none"/><path d="M92 82q-15-7-15 2 16 4 14 11-7 7-15 0M84 72v36" stroke="#12323a" stroke-width="4" fill="none"/>',
  '<path d="M26 60q38-15 76 0v24q-38 36-76 0z" fill="#fffaf0" stroke="#12323a" stroke-width="4"/><path d="M34 72h60M38 84h52" stroke="#9cc3c8" stroke-width="4"/><path d="M26 64q-18 2-10 22l12 2M102 64q18 2 10 22l-12 2" fill="none" stroke="#fffaf0" stroke-width="5"/>',
  '<path d="M30 118h68M36 112V74h56v38M30 72l34-24 34 24z" fill="#fffaf0" stroke="#12323a" stroke-width="4" stroke-linejoin="round"/><path d="M68 46l-11 24 14 11-10 33" stroke="#c4452a" stroke-width="7" fill="none"/>',
  '<path d="M28 54h72l-7 64H35z" fill="#e2643f"/><path d="M46 62V44a18 18 0 0 1 36 0v18" stroke="#fffaf0" stroke-width="6" fill="none"/><path d="M52 90l9 9 17-20" stroke="#fffaf0" stroke-width="7" fill="none"/>',
  '<path d="M64 34a36 36 0 1 1-35 45M64 116a36 36 0 1 1 35-45" stroke="#fffaf0" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="64" cy="75" r="11" fill="#fffaf0"/>',
];
const art = i => { const m = NEWS[i].mood, [a, b] = SKY[m]; return `<svg viewBox="0 0 128 150" preserveAspectRatio="xMidYMid meet" style="background:linear-gradient(${a},${b})" aria-hidden="true">${['rain', 'storm'].includes(m) ? `<path d="M14 8l-6 20M44 4l-6 20M104 10l-6 20M122 50l-6 20M18 60l-6 20M110 120l-6 20M26 124l-6 20" stroke="#dcebf2" stroke-width="2" opacity=".6"/>` : m === 'night' ? '<g fill="#fff"><circle cx="18" cy="20" r="1.8"/><circle cx="108" cy="16" r="1.8"/><circle cx="116" cy="52" r="1.5"/><circle cx="12" cy="66" r="1.5"/></g>' : '<circle cx="102" cy="26" r="14" fill="#fff" opacity=".45"/>'}${ICON[i]}</svg>`; };

function chart() {
  const c = CLIENTS[S.client], pts = [START, ...S.log.map(l => l.val)], floor = []; let pk = START; pts.forEach(v => { pk = Math.max(pk, v); floor.push(pk * (1 - c.limit / 100)); });
  const goal = START * (1 + c.target / 100), lo = Math.min(...floor, ...pts) - 2, hi = Math.max(goal, ...pts) + 3, X = i => 56 + i * (550 / QUARTERS), Y = v => 14 + (hi - v) / (hi - lo) * 180, path = a => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const end = pts.length - 1;
  return `<svg class="chart" viewBox="0 0 680 226" role="img" aria-label="운용 금액이 ${START}억 원에서 ${S.val.toFixed(1)}억 원이 됐어요"><path d="M56 ${Y(START)}H606" stroke="#d8cfb8" stroke-width="2"/><path d="M56 ${Y(goal)}H606" stroke="#176672" stroke-width="2.5" stroke-dasharray="7 6"/><path d="${path(floor)}" stroke="#c4452a" stroke-width="2.5" fill="none" stroke-dasharray="3 5"/><path d="${path(pts)}" stroke="#12323a" stroke-width="4.5" fill="none" stroke-linejoin="round"/>${pts.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="${i === end ? 7 : 4}" fill="${i === end ? '#f2bd3a' : '#12323a'}" stroke="#12323a" stroke-width="2"/>`).join('')}<g font-size="17" fill="#12323a" font-family="inherit"><text x="610" y="${Y(goal) + 5}" fill="#176672" font-weight="700">목표</text><text x="${Math.min(X(end) + 12, 606)}" y="${Y(floor[end]) + 16}" fill="#c4452a" font-weight="700">손실 한도</text><text x="2" y="${Y(START) + 5}">100억</text>${pts.map((_, i) => i && (i % 2 === 0 || pts.length < 4) ? `<text x="${X(i)}" y="218" text-anchor="middle">${i}분기</text>` : '').join('')}</g></svg>`;
}
const newsCard = (n, i, after) => { const e = NEWS[n.i], s = src(n.src), seen = after || S.check === i; return `<article class="news">${art(n.i)}<div><h3>${e.t}</h3><p>${e.d}</p><p class="srcs"><b>${s.n}</b> · ${s.d}</p>${seen ? `<p class="${n.real ? 'ok' : 'no'}">${n.real ? '사실이에요.' : '사실이 아니에요.'}</p>` : ''}${after ? `<p>${n.real ? e.why : '기대했던 사람들이 실망해 값이 반대로 움직였어요.'}</p>` : !seen ? `<button class="btn sub sm" data-check="${i}" ${S.check === null ? '' : 'disabled'} aria-label="${e.t} 소식 확인하기">사실인지 확인하기</button>` : ''}</div></article>`; };

const VIEWS = {
  home: () => `<div class="stack"><h2>누구의 돈을 맡을까요?</h2><p class="lead">고객마다 바라는 수익과 견딜 수 있는 손실이 달라요. 가장 많았던 때보다 손실 한도를 넘게 줄면 고객이 돈을 찾아가요.</p></div>
    <div class="three">${CLIENTS.map((c, i) => `<button class="client" data-client="${i}">${PIC[c.id]}<div><h3>${c.n}</h3><p>"${c.say}"</p><p><em>목표 ${pct(c.target, 0)}</em> · 손실 한도 ${c.limit}%</p><p class="lead">${c.level}</p></div></button>`).join('')}</div>
    <div class="paper stack"><label for="code"><h3>시장 번호</h3></label><p class="lead">같은 번호를 넣으면 모두 같은 뉴스와 수익률을 만나요. 반 친구들과 결과를 비교할 때 맞춰 보세요.</p><input id="code" inputmode="numeric" maxlength="4" value="${code}"></div>
    <div class="paper stack"><h3>이렇게 해요</h3><ul><li>2년 동안 분기마다 뉴스 2개를 읽고 돈을 나눠요. 모두 8번이에요.</li><li>뉴스는 틀릴 수 있어요. 분기마다 하나만 사실인지 확인할 수 있어요.</li><li>한 곳에는 ${CAP}%까지 넣을 수 있어요. 많이 옮길수록 수수료가 커져요.</li></ul></div>`,
  invest() {
    const m = market(S.code)[S.q], t = total(S.w), mv = S.prev ? ASSETS.reduce((a, x) => a + Math.abs(S.w[x.id] - S.prev[x.id]), 0) / 2 : 0;
    return `<div class="two"><section class="stack"><h2>이번 분기 뉴스</h2><p class="lead">어떤 뉴스가 결과에 더 중요할까요? 하나만 확인할 수 있어요.</p>${m.news.map((n, i) => newsCard(n, i)).join('')}</section>
    <section class="stack"><h2>돈 나누기</h2><div class="paper">${ASSETS.map(a => `<div class="asset ${pick === a.id ? 'pick' : ''}" id="a-${a.id}"><div><h3>${a.n} <span class="srcs">위험 ${a.risk}</span></h3><p>${a.d}</p></div><div class="step"><button data-minus="${a.id}" aria-label="${a.n} 줄이기" ${S.w[a.id] <= 0 ? 'disabled' : ''}>−</button><b>${S.w[a.id]}%</b><button data-plus="${a.id}" aria-label="${a.n} 늘리기" ${S.w[a.id] >= CAP || t >= 100 ? 'disabled' : ''}>+</button></div><div class="wbar"><i style="width:${S.w[a.id] * 2}%"></i></div></div>`).join('')}</div>
      <div class="sum" role="status"><span>${t === 100 ? '모두 나눴어요' : `${100 - t}%가 남았어요`}</span><b>${S.prev ? `수수료 ${(mv * FEE / 100).toFixed(2)}%` : '첫 분기는 수수료 없음'}</b></div>
      <h2>왜 이렇게 나눴나요?</h2><div class="chips" role="group" aria-label="투자 이유">${REASONS.map((r, i) => `<button data-reason="${i}" aria-pressed="${S.reason === i}">${r}</button>`).join('')}</div><label for="note">투자 메모 (선택)</label><textarea id="note" maxlength="200" placeholder="뉴스의 어떤 점을 믿었는지, 무엇이 걱정되는지 적어요."></textarea>
      <button class="btn" id="run" ${t === 100 && S.reason !== null ? '' : 'disabled'}>이렇게 투자하기</button>${S.reason === null ? '<p class="lead">투자 이유를 고르면 시작할 수 있어요.</p>' : ''}</section></div>`;
  },
  result() {
    const l = S.log[S.log.length - 1];
    return `<div class="two"><section class="stack"><h2>${qn(S.q)} 결과</h2><p class="big ${cls(l.net)}">${pct(l.net)}</p>${l.fee ? `<p class="lead">수수료 ${l.fee.toFixed(2)}%를 뺀 값이에요.</p>` : ''}<div class="paper">${chart()}</div>
      <div class="paper scroll"><table><thead><tr><th>종목</th><th>비중</th><th>수익률</th><th>펀드에 준 영향</th></tr></thead><tbody>${ASSETS.map(a => `<tr><td>${a.n}</td><td>${l.w[a.id]}%</td><td class="${cls(l.ret[a.id])}">${pct(l.ret[a.id])}</td><td>${l.w[a.id] ? pct(l.w[a.id] * l.ret[a.id] / 100) : '없음'}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="stack"><h2>뉴스는 맞았을까요?</h2>${l.news.map((n, i) => newsCard(n, i, true)).join('')}<p class="lead">뉴스와 관계없이 오르내리는 부분도 있어요. 결과가 좋다고 판단이 늘 옳았던 것은 아니에요.</p><button class="btn" id="next">${S.over ? '마지막 결과 보기' : '다음 분기로'}</button></section></div>`;
  },
  end() {
    const c = CLIENTS[S.client], g = gain(), T = { win: ['약속을 지켰어요', `"목표를 이루면서 손실도 잘 막아 주셨네요. 고맙습니다."`], short: ['손실은 막았지만 목표에는 못 미쳤어요', `"돈을 지켜 주신 건 고마워요. 다음에는 조금 더 늘려 주세요."`], limit: ['고객이 돈을 찾아갔어요', `"견딜 수 있는 손실을 넘었어요. 여기서 그만 맡길게요."`] }[S.over];
    const checked = S.log.filter(l => l.check !== null).length, avgTop = S.log.reduce((a, l) => a + Math.max(...Object.values(l.w)), 0) / S.log.length;
    let even = START; S.log.forEach(l => { even *= 1 + ASSETS.reduce((a, x) => a + l.ret[x.id], 0) / 600; });
    return `<div class="two"><section class="stack"><h1>${T[0]}</h1><p>${c.n}: ${T[1]}</p><p class="big ${cls(g)}">${pct(g)}</p><p>목표 ${pct(c.target, 0)} · 가장 크게 줄었을 때 -${S.worst.toFixed(1)}% (한도 ${c.limit}%)</p></section><div class="paper">${chart()}</div></div>
    <div class="stack"><h2>나의 판단 돌아보기</h2><div class="paper"><ul><li>${S.log.length}번 중 ${checked}번 뉴스를 확인했어요.</li><li>한 종목에 가장 많이 넣은 비중은 평균 ${avgTop.toFixed(0)}%예요.</li><li>같은 시장에서 여섯 곳에 똑같이 나눴다면 ${pct((even / START - 1) * 100)}였어요.</li></ul></div>
    <div class="paper scroll"><table><thead><tr><th>분기</th><th>수익률</th><th>가장 많이 넣은 곳</th><th>이유</th></tr></thead><tbody>${S.log.map((l, i) => { const top = ASSETS.slice().sort((a, b) => l.w[b.id] - l.w[a.id])[0]; return `<tr><td>${i + 1}</td><td class="${cls(l.net)}">${pct(l.net)}</td><td>${top.n} ${l.w[top.id]}%</td><td>${REASONS[l.reason]}</td></tr>`; }).join('')}</tbody></table></div></div>
    <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 수익률로 직업을 추천하지는 않아요.</p><div class="chips">${COMPS.map(([id, d]) => `<button data-comp="${id}" aria-pressed="${(S.comp || []).includes(id)}">${d}</button>`).join('')}</div></div>
    <div class="stack"><h2>탐구 기록</h2><label for="ref" class="lead">다시 한다면 어느 분기의 판단을 바꾸고 싶나요? 이름이나 학교는 적지 마세요.</label><textarea id="ref" maxlength="600"></textarea><div class="paper"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div>
    <div class="row"><button class="btn" id="again">같은 시장에서 다시 하기</button><button class="btn sub" id="home">고객 다시 고르기</button></div>`;
  },
};
function record() {
  const c = CLIENTS[S.client], R = { win: '목표 달성', short: '목표 미달', limit: '손실 한도 초과' }[S.over];
  return [`[펀드매니저 미션] ${c.n} · 시장 번호 ${S.code}`, `결과: ${R}, 수익률 ${pct(gain())} (목표 ${pct(c.target, 0)}), 최대 손실 -${S.worst.toFixed(1)}% (한도 ${c.limit}%)`, ...S.log.map((l, i) => `${i + 1}분기 ${pct(l.net)} · ${ASSETS.filter(a => l.w[a.id]).map(a => `${a.n} ${l.w[a.id]}`).join(', ')} · ${REASONS[l.reason]}${l.note ? `\n  메모: ${l.note}` : ''}`), S.ref ? `돌아보기: ${S.ref}` : '', `PS-FUND|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
}
function hud() {
  if (!S) return `<div class="title"><h1>뉴스를 읽고, 약속을 지켜라</h1><p>고객의 돈 100억 원을 맡아 항구 도시의 여섯 곳에 나눠 투자해요.</p></div>`;
  const c = CLIENTS[S.client], dd = Math.max(0, (1 - S.val / S.peak) * 100), left = Math.max(0, c.limit - dd);
  return `<div class="hud"><div><span>${qn(S.q)}</span><b>${S.val.toFixed(1)}억 원</b></div><div><span>목표 ${pct(c.target, 0)}</span><b>${pct(gain())}</b></div><div class="room"><span>남은 손실 여유 ${left.toFixed(1)}%</span><div class="gauge"><i class="${left < c.limit * .4 ? 'hot' : ''}" style="width:${left / c.limit * 100}%"></i></div></div></div>`;
}
function scene() {
  $('#city').classList.toggle('home', !S); $('#hud').innerHTML = hud();
  if (!city) return;
  const l = S && S.ph !== 'invest' ? S.log[S.log.length - 1] : null;
  CITY.update(S ? S.w : { bond: 30, food: 20, gold: 20, ship: 25, energy: 20, chip: 35 }, l && l.ret, ASSETS);
  let mood = 'clear';
  if (S && S.ph === 'end') mood = { win: 'dawn', short: 'clear', limit: 'storm' }[S.over];
  else if (l) { const r = l.news.filter(n => n.real); mood = r.length ? NEWS[r[0].i].mood : 'fog'; }
  else if (S) mood = ['dawn', 'clear', 'dusk', 'night'][S.q % 4];
  CITY.mood(mood);
}
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); });
function redraw(sel) { render(false); const e = $(sel); if (e && !e.disabled) e.focus({ preventScroll: true }); }
function render(top) {
  const v = S ? S.ph : 'home'; $('#app').innerHTML = VIEWS[v](); $('#restart').hidden = !S; save(); scene();
  click('[data-client]', b => { S = start(+b.dataset.client, code); render(true); });
  if ($('#code')) $('#code').oninput = e => { const x = parseInt(e.target.value.replace(/\D/g, ''), 10); if (x > 0) code = x; };
  click('[data-check]', b => { S.check = +b.dataset.check; redraw('#note'); });
  click('[data-reason]', b => { S.reason = +b.dataset.reason; redraw(`[data-reason="${S.reason}"]`); });
  const change = (id, d) => { S.w[id] = Math.max(0, Math.min(CAP, S.w[id] + d)); pick = null; redraw(`[data-${d > 0 ? 'plus' : 'minus'}="${id}"]`); };
  click('[data-plus]', b => change(b.dataset.plus, 10)); click('[data-minus]', b => change(b.dataset.minus, -10));
  click('#run', () => { run(S); pick = null; render(true); }); click('#next', () => { next(S); render(true); });
  click('#again', () => { S = start(S.client, S.code); render(true); }); click('#home', () => { S = null; render(true); });
  click('[data-comp]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.comp); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.comp); redraw(`[data-comp="${b.dataset.comp}"]`); });
  if ($('#note')) { $('#note').value = S.note; $('#note').oninput = e => { S.note = e.target.value; save(); }; }
  if ($('#ref')) {
    $('#ref').value = S.ref || ''; const up = () => { $('#rec').textContent = record(); }; up(); $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); }
  first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || confirm('지금 판을 그만두고 처음부터 할까요?')) { S = null; render(true); } };
// 3D를 쓸 수 없는 기기에서도 게임은 그대로 할 수 있다.
window.addEventListener('city-ready', () => { try { CITY.init($('#city'), ASSETS, id => { if (!S || S.ph !== 'invest') return; pick = id; render(false); $(`#a-${id}`).scrollIntoView({ block: 'center' }); }); city = true; scene(); } catch (e) { city = false; } });
render(true);
})();
