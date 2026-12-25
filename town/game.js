(() => {
const K = TOWN, { NEED, AFTER, CASES, HOURS, BUDGET, PASS, KEEP, SIDE } = K, KEY = 'town-fixers-v1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COMPS = [['communication', '속마음을 듣고 설득할 때', '의사소통'], ['analysis', '자료가 믿을 만한지 따질 때', '자료 분석'], ['strategy', '예산 안에서 계획을 짤 때', '전략 수립'], ['civic', '서로 다른 뜻을 하나로 모을 때', '공동체 문제 해결'], ['empathy', '다른 사람의 처지를 생각할 때', '공감'], ['reasoning', '선택의 결과를 예상할 때', '논리적 추론']];
const cfg = { name: '우리 팀', rounds: 4, code: 1000 + Math.floor(Math.random() * 9000) };
let S = null, plaza = false, first = true;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && ['study', 'plan', 'talk', 'result', 'end'].includes(o.ph)) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };
const eun = w => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '은' : '는');
const last = () => S.hist[S.hist.length - 1], cs = () => K.cur(S), who = p => `${p[0]} ${p[1]}`;
const fx = v => `<span class="fx">${Object.entries(v).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span class="${n > 0 ? 'good' : 'bad'}">${NEED[k]} ${(n > 0 ? '▲' : '▼').repeat(Math.abs(n))}</span>`).join('') || '<span>눈에 띄는 변화 없음</span>'}</span>`;
const trust = () => `<section class="three card" aria-label="마을의 믿음">${SIDE.map((n, i) => `<div class="meter c${i}"><div><b>${n}의 믿음</b><b>${S.trust[i]}</b></div><i style="--w:${S.trust[i]}%"></i></div>`).join('')}</section>`;
const steps = n => `<p class="lead">${S.r + 1}번째 의뢰 (모두 ${S.rounds}개) · ${['듣고 조사하기', '계획 짜기', '설득하기', '석 달 뒤'][n]}</p>`;
const saw = i => { const p = cs().people[i]; return S.heard.includes(i) ? `<p class="quote deep">“${K.deep(S, i)[1]}”<br><b>속마음: ${NEED[K.deep(S, i)[0]]}</b></p>` : ''; };
const talkName = (c, t) => (t === null || t === 'none' ? '계획만 설명' : t === 'promise' ? '다시 만나 점검하기로 약속' : c.facts[t][0]);

const VIEWS = {
  home: () => `<div class="stack"><h1>모두가 고개를 끄덕일 계획을 찾아라</h1><p class="lead">여러분은 반달시의 컨설팅 팀이에요. 사장, 직원, 주민은 원하는 것이 달라요. 겉으로 하는 말 뒤의 속마음을 듣고, 예산 안에서 계획을 짜서 설득해 보세요.</p></div>
   <div class="two"><section class="card stack"><h2>팀 만들기</h2><label for="name">팀 이름</label><input id="name" maxlength="12" value="${esc(cfg.name)}"><div class="row"><label for="rounds">의뢰 수</label><select id="rounds">${[2, 4, 6].map(n => `<option ${n === cfg.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select><label for="code">마을 번호</label><input id="code" class="num" inputmode="numeric" maxlength="4" value="${cfg.code}"></div><p class="lead">같은 마을 번호를 넣으면 같은 의뢰와 속마음이 나와요.</p><button class="btn" id="go">첫 의뢰 받기</button></section>
   <section class="card stack"><h2>의뢰는 이렇게 풀어요</h2><ul><li>의뢰마다 ${HOURS}시간이 있어요. 한 사람 이야기를 듣거나 자료 하나를 보는 데 1시간씩 써요.</li><li>세 가지 쟁점마다 하나씩 골라 계획을 짜요. 예산은 ${BUDGET}이에요.</li><li>한 사람마다 한 번씩 설득해요. 그 사람의 속마음과 맞는 자료라야 통하고, 믿기 어려운 자료는 오히려 손해예요.</li><li>두 명 이상 찬성하면 계획을 실행해요. 하지만 반대한 사람의 믿음은 떨어져요.</li><li>의뢰를 넷 중 셋 이상 풀고(둘이면 둘 다, 여섯이면 다섯), 세 사람 모두의 믿음을 ${KEEP} 이상으로 지키면 성공이에요.</li></ul><p class="lead">모둠이라면 사장, 직원, 주민 편을 나눠 맡아 그 사람 입장에서 의견을 내 보세요.</p></section></div>`,
  study() {
    const c = cs(), h = K.hours(S);
    return `${trust()}<div class="stack">${steps(0)}<h1>${c.t}</h1><p class="lead">${c.d}</p><p class="stat" role="status">남은 시간 ${h}시간</p></div><div class="two"><section class="stack"><h2>세 사람 만나기</h2>${c.people.map((p, i) => `<div class="card stack"><h3 class="c${i}">${who(p)}</h3><p class="quote">“${p[3]}”<br><b>겉으로 말한 관심: ${NEED[p[2]]}</b></p>${saw(i) || `<button class="btn sub" data-hear="${i}" ${h ? '' : 'disabled'}>속마음 듣기 (1시간)</button>`}</div>`).join('')}</section>
    <section class="stack"><h2>자료 조사하기</h2>${c.facts.map((f, i) => `<div class="card stack"><h3>${f[0]}</h3>${S.read.includes(i) ? `<p class="quote">${f[2]}</p><p class="lead">관련 있는 관심: ${NEED[f[1]]}</p>` : `<button class="btn sub" data-read="${i}" ${h ? '' : 'disabled'}>읽어 보기 (1시간)</button>`}</div>`).join('')}<button class="btn" id="toplan">계획 짜러 가기</button>${h ? '<p class="lead">남은 시간은 다음 의뢰로 넘어가지 않아요.</p>' : ''}</section></div>`;
  },
  plan() {
    const c = cs(), left = BUDGET - K.cost(S), ok = S.plan.every(x => x !== null);
    return `${trust()}<div class="stack">${steps(1)}<h1>${c.t}</h1><p class="stat" role="status">남은 예산 ${left} (모두 ${BUDGET})</p></div><div class="two"><section class="stack">${c.issues.map((q, i) => `<div class="card stack" role="group" aria-label="${q[0]}"><h2>${q[0]}</h2>${q.slice(1).map((o, j) => { const was = S.plan[i] === null ? 0 : q[1 + S.plan[i]][1], on = S.plan[i] === j; return `<button class="opt" data-opt="${i},${j}" aria-pressed="${on}" ${!on && o[1] - was > left ? 'disabled' : ''}><b>${o[0]}<span>${o[1] ? `예산 ${o[1]}` : '무료'}</span></b>${fx(o[2])}</button>`; }).join('')}</div>`).join('')}</section>
    <section class="stack"><div class="card stack"><h2>우리 계획의 효과</h2>${S.plan.some(x => x !== null) ? fx(K.effect(S)) : '<p class="lead">쟁점마다 하나씩 고르면 효과가 모여요.</p>'}</div>${c.people.map((p, i) => `<div class="card stack"><h3 class="c${i}">${who(p)}</h3><p>겉으로 말한 관심: <b>${NEED[p[2]]}</b></p>${saw(i) || '<p class="lead">속마음을 듣지 못했어요.</p>'}</div>`).join('')}<label for="why">이 계획을 고른 까닭 (선택)</label><textarea id="why" maxlength="200"></textarea><div class="row"><button class="btn" id="totalk" ${ok ? '' : 'disabled'}>설득하러 가기</button><button class="btn sub" id="back">조사로 돌아가기</button></div><p class="lead">설득할 때 약속을 하려면 예산이 한 사람에 1씩 필요해요.</p></section></div>`;
  },
  talk() {
    const c = cs(), left = BUDGET - K.cost(S);
    return `${trust()}<div class="stack">${steps(2)}<h1>세 사람 설득하기</h1><p class="lead">누구에게 무엇을 보여 줄지 고르세요. 계획이 그 사람의 관심을 채우지 못하면 좋은 자료도 통하지 않아요.</p><p class="stat" role="status">남은 예산 ${left}</p></div><section class="card stack"><h2>우리 계획</h2><ul>${c.issues.map((q, i) => `<li>${q[0]}: ${q[1 + S.plan[i]][0]}</li>`).join('')}</ul>${fx(K.effect(S))}</section><div class="three">${c.people.map((p, i) => `<section class="card stack"><h2 class="c${i}">${who(p)}</h2><p>겉으로 말한 관심: <b>${NEED[p[2]]}</b></p>${saw(i) || '<p class="lead">속마음을 듣지 못했어요.</p>'}${[['none', '계획만 설명하기', ''], ...S.read.map(f => [String(f), `${c.facts[f][0]} 보여 주기`, c.facts[f][2]]), ['promise', '한 달 뒤 다시 만나 점검하기로 약속하기', '예산 1']].map(([k, n, d]) => { const on = String(S.talk[i] === null ? 'none' : S.talk[i]) === k; return `<button class="opt" data-talk="${i},${k}" aria-pressed="${on}" ${k === 'promise' && !on && left < 1 ? 'disabled' : ''}><b>${n}</b>${d ? `<span>${d}</span>` : ''}</button>`; }).join('')}</section>`).join('')}</div><div class="row"><button class="btn" id="vote">계획 발표하기</button><button class="btn sub" id="back">계획 고치기</button></div>`;
  },
  result() {
    const h = last(), c = CASES[h.i], keys = Object.entries(h.v).filter(x => x[1]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), news = h.ok ? [...keys.filter(x => x[1] > 0).slice(0, 2), ...keys.filter(x => x[1] < 0).slice(0, 2)] : [];
    const how = (r, i) => ({ hit: '보여 준 자료가 속마음과 딱 맞았어요.', near: '보여 준 자료가 겉으로 말한 관심에는 맞았지만, 속마음까지 닿지는 못했어요.', gap: '자료는 맞았지만 계획이 그 관심을 채우지 못해서 “말과 계획이 다르다”고 했어요.', miss: '보여 준 자료에 별 관심이 없었어요.', weak: '근거가 약한 자료라는 것을 알아차리고 실망했어요.', promise: '다시 만나 점검하자는 약속을 고마워했어요.', none: '' }[r.how]);
    return `${trust()}<div class="stack">${steps(3)}<h1>${h.yes === 3 ? '모두 찬성했어요' : h.ok ? '두 명이 찬성해 계획을 실행했어요' : h.yes ? '한 명만 찬성해 계획이 멈췄어요' : '아무도 찬성하지 않았어요'}</h1></div><div class="three">${h.rows.map((r, i) => { const p = c.people[i], d = p[4][S.deep[S.r][i]], x = h.trust[i] - h.before[i]; return `<section class="card stack"><h2 class="c${i}">${who(p)}</h2><p class="${r.n >= PASS ? 'good' : 'bad'}"><b>${r.n >= PASS ? '찬성' : '반대'} (마음 ${r.n}, ${PASS}부터 찬성)</b></p><p>이 계획이면 겉으로 말한 관심 <b>${NEED[p[2]]}</b>${r.seen > 0 ? `${eun(NEED[p[2]])} 좋아져요.` : r.seen < 0 ? `${eun(NEED[p[2]])} 나빠져요.` : '에는 변화가 없어요.'}</p><p>이 계획이면 속마음 <b>${NEED[d[0]]}</b>${r.deep > 0 ? `${eun(NEED[d[0]])} 좋아져요.` : r.deep < 0 ? `${eun(NEED[d[0]])} 나빠져요.` : '에는 변화가 없어요.'}</p>${h.heard.includes(i) ? '' : `<p class="quote deep">듣지 못했던 말: “${d[1]}”</p>`}${how(r, i) ? `<p>${how(r, i)}</p>` : ''}<p class="lead">믿음 ${h.before[i]} → ${h.trust[i]} (${x >= 0 ? '+' : ''}${x})</p></section>`; }).join('')}</div>
     <section class="card stack"><h2>석 달 뒤</h2>${h.ok ? `<ul>${news.map(([k, n]) => `<li>${AFTER[k][n > 0 ? 0 : 1]}</li>`).join('')}</ul>` : '<p>계획을 실행하지 못해 문제가 그대로 남았어요. 세 사람 모두 조금 더 지쳤어요.</p>'}${h.yes < 3 && h.ok ? '<p>찬성하지 않은 사람은 다음 의뢰에서 우리 말을 덜 믿을 거예요.</p>' : ''}</section><button class="btn" id="next">${S.r + 1 >= S.rounds || Math.min(...S.trust) <= K.OUT ? '마지막 보고서 보기' : '다음 의뢰 받기'}</button>`;
  },
  end() {
    const g = K.grade(S), T = { great: ['반달시가 가장 믿는 해결사', '의뢰를 충분히 풀었고, 절반 이상의 계획이 세 사람 모두의 찬성을 받았어요.'], renew: ['반달시와 다시 계약했어요', '세 사람의 믿음을 지키며 의뢰를 충분히 풀었어요.'], end: ['계약이 여기서 끝났어요', `푼 의뢰가 모자라거나, 믿음이 ${KEEP}보다 낮은 사람이 있었어요.`], out: ['중간에 계약이 끊겼어요', '한쪽의 믿음이 바닥나 더 일할 수 없게 됐어요.'] }[g];
    return `<div class="stack"><h1>${T[0]}</h1><p class="lead">${T[1]}</p></div>${trust()}<section class="card scroll"><table><thead><tr><th>의뢰</th><th>고른 계획</th><th>찬성</th><th>들은 사람</th></tr></thead><tbody>${S.hist.map(h => { const c = CASES[h.i]; return `<tr><td><b>${c.t}</b></td><td>${c.issues.map((q, i) => q[1 + h.plan[i]][0]).join('<br>')}</td><td class="${h.ok ? 'good' : 'bad'}">3명 중 ${h.yes}명</td><td>${h.heard.length}명</td></tr>`; }).join('')}</tbody></table></section>
     <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 결과로 직업을 추천하지는 않아요.</p><div class="chips">${COMPS.map(([id, d]) => `<button data-comp="${id}" aria-pressed="${(S.comp || []).includes(id)}">${d}</button>`).join('')}</div></div>
     <div class="stack"><h2>탐구 기록</h2><label for="ref" class="lead">겉으로 하는 말과 속마음이 가장 달랐던 사람은 누구였나요? 모두를 만족시키지 못한 계획이 있다면, 누구의 손해를 어떻게 줄일 수 있을까요? 이름이나 학교는 적지 마세요.</label><textarea id="ref" maxlength="600"></textarea><div class="card"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div><div class="row"><button class="btn" id="again">같은 마을에서 다시 하기</button><button class="btn sub" id="home">새 마을로 가기</button></div>`;
  },
};
function record() {
  return [`[반달시 해결사] ${S.name} · 마을 번호 ${S.code}`, `믿음: ${SIDE.map((n, i) => `${n} ${S.trust[i]}`).join(', ')}`, ...S.hist.map((h, k) => { const c = CASES[h.i]; return [`${k + 1}. ${c.t}: 3명 중 ${h.yes}명 찬성`, `  계획: ${c.issues.map((q, i) => q[1 + h.plan[i]][0]).join(' / ')}`, `  설득: ${c.people.map((p, i) => `${p[1]} - ${talkName(c, h.talk[i])}(${h.rows[i].n >= PASS ? '찬성' : '반대'})`).join(', ')}`, h.why ? `  까닭: ${h.why}` : ''].filter(Boolean).join('\n'); }), S.ref ? `돌아보기: ${S.ref}` : '', `PS-TOWN|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
}
function scene() {
  const on = S && S.ph !== 'end', c = on ? cs() : null; $('#sign').textContent = c ? c.t : ''; if (!plaza) return;
  const done = {}; if (S) S.hist.forEach(h => { done[CASES[h.i].id] = h.ok; }); const h = on && S.ph === 'result' ? last() : null;
  PLAZA.update({ at: c && c.id, done, mood: c ? c.mood : 'clear', who: c ? c.people.map((p, i) => { const y = h && h.rows[i].n >= PASS; return { text: h ? `${p[0]} · ${y ? '찬성' : '반대'}` : `${p[0]} ${p[1]}`, mood: h ? (y ? 1 : -1) : 0 }; }) : [] });
}
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); }), go = ph => { S.ph = ph; render(true); };
function redraw(sel) { render(); const e = sel && $(sel); if (e && !e.disabled) e.focus({ preventScroll: true }); }
function render(top) {
  $('#app').innerHTML = VIEWS[S ? S.ph : 'home'](); $('#restart').hidden = !S; save(); scene();
  if (!S) $('#go').onclick = () => { cfg.name = $('#name').value.trim() || '우리 팀'; cfg.rounds = +$('#rounds').value; const c = parseInt($('#code').value.replace(/\D/g, ''), 10); if (c > 0) cfg.code = c; S = K.start(cfg.name, cfg.rounds, cfg.code); render(true); };
  else if (S.ph === 'study') { click('[data-hear]', b => { S.heard.push(+b.dataset.hear); redraw(); $('#app').focus({ preventScroll: true }); }); click('[data-read]', b => { S.read.push(+b.dataset.read); redraw(); $('#app').focus({ preventScroll: true }); }); click('#toplan', () => go('plan')); }
  else if (S.ph === 'plan') { click('[data-opt]', b => { const [i, j] = b.dataset.opt.split(',').map(Number); S.plan[i] = S.plan[i] === j ? null : j; redraw(`[data-opt="${i},${j}"]`); }); $('#why').value = S.why; $('#why').oninput = e => { S.why = e.target.value; save(); }; click('#totalk', () => go('talk')); click('#back', () => go('study')); }
  else if (S.ph === 'talk') { click('[data-talk]', b => { const [i, k] = b.dataset.talk.split(','); S.talk[i] = k === 'none' || k === 'promise' ? k : +k; redraw(`[data-talk="${i},${k}"]`); }); click('#vote', () => { K.resolve(S); render(true); }); click('#back', () => { S.talk = [null, null, null]; go('plan'); }); }
  else if (S.ph === 'result') click('#next', () => { K.next(S); render(true); });
  else {
    click('[data-comp]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.comp); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.comp); redraw(`[data-comp="${b.dataset.comp}"]`); });
    $('#ref').value = S.ref || ''; const up = () => { $('#rec').textContent = record(); }; up(); $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
    click('#again', () => { S = K.start(S.name, S.rounds, S.code); render(true); }); click('#home', () => { cfg.code = 1000 + Math.floor(Math.random() * 9000); S = null; render(true); });
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); } first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || confirm('지금 게임을 그만두고 처음부터 할까요?')) { S = null; render(true); } };
// 3D를 쓸 수 없는 기기에서도 게임은 그대로 할 수 있다.
window.addEventListener('plaza-ready', () => { try { PLAZA.init($('#plaza')); plaza = true; scene(); } catch (e) { plaza = false; } });
render(true);
})();
