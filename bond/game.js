(() => {
const K = BOND, { ERAS, COINS, STEP, READ, GOAL } = K, KEY = 'time-bank-v1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), sg = x => `${x >= 0 ? '+' : '-'}${Math.abs(x)}닢`;
const COMPS = [['analysis', '자료의 출처와 근거를 따질 때', '자료 분석'], ['reasoning', '과거에서 앞일을 짐작할 때', '논리적 추론'], ['risk', '나눠 빌려주고 위험을 줄일 때', '위험 판단'], ['strategy', '기간과 금액을 정할 때', '전략 수립'], ['history', '시대의 사정을 알아볼 때', '역사적 사고'], ['civic', '빚이 사람들 삶에 준 영향을 볼 때', '공동체 문제 이해']];
const cfg = { name: '우리 은행', rounds: 6, code: 1000 + Math.floor(Math.random() * 9000) };
let S = null, plaza = false, first = true;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && ['read', 'lend', 'mid', 'end', 'over'].includes(o.ph)) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };
const last = () => S.hist[S.hist.length - 1], era = () => K.era(S), name = (e, k) => `${e.who[k >> 1][0]}에 ${k & 1 ? '길게' : '짧게'}`, LEN = ['짧게 (몇 달~몇 년)', '길게 (10년 넘게)'];
const steps = n => `<p class="lead">${S.r + 1}번째 시대 (모두 ${S.rounds}개) · ${['자료 읽기', '돈 빌려주기', '중간 소식', '역사의 결과'][n]}</p>`, title = () => `<h1>${era().y}년 ${era().city}</h1>`;
const clues = () => era().clues.filter((_, i) => S.read.includes(i)).map(c => `<p class="quote"><b>${c[0]}</b><br>${c[1]}</p>`).join('');

