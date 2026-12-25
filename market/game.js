(() => {
const K = MARKET, { NEWS, CARDS, GUESS, COLORS, START, RENT, BONUS, MAX } = K, KEY = 'market-square-v2';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), sg = x => `${x >= 0 ? '+' : '-'}${Math.abs(x)}냥`;
const jong = w => { const c = w.trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? c % 28 > 0 : false; }, ga = w => (jong(w) ? '이' : '가'), eul = w => (jong(w) ? '을' : '를');
const COMPS = [['analysis', '그래프를 읽을 때', '자료 분석'], ['reasoning', '뉴스가 가격에 줄 영향을 따질 때', '논리적 추론'], ['strategy', '값을 정하고 카드를 쓸 때', '전략 수립'], ['civic', '장터 규칙을 투표할 때', '공동체 문제 해결'], ['risk', '더 큰 이득을 노릴지 고민할 때', '위험 판단'], ['communication', '다른 팀을 설득할 때', '의사소통']];
const cfg = { rounds: 6, code: 1000 + Math.floor(Math.random() * 9000), teams: [0, 1, 2, 3].map(i => ({ name: `${COLORS[i]} 팀`, ai: i === 1, on: i < 2 })) };
let S = null, plaza = false, first = true, shown = false;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && ['turn', 'vote', 'result', 'end'].includes(o.ph) && o.teams.length > 1) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };
const T = () => S.teams[S.at], nm = t => `<span class="c${t.c}"><i class="dot"></i>${esc(t.name)}</span>`, last = () => S.hist[S.hist.length - 1], gname = k => (GUESS.find(g => g[0] === k) || [])[1];
const teams = on => `<section class="teams" aria-label="팀 돈">${S.teams.map(t => `<div class="team c${t.c} ${on === t ? 'on' : ''}">${nm(t)}${t.ai ? ' (컴퓨터)' : ''}<b>${t.coin}냥</b><small>${S.ph === 'end' ? '' : K.seller(S, t.c) ? '이번에는 파는 팀' : '이번에는 사는 팀'}</small></div>`).join('')}</section>`;
const paper = e => `<article class="news"><p>${S.r + 1}번째 장날 · ${e.g}</p><h2>${e.t}</h2><p>${e.d}</p></article>`;