const VIEWS = {
  home: () => `<div class="stack"><h1>그 나라는 돈을 갚을까</h1><p class="lead">여러분은 700년을 여행하는 은행이에요. 채권은 “나중에 이자를 붙여 갚겠다”는 약속이에요. 그때 사람들이 볼 수 있던 자료만 읽고, 누구에게 얼마 동안 돈을 빌려줄지 정해 보세요.</p></div>
   <div class="two"><section class="card stack"><h2>은행 세우기</h2><label for="name">은행 이름</label><input id="name" maxlength="12" value="${esc(cfg.name)}"><div class="row"><label for="rounds">시대 수</label><select id="rounds">${[4, 6, 9].map(n => `<option ${n === cfg.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select><label for="code">여행 번호</label><input id="code" class="num" inputmode="numeric" maxlength="4" value="${cfg.code}"></div><p class="lead">같은 여행 번호를 넣으면 같은 시대로 가요. 9를 고르면 모든 시대를 다녀요.</p><button class="btn" id="go">시간 여행 떠나기</button></section>
   <section class="card stack"><h2>은행은 이렇게 일해요</h2><ul><li>시대마다 자료 다섯 개 가운데 세 개만 읽을 수 있어요. 근거가 없는 말도 섞여 있어요.</li><li>금화 ${COINS}닢을 두 나라에 짧게 또는 길게 빌려주거나 금고에 남겨요. 금고의 돈은 늘지도 줄지도 않아요.</li><li>길게 빌려주면 잘될 때 더 벌지만, 약속이 깨지거나 물가와 이자율이 오르면 더 크게 잃어요.</li><li>중간 소식을 듣고, 받은 채권을 그때 값에 팔거나 끝까지 가질 수 있어요.</li><li>시대마다 금화는 다시 ${COINS}닢으로 시작해요. 평균 ${GOAL}닢이 넘으면 성공이에요.</li></ul></section></div>`,
  read() {
    const e = era(), left = READ - S.read.length;
    return `<div class="stack">${steps(0)}${title()}<h2>${e.t}</h2><p class="lead">${e.d}</p></div><div class="two"><section class="stack"><h2>돈을 빌리려는 나라</h2>${e.who.map((w, i) => `<div class="card stack"><h3 class="s${i}">${w[0]}</h3><p>내건 조건: ${w[2]}</p></div>`).join('')}</section><section class="stack"><h2>자료 고르기</h2><p class="stat" role="status">${left ? `${left}개 더 읽을 수 있어요` : '자료를 모두 골랐어요'}</p>${e.clues.map((c, i) => `<div class="card stack"><h3>${c[0]}</h3>${S.read.includes(i) ? `<p class="quote">${c[1]}</p>` : `<button class="btn sub" data-read="${i}" ${left ? '' : 'disabled'}>읽어 보기</button>`}</div>`).join('')}<button class="btn" id="tolend">돈 빌려주러 가기</button></section></div>`;
  },
  lend() {
    const e = era(), r = K.rest(S);
    return `<div class="stack">${steps(1)}${title()}<p class="stat" role="status">금고에 남는 금화 ${r}닢</p></div><div class="two"><section class="stack">${e.who.map((w, i) => `<div class="card stack"><h2 class="s${i}">${w[0]}</h2><p>내건 조건: ${w[2]}</p>${[0, 1].map(j => { const k = i * 2 + j; return `<div class="lend"><h3>${LEN[j]}</h3><div class="step"><button data-p="${k},-1" aria-label="${name(e, k)} 줄이기" ${S.put[k] ? '' : 'disabled'}>−</button><b>${S.put[k]}닢</b><button data-p="${k},1" aria-label="${name(e, k)} 늘리기" ${r ? '' : 'disabled'}>+</button></div></div>`; }).join('')}</div>`).join('')}</section>
     <section class="stack"><h2>읽은 자료</h2>${clues() || '<p class="lead">읽은 자료가 없어요.</p>'}${S.read.length ? `<div class="stack"><h3>가장 믿은 자료는 무엇인가요?</h3><div class="chips">${S.read.map(i => `<button data-key="${i}" aria-pressed="${S.key === i}">${e.clues[i][0]}</button>`).join('')}</div></div>` : ''}<label for="why">이렇게 정한 까닭 (선택)</label><textarea id="why" maxlength="200"></textarea><div class="row"><button class="btn" id="tomid" ${S.read.length && S.key === null ? 'disabled' : ''}>계약하기</button><button class="btn sub" id="back">자료로 돌아가기</button></div>${S.read.length && S.key === null ? '<p class="lead">가장 믿은 자료를 고르면 계약할 수 있어요.</p>' : ''}</section></div>`;
  },
  mid() {
    const e = era(), have = [0, 1, 2, 3].filter(k => S.put[k]);
    return `<div class="stack">${steps(2)}<h1>${e.mid[0]}</h1><p class="lead">${e.mid[1]}</p></div><section class="card stack"><h2>지금 팔까요, 끝까지 가질까요?</h2>${have.length ? have.map(k => { const v = K.worth(S, k, 0), s = S.sold[k]; return `<div class="lend"><div><h3 class="s${k >> 1}">${name(e, k)} ${S.put[k]}닢</h3><p>지금까지 받은 이자와 지금 값을 더하면 <b class="${v < S.put[k] ? 'bad' : 'good'}">${v}닢</b></p></div><button class="btn sub" data-sell="${k}" aria-pressed="${s}">${s ? '팔기로 함 (취소)' : '지금 팔기'}</button></div>`; }).join('') : '<p>빌려준 돈이 없어요. 금화는 모두 금고에 있어요.</p>'}</section><button class="btn" id="toend">시간을 더 흘려보내기</button>`;
  },
  end() {
    const h = last(), e = ERAS[h.i], miss = e.clues.map((c, i) => [c, i]).filter(([c, i]) => !h.read.includes(i)), fake = e.clues.findIndex(c => c[2]);
    return `<div class="stack">${steps(3)}<h1>${e.end[0]}</h1><p class="lead">${e.end[1]}</p><p class="big ${h.sum >= COINS ? 'good' : 'bad'}">${COINS}닢 → ${h.sum}닢</p></div><div class="two"><section class="stack"><div class="card scroll"><table><thead><tr><th>빌려준 곳</th><th>기간</th><th>빌려준 돈</th><th>결과</th></tr></thead><tbody>${[0, 1, 2, 3].map(k => { const all = Math.round(K.rate(e, k, 1) * 100); return `<tr><td class="s${k >> 1}"><b>${e.who[k >> 1][0]}</b></td><td>${k & 1 ? '길게' : '짧게'}</td><td>${h.put[k] ? `${h.put[k]}닢` : '없음'}</td><td>${h.put[k] ? `<b class="${h.got[k] < h.put[k] ? 'bad' : 'good'}">${h.got[k]}닢</b>${h.sold[k] ? ' (중간에 팖)' : ''}<br>` : ''}<span class="note">끝까지 가지면 100닢이 ${all}닢</span></td></tr>`; }).join('')}</tbody></table></div><p class="note">결과는 이자까지 더해 역사의 흐름에 맞게 어림한 값이에요.</p></section>
     <section class="stack"><h2>조금 더 알아보기</h2><div class="card stack"><p>${e.end[2]}</p>${h.read.includes(fake) ? `<p>${h.key === fake ? '<b class="bad">가장 믿은 자료인</b>' : '읽은 자료 가운데'} “${e.clues[fake][0]}”에는 확인할 수 있는 근거가 없었어요.${e.id === 'poyais' ? ' 실제로 있었던 거짓 홍보예요.' : ' 이 말은 당시 있었을 법한 말을 게임에 맞게 꾸민 거예요.'}</p>` : ''}</div>${miss.length ? `<h3>읽지 못한 자료</h3>${miss.map(([c]) => `<p class="quote"><b>${c[0]}</b><br>${c[1]}</p>`).join('')}` : ''}<button class="btn" id="next">${S.r + 1 >= S.rounds ? '마지막 결과 보기' : '다음 시대로'}</button></section></div>`;
  },
  over() {
    const a = K.avg(S), T = { great: '700년을 살아남은 은행', good: '믿을 만한 은행이 됐어요', safe: '돈을 지켰지만 크게 늘지는 않았어요', bad: '은행 문을 닫게 됐어요' }[K.grade(S)];
    return `<div class="stack"><h1>${T}</h1><p class="lead">시대마다 금화 ${COINS}닢이 평균 ${a}닢이 됐어요. 성공 기준은 ${GOAL}닢이에요.</p></div><section class="card scroll"><table><thead><tr><th>시대</th><th>빌려준 곳</th><th>가장 믿은 자료</th><th>결과</th></tr></thead><tbody>${S.hist.map(h => { const e = ERAS[h.i]; return `<tr><td><b>${e.y}년 ${e.city}</b></td><td>${lent(h).join('<br>')}</td><td>${h.key === null ? '없음' : e.clues[h.key][0]}</td><td class="${h.sum >= COINS ? 'good' : 'bad'}"><b>${h.sum}닢</b></td></tr>`; }).join('')}</tbody></table></section>
     <section class="card stack"><h2>거꾸로 생각해 보기: 갚는 쪽의 이야기</h2><p>1907년 대구에서 시작된 국채보상운동 때, 대한 제국 사람들은 일본에 진 나랏빚 1,300만 원을 갚으려고 담배를 끊고 반지를 내놓았어요. 나라의 빚은 결국 누가, 어떻게 갚을까요?</p></section>
     <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 결과로 직업을 추천하지는 않아요.</p><div class="chips">${COMPS.map(([id, d]) => `<button data-comp="${id}" aria-pressed="${(S.comp || []).includes(id)}">${d}</button>`).join('')}</div></div>
     <div class="stack"><h2>탐구 기록</h2><label for="ref" class="lead">이자가 높은 채권에는 어떤 까닭이 있었나요? 나라가 빚을 갚지 못하는 때에는 어떤 공통점이 있었는지 적어 보세요. 이름이나 학교는 적지 마세요.</label><textarea id="ref" maxlength="600"></textarea><div class="card"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div><div class="row"><button class="btn" id="again">같은 시대를 다시 여행하기</button><button class="btn sub" id="home">새 여행 떠나기</button></div>`;
  },
};
const lent = h => { const e = ERAS[h.i], a = [0, 1, 2, 3].filter(k => h.put[k]).map(k => `${name(e, k)} ${h.put[k]}닢${h.sold[k] ? ' (중간에 팖)' : ''}`); return h.rest ? [...a, `금고 ${h.rest}닢`] : a; };
const record = () => [`[시간의 은행] ${S.name} · 여행 번호 ${S.code}`, `평균 ${K.avg(S)}닢 (시작 ${COINS}닢)`, ...S.hist.map((h, i) => { const e = ERAS[h.i]; return [`${i + 1}. ${e.y}년 ${e.city}: ${h.sum}닢 (${sg(h.sum - COINS)})`, `  ${lent(h).join(', ')}`, h.key === null ? '' : `  가장 믿은 자료: ${e.clues[h.key][0]}`, h.why ? `  까닭: ${h.why}` : ''].filter(Boolean).join('\n'); }), S.ref ? `돌아보기: ${S.ref}` : '', `PS-BOND|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
function scene() {
  const e = !S ? ERAS[0] : S.ph === 'over' ? ERAS[last().i] : era(); $('#sign').textContent = S && S.ph !== 'over' ? `${S.ph === 'mid' ? e.mid[0] : S.ph === 'end' ? e.end[0] : `${e.y}년`} ${e.city}` : ''; if (!plaza) return;
  const fin = S && (S.ph === 'end' || S.ph === 'over') ? last() : null, mid = S && S.ph === 'mid', all = [0, 1, 2, 3];
  PLAZA.update({ id: e.id, looks: e.who.map(w => w[1]), mood: e.mood, names: S && S.ph !== 'over' ? e.who.map(w => w[0]) : [], time: fin ? 1 : mid ? 0.5 : 0, bad: [0, 1].map(i => !!fin && e.who[i][3][1][1] < 0.7), coins: !S ? [40, 70, 80, 50, 100] : fin ? [...all.map(k => (fin.sold[k] ? 0 : fin.got[k])), fin.rest + all.reduce((a, k) => a + (fin.sold[k] ? fin.got[k] : 0), 0)] : [...all.map(k => (mid ? (S.sold[k] ? 0 : K.worth(S, k, 0)) : S.put[k])), K.rest(S) + (mid ? all.reduce((a, k) => a + (S.sold[k] ? K.worth(S, k, 0) : 0), 0) : 0)] });
}
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); }), go = ph => { S.ph = ph; render(true); };
function redraw(sel) { render(); const e = sel && $(sel); (e && !e.disabled ? e : $('#app')).focus({ preventScroll: true }); }
function render(top) {
  $('#app').innerHTML = VIEWS[S ? S.ph : 'home'](); $('#restart').hidden = !S; save(); scene();
  if (!S) $('#go').onclick = () => { cfg.name = $('#name').value.trim() || '우리 은행'; cfg.rounds = +$('#rounds').value; const c = parseInt($('#code').value.replace(/\D/g, ''), 10); if (c > 0) cfg.code = c; S = K.start(cfg.name, cfg.rounds, cfg.code); render(true); };
  else if (S.ph === 'read') { click('[data-read]', b => { S.read.push(+b.dataset.read); redraw(); }); click('#tolend', () => go('lend')); }
  else if (S.ph === 'lend') { click('[data-p]', b => { const [k, d] = b.dataset.p.split(',').map(Number); if (d > 0 ? K.rest(S) >= STEP : S.put[k] >= STEP) S.put[k] += d * STEP; redraw(`[data-p="${k},${d}"]`); }); click('[data-key]', b => { S.key = +b.dataset.key; redraw(`[data-key="${S.key}"]`); }); $('#why').value = S.why; $('#why').oninput = e => { S.why = e.target.value; save(); }; click('#tomid', () => go('mid')); click('#back', () => go('read')); }
  else if (S.ph === 'mid') { click('[data-sell]', b => { const k = +b.dataset.sell; S.sold[k] = !S.sold[k]; redraw(`[data-sell="${k}"]`); }); click('#toend', () => { K.finish(S); render(true); }); }
  else if (S.ph === 'end') click('#next', () => { K.next(S); render(true); });
  else {
    click('[data-comp]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.comp); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.comp); redraw(`[data-comp="${b.dataset.comp}"]`); });
    $('#ref').value = S.ref || ''; const up = () => { $('#rec').textContent = record(); }; up(); $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
    click('#again', () => { S = K.start(S.name, S.rounds, S.code); render(true); }); click('#home', () => { cfg.code = 1000 + Math.floor(Math.random() * 9000); S = null; render(true); });
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); } first = false;
}
$('#restart').onclick = () => { if (S.ph === 'over' || confirm('지금 여행을 그만두고 처음부터 할까요?')) { S = null; render(true); } };
// 3D를 쓸 수 없는 기기에서도 게임은 그대로 할 수 있다.
window.addEventListener('plaza-ready', () => { try { PLAZA.init($('#plaza')); plaza = true; scene(); } catch (e) { plaza = false; } });
render(true);
})();