// 수요·공급 곡선: 부른 값을 차례로 늘어놓아 계단 모양으로 그린다
function graph(h) {
  const e = NEWS[h.i], tax = h.on && e.rule === 'tax' ? e.at : 0, n = Math.max(h.D.length, h.A.length) + 1, top = Math.max(26, ...h.D.map(x => x.v), ...h.A.slice(0, 20).map(x => x.v + tax)) + 2, X = i => 46 + i * (470 / n), Y = v => 300 - v / top * 280;
  const step = a => a.map((v, i) => `${i ? 'V' : `M${X(0)} `}${i ? Y(v).toFixed(1) : Y(v).toFixed(1)}H${X(i + 1).toFixed(1)}`).join(''), dots = (a, add) => a.map((x, i) => (x.c === undefined ? '' : `<circle cx="${(X(i) + X(i + 1)) / 2}" cy="${Y(x.v + add)}" r="6.5" fill="var(--t${x.c})" stroke="#fff" stroke-width="2"/>`)).join('');
  const dv = h.D.map(x => x.v), av = h.A.map(x => x.v + tax);
  return `<svg class="graph" viewBox="0 0 580 345" role="img" aria-label="시장 가격 ${h.p}냥, 거래량 ${h.q}개"><g stroke="#dbe3dd">${[5, 10, 15, 20, 25].map(v => `<path d="M46 ${Y(v)}H516"/>`).join('')}</g><g font-size="15" fill="#50635d">${[5, 10, 15, 20, 25].map(v => `<text x="38" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<text x="4" y="14">값(냥)</text><text x="516" y="336" text-anchor="end">사고파는 개수</text>${[5, 10, 15, 20].filter(i => i < n).map(i => `<text x="${X(i)}" y="318" text-anchor="middle">${i}</text>`).join('')}</g>
  <path d="${step(h.D0)}" fill="none" stroke="var(--d)" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/><path d="${step(h.A0)}" fill="none" stroke="var(--s)" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/><path d="${step(dv)}" fill="none" stroke="var(--d)" stroke-width="4"/><path d="${step(av)}" fill="none" stroke="var(--s)" stroke-width="4"/>${dots(h.D, 0)}${dots(h.A, tax)}
  <path d="M46 ${Y(h.p)}H${X(h.q)}V300" stroke="#20302c" stroke-width="2.5" stroke-dasharray="7 4" fill="none"/><circle cx="${X(h.q)}" cy="${Y(h.p)}" r="8" fill="#f0c14b" stroke="#20302c" stroke-width="3"/><path d="M46 14V300H516" stroke="#20302c" stroke-width="2.5" fill="none"/><g font-size="17" font-weight="700"><text x="${Math.min(X(dv.length) + 5, 522)}" y="${Y(dv[dv.length - 1]) + 5}" fill="var(--d)">수요</text><text x="${Math.min(X(av.length) + 5, 522)}" y="${Math.max(18, Y(av[av.length - 1]) + 5)}" fill="var(--s)">공급</text></g></svg><p class="lead">굵은 선은 이번 장날, 점선은 뉴스가 없었을 때예요. 색이 있는 점은 팀이 부른 값이에요.${tax ? ' 공급 곡선에는 세금 4냥을 더했어요.' : ''}</p>`;
}
const VIEWS = {
  home: () => `<div class="stack"><h1>값을 부르면 시장이 답한다</h1><p class="lead">팀마다 장날마다 파는 팀과 사는 팀을 번갈아 맡아요. 모두가 부른 값이 모여 수요·공급 곡선이 되고, 두 곡선이 만나는 곳에서 가격이 정해져요.</p></div>
   <div class="two"><section class="card stack"><h2>팀 정하기</h2>${cfg.teams.map((t, i) => `<div class="setup"><span class="c${i}"><i class="dot"></i>${i + 1}</span><input id="n${i}" maxlength="10" aria-label="${i + 1}번 팀 이름" value="${esc(t.name)}"><select id="k${i}" aria-label="${i + 1}번 팀 종류">${i > 1 ? `<option value="off" ${t.on ? '' : 'selected'}>쉬기</option>` : ''}<option value="man" ${t.on && !t.ai ? 'selected' : ''}>사람</option><option value="ai" ${t.on && t.ai ? 'selected' : ''}>컴퓨터</option></select></div>`).join('')}
    <div class="row"><label for="rounds">장날 수</label><select id="rounds">${[4, 6, 8].map(n => `<option ${n === cfg.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select><label for="code">장터 번호</label><input id="code" class="num" inputmode="numeric" maxlength="4" value="${cfg.code}"></div><p class="lead">같은 장터 번호를 넣으면 같은 뉴스가 나와요.</p><button class="btn" id="go">장터 열기</button></section>
   <section class="card stack"><h2>장날은 이렇게 해요</h2><ul><li>뉴스를 읽고 수요와 공급 중 무엇이 움직일지 맞혀요. 맞히면 ${BONUS}냥을 받아요.</li><li>파는 팀은 받고 싶은 가장 낮은 값을, 사는 팀은 낼 수 있는 가장 높은 값을 불러요.</li><li>거래가 되면 모두 같은 시장 가격으로 사고팔아요. 욕심을 너무 부리면 거래를 못 해요.</li><li>장날마다 자릿세 ${RENT}냥을 내요. 돈이 가장 많이 남은 팀이 이겨요.</li><li>어떤 장날에는 가격을 정하거나 세금을 매길지 투표해요.</li></ul></section></div>`,
  turn() {
    const t = T(), e = K.news(S), sell = K.seller(S, t.c), men = S.teams.filter(x => !x.ai).length;
    if (men > 1 && !shown) return `${teams(t)}<section class="card pass"><h1>${nm(t)} 차례</h1><p>팀마다 비밀 정보가 있어요. 다른 팀은 화면에서 눈을 돌려 주세요.</p><button class="btn" id="show">우리 팀만 보기</button></section>`;
    return `${teams(t)}<div class="two"><section class="stack">${paper(e)}<div class="card stack"><h3>무엇이 움직일까요?</h3><div class="chips" role="group" aria-label="예상">${GUESS.map(([k, n]) => `<button data-g="${k}" aria-pressed="${t.guess === k}">${n}</button>`).join('')}</div><label for="memo">그렇게 생각한 이유 (선택)</label><textarea id="memo" maxlength="160"></textarea></div>
      <div class="card stack"><h3>장터 카드</h3><p class="lead">카드는 저마다 한 판에 한 번만 쓸 수 있고, 한 장날에는 한 장만 써요.</p><div class="chips">${CARDS.map(c => { const has = t.cards.includes(c.id); return `<button data-card="${c.id}" aria-pressed="${t.card === c.id}" ${has && !(t.card === 'spy' && c.id !== 'spy') ? '' : 'disabled'}><b>${c.n}</b>${has ? '' : ' (사용함)'}<br>${c.d}</button>`; }).join('')}</div>${t.card === 'spy' ? `<p role="status"><b>마을 사람들만 있다면 가격은 약 ${K.preview(S)}냥이에요.</b></p>` : ''}</div></section>
     <section class="stack"><h2>${nm(t)}: ${e.g} ${sell ? '팔기' : '사기'}</h2><p>${sell ? `만드는 값보다 비싸게 팔면 그 차이가 이득이에요. 얼마 이상이면 팔까요?` : `우리에게 주는 값어치보다 싸게 사면 그 차이가 이득이에요. 얼마까지 낼까요?`}</p><p class="lead">보통 때 ${e.g} 가격은 ${e.p}냥쯤이에요.</p><div class="card">${t.real.map((v, i) => { const loss = sell ? t.bid[i] < v : t.bid[i] > v; return `<div class="unit ${t.off[i] ? 'off' : ''}"><div><h3>${i + 1}번째 ${e.g}</h3><p class="lead">${sell ? '만드는 값' : '우리에게 주는 값어치'} ${v}냥</p>${loss && !t.off[i] ? '<p class="bad">이 값에 거래되면 손해를 볼 수 있어요.</p>' : ''}</div><div class="step"><button data-b="${i},-1" aria-label="${i + 1}번째 값 내리기" ${t.off[i] || t.bid[i] <= 1 ? 'disabled' : ''}>−</button><b>${t.bid[i]}냥</b><button data-b="${i},1" aria-label="${i + 1}번째 값 올리기" ${t.off[i] || t.bid[i] >= MAX ? 'disabled' : ''}>+</button></div><button class="keep" data-off="${i}" aria-pressed="${t.off[i]}">${t.off[i] ? `다시 ${sell ? '내놓기' : '사려고 하기'}` : `이건 ${sell ? '팔지' : '사지'} 않기`}</button></div>`; }).join('')}</div>
      <button class="btn" id="done" ${t.guess ? '' : 'disabled'}>값 정하기 끝</button>${t.guess ? '' : '<p class="lead">무엇이 움직일지 고르면 끝낼 수 있어요.</p>'}</section></div>`;
  },
  vote() {
    const e = K.news(S), men = S.teams.filter(t => !t.ai), ok = men.every(t => S.votes[t.c] !== undefined), rule = { cap: `최고 가격은 ${e.at}냥이에요. 이보다 비싸게 팔 수 없어요.`, floor: `최저 가격은 ${e.at}냥이에요. 이보다 싸게 살 수 없어요.`, tax: `파는 사람이 하나를 팔 때마다 ${e.at}냥을 관아에 내요.` }[e.rule];
    return `${teams()}<div class="two">${paper(e)}<section class="card stack"><h2>장터 규칙 투표</h2><p>${rule}</p><p class="lead">서로 설득한 뒤 투표하세요. 마을 대표도 한 표를 갖고, 절반보다 많아야 새 규칙이 통과돼요.</p>${men.map(t => `<div class="stack"><h3>${nm(t)} (${K.seller(S, t.c) ? '파는 팀' : '사는 팀'})</h3><div class="chips" role="group" aria-label="${esc(t.name)} 투표">${e.vote.map((v, i) => `<button data-v="${t.c},${i}" aria-pressed="${S.votes[t.c] === i}">${v}</button>`).join('')}</div></div>`).join('')}<button class="btn" id="open" ${ok ? '' : 'disabled'}>장터 시작</button></section></div>`;
  },
  result() {
    const h = last(), e = NEWS[h.i], up = ['d+', 's-'].includes(e.ans), diff = h.p - h.p0, used = h.rows.filter(r => r.card && r.card !== 'spy'), idle = h.on && ((e.rule === 'cap' && h.free <= e.at) || (e.rule === 'floor' && h.free >= e.at));
    return `${teams()}<div class="two"><section class="stack"><h2>${e.g} 가격은 ${h.p}냥</h2><p>모두 ${h.q}개가 거래됐어요. 뉴스가 없었다면 ${h.p0}냥에 ${h.q0}개였을 거예요.</p>${h.short > 0 ? `<p class="bad"><b>${h.short}명이 사지 못했어요.</b></p>` : h.short < 0 ? `<p class="bad"><b>${-h.short}개가 팔리지 않고 남았어요.</b></p>` : ''}<div class="card">${graph(h)}</div></section>
     <section class="stack"><h2>왜 이렇게 됐을까요?</h2><div class="card stack">${e.vote ? `<p>투표 결과: <b>${e.vote[h.on ? 1 : 0]}</b> (마을 대표는 ${h.elder ? '찬성' : '반대'})</p>` : ''}<p><b>${gname(e.ans)}.</b> ${idle ? `정한 값이 시장 가격보다 ${e.rule === 'cap' ? '낮지' : '높지'} 않아서 규칙이 있어도 달라진 것이 없어요.` : h.on ? e.why2 : e.why}</p>${used.length ? `<p>${used.map(r => `${esc(S.teams[r.c].name)}${ga(S.teams[r.c].name)} ${r.card === 'ad' ? '소리꾼을 불러 수요가 더 늘었어요' : '수레를 불러 공급이 더 늘었어요'}`).join('. ')}.</p>` : ''}${!h.on && (up ? diff <= 0 : diff >= 0) ? '<p>그런데 이번에는 팀들이 부른 값이나 카드 때문에 가격이 예상대로 움직이지 않았어요.</p>' : ''}</div>
      ${h.rows.map(r => { const t = S.teams[r.c]; return `<div class="card stack"><h3>${nm(t)} <span class="${r.gain + r.hit >= RENT ? 'good' : 'bad'}">${sg(r.gain + r.hit - RENT)}</span></h3><p>${r.deals.length ? `${e.g} ${r.deals.length}개를 ${r.sell ? `팔고 하나에 ${h.get}냥씩 받았어요` : `하나에 ${h.p}냥씩 주고 샀어요`}.` : `${e.g}${eul(e.g)} ${r.sell ? '하나도 팔지' : '하나도 사지'} 못했어요.`} 거래 ${sg(r.gain)}, 자릿세 -${RENT}냥${r.hit ? `, 예상 적중 +${r.hit}냥` : ''}</p><p class="lead">예상: ${gname(r.guess)}</p></div>`; }).join('')}<button class="btn" id="next">${S.r + 1 >= S.rounds ? '마지막 결과 보기' : '다음 장날로'}</button></section></div>`;
  },
  end() {
    const rank = S.teams.slice().sort((a, b) => b.coin - a.coin), tie = rank.filter(t => t.coin === rank[0].coin), who = tie.map(t => esc(t.name)).join(', ');
    return `<div class="stack"><h1>${tie.length > 1 ? `${who} 공동 우승` : `${who}${ga(rank[0].name)} 이겼어요`}</h1><p class="lead">모두 ${START}냥으로 시작했어요.</p></div><div class="two"><section class="card scroll"><table><thead><tr><th>순위</th><th>팀</th><th>남은 돈</th><th>거래한 개수</th><th>예상 적중</th></tr></thead><tbody>${rank.map(t => `<tr><td>${1 + rank.filter(x => x.coin > t.coin).length}</td><td>${nm(t)}</td><td><b>${t.coin}냥</b></td><td>${S.hist.reduce((a, h) => a + h.rows[t.c].deals.length, 0)}개</td><td>${S.hist.filter(h => h.rows[t.c].hit).length}번</td></tr>`).join('')}</tbody></table></section><section class="card scroll"><table><thead><tr><th>물건</th><th>무슨 일이 있었나</th><th>가격</th><th>거래량</th></tr></thead><tbody>${S.hist.map(h => { const e = NEWS[h.i]; return `<tr><td>${e.g}</td><td>${gname(e.ans)}${e.vote ? `, ${e.vote[+h.on]}` : ''}</td><td>${h.p0} → ${h.p}냥</td><td>${h.q0} → ${h.q}개</td></tr>`; }).join('')}</tbody></table></section></div>
     <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 번 돈으로 직업을 추천하지는 않아요.</p><div class="chips">${COMPS.map(([id, d]) => `<button data-comp="${id}" aria-pressed="${(S.comp || []).includes(id)}">${d}</button>`).join('')}</div></div>
     <div class="stack"><h2>탐구 기록</h2><label for="ref" class="lead">가격은 누가 정했나요? 우리 팀이 부른 값이 가격에 어떤 영향을 주었는지, 투표 결과는 누구에게 좋았는지 적어 보세요. 이름이나 학교는 적지 마세요.</label><textarea id="ref" maxlength="600"></textarea><div class="card"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div><div class="row"><button class="btn" id="again">같은 장터에서 다시 하기</button><button class="btn sub" id="home">팀 다시 정하기</button></div>`;
  },
};
function record() {
  return [`[수요와 공급 장터] 장터 번호 ${S.code} · 장날 ${S.rounds}번`, S.teams.slice().sort((a, b) => b.coin - a.coin).map(t => `${t.name} ${t.coin}냥`).join(', '), ...S.hist.map((h, i) => { const e = NEWS[h.i]; return [`${i + 1}. ${e.t} (${gname(e.ans)}${e.vote ? `, ${e.vote[+h.on]}` : ''}): ${h.p0}냥 → ${h.p}냥, ${h.q0}개 → ${h.q}개`, ...h.rows.filter(r => !S.teams[r.c].ai).map(r => `  ${S.teams[r.c].name}: 예상 "${gname(r.guess)}", ${r.sell ? '팔기' : '사기'} ${r.deals.length}개, ${sg(r.gain + r.hit - RENT)}${r.memo ? ` · ${r.memo}` : ''}`)].join('\n'); }), S.ref ? `돌아보기: ${S.ref}` : '', `PS-MARKET|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
}
function scene() {
  const h = S && (S.ph === 'result' || S.ph === 'end') ? last() : null, e = S ? K.news(S) : null;
  $('#sign').textContent = !S ? '' : h ? `${e.g} 가격 ${h.p}냥 · ${h.q}개 거래` : `${e.g} 장날 · 보통 ${e.p}냥`;
  if (!plaza) return;
  const n = x => Math.max(3, Math.min(24, x)), f = S ? K.folk(S) : null;
  PLAZA.update(!S ? { g: '감', crowd: 15, stock: 16, happy: 5, teams: [3, 4, 2, 4], mood: 'fall' } : { g: e.g, mood: e.mood, crowd: n(h ? h.D.filter(x => x.v >= h.p).length + 3 : f.D.filter(x => x.v >= e.p).length * 2), stock: h ? Math.min(24, h.A.filter(x => x.v <= h.get).length) : n(f.A.filter(x => x.v <= e.p).length * 2), happy: h ? h.q : 0, teams: S.teams.map(t => (K.seller(S, t.c) ? (h ? h.rows[t.c].off : t.off).filter(o => !o).length : h ? h.rows[t.c].deals.length : 0)) });
}
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); });
function redraw(sel) { render(); const e = sel && $(sel); if (e && !e.disabled) e.focus({ preventScroll: true }); }
function flow() { // 컴퓨터 팀 차례는 자동으로 넘긴다
  shown = false; while (S.at < S.teams.length && T().ai) { K.ai(S, T()); S.at++; }
  if (S.at >= S.teams.length) { if (K.news(S).vote && S.teams.some(t => !t.ai)) S.ph = 'vote'; else open(); } render(true);
}
function open() { if (K.news(S).vote) S.teams.filter(t => t.ai).forEach(t => { S.votes[t.c] = K.aiVote(S, t); }); K.resolve(S); }
function render(top) {
  $('#app').innerHTML = VIEWS[S ? S.ph : 'home'](); $('#restart').hidden = !S; save(); scene();
  if (!S) $('#go').onclick = () => { cfg.teams.forEach((t, i) => { const k = $(`#k${i}`).value; t.name = $(`#n${i}`).value.trim() || `${COLORS[i]} 팀`; t.on = k !== 'off'; t.ai = k === 'ai'; }); cfg.rounds = +$('#rounds').value; const c = parseInt($('#code').value.replace(/\D/g, ''), 10); if (c > 0) cfg.code = c; S = K.start(cfg.teams.filter(t => t.on), cfg.rounds, cfg.code); flow(); };
  else if (S.ph === 'turn') {
    const t = T(); click('#show', () => { shown = true; render(true); });
    if ($('#memo')) { $('#memo').value = t.memo; $('#memo').oninput = e => { t.memo = e.target.value; save(); }; }
    click('[data-g]', b => { t.guess = b.dataset.g; redraw(`[data-g="${t.guess}"]`); });
    click('[data-card]', b => { const c = b.dataset.card; if (t.card === 'spy') return; t.card = t.card === c ? null : c; redraw(`[data-card="${c}"]`); });
    click('[data-b]', b => { const [i, d] = b.dataset.b.split(',').map(Number); t.bid[i] = Math.max(1, Math.min(MAX, t.bid[i] + d)); redraw(`[data-b="${i},${d}"]`); });
    click('[data-off]', b => { const i = +b.dataset.off; t.off[i] = !t.off[i]; redraw(`[data-off="${i}"]`); }); click('#done', () => { S.at++; flow(); });
  } else if (S.ph === 'vote') { click('[data-v]', b => { const [c, v] = b.dataset.v.split(',').map(Number); S.votes[c] = v; redraw(`[data-v="${c},${v}"]`); }); click('#open', () => { open(); render(true); }); }
  else if (S.ph === 'result') click('#next', () => { K.next(S); S.ph === 'end' ? render(true) : flow(); });
  else {
    click('[data-comp]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.comp); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.comp); redraw(`[data-comp="${b.dataset.comp}"]`); });
    $('#ref').value = S.ref || ''; const up = () => { $('#rec').textContent = record(); }; up(); $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
    click('#again', () => { S = K.start(S.teams.map(t => ({ name: t.name, ai: t.ai })), S.rounds, S.code); flow(); }); click('#home', () => { S = null; render(true); });
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); } first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || confirm('지금 판을 그만두고 처음부터 할까요?')) { S = null; render(true); } };
// 3D를 쓸 수 없는 기기에서도 게임은 그대로 할 수 있다.
window.addEventListener('plaza-ready', () => { try { PLAZA.init($('#plaza')); plaza = true; scene(); } catch (e) { plaza = false; } });
render(true);
})();
