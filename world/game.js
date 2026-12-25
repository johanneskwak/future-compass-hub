(() => {
const W = WORLD, { LANDS, EVENTS, DICE, COLORS, START, ACTS, LOT, INS, BONUS } = W, KEY = 'world-invest-v2';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], L = id => LANDS.find(l => l.id === id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), won = x => `${Math.round(x).toLocaleString('ko-KR')}만`, sg = x => `${x >= 0 ? '+' : '-'}${Math.abs(x).toFixed(1)}%`, cls = x => (x >= 0 ? 'up' : 'down'), dw = x => `${x >= 0 ? '+' : '-'}${won(Math.abs(x))}`;
const ga = w => { const c = w.trim().slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? (c % 28 ? '이' : '가') : '이(가)'; };
const COMPS = [['analysis', '뉴스와 숫자를 살필 때', '자료 분석'], ['strategy', '어느 나라에 넣을지 정할 때', '전략 수립'], ['risk', '환율 보험을 고민할 때', '위험 판단'], ['negotiation', '다른 팀과 거래할 때', '협상'], ['civic', '국제 회의에서 투표할 때', '공동체 문제 해결'], ['reasoning', '나라 사이의 영향을 따질 때', '논리적 추론']];
const cfg = { rounds: 6, code: 1000 + Math.floor(Math.random() * 9000), teams: [0, 1, 2, 3].map(i => ({ name: `${COLORS[i]} 팀`, ai: i === 1, on: i < 2 })) };
let S = null, globe = false, pick = null, first = true, msg = '', offer = null, D = null;
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && ['turn', 'deal', 'result', 'end'].includes(o.ph) && o.teams.length > 1) S = o; } catch (e) { /* 새로 시작 */ }
const save = () => { try { S ? localStorage.setItem(KEY, JSON.stringify(S)) : localStorage.removeItem(KEY); } catch (e) { /* 저장 없이 진행 */ } };
const T = () => S.teams[W.order(S)[S.at]], nm = t => `<span class="c${t.c}"><i class="dot"></i>${esc(t.name)}</span>`;

// 뉴스 장면 그림
const SKY = { clear: ['#7cc7e6', '#e3f6f4'], dawn: ['#f59e7f', '#ffe1b5'], dusk: ['#5b4a8f', '#f59a73'], night: ['#121d45', '#3d5da0'], fog: ['#a3b7c0', '#e6eceb'], rain: ['#5b7890', '#b3c8d0'], storm: ['#2f3c59', '#7d91a8'] };
const sea = c => `<path d="M0 132q30-10 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0V170H0z" fill="${c}"/>`, ship = (x, y, s, a) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50 0H52L38 20H-38z" fill="${a}"/><path d="M-42-22h16V0h-16z" fill="#fff"/><path d="M-20-14H0V0h-20z" fill="#f2bd3a"/><path d="M3-14h20V0H3z" fill="#2f8fa0"/><path d="M-8-28h20v13H-8z" fill="#5b8f5a"/></g>`;
const bank = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-52-46 0-78l52 32z" fill="#fff"/><path d="M-46-42h92v8h-92zM-52 2H52v10H-52z" fill="#fff"/><path d="M-38-34h12V2h-12zM-14-34h12V2h-12zM10-34h12V2H10zM32-34h12V2H32z" fill="#dfe7fb"/></g>`, arrow = (x, y, up, c) => `<path transform="translate(${x} ${y}) scale(1 ${up ? 1 : -1})" d="M-12 40V0h-16L0-36 28 0H12v40z" fill="${c}"/>`, sunny = '<circle cx="410" cy="42" r="24" fill="#fff3c4"/>', coin = (x, y, r, t, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#1c2747" stroke-width="4"/><text x="${x}" y="${y + r * .36}" text-anchor="middle" font-size="${r}" font-weight="700" fill="#1c2747">${t}</text>`, desk = '<path d="M60 136q180-46 360 0v34H60z" fill="#8a5a3c"/>', head = (x, y, c, s) => `<circle cx="${x}" cy="${y}" r="15" fill="${s}"/><path d="M${x - 24} ${y + 46}q0-30 24-30t24 30z" fill="${c}"/>`;
const ART = {
  rateup: bank(200, 132) + arrow(310, 82, 1, '#ffd45e') + '<path d="M0 144h480v26H0z" fill="#33305e"/>', ratedown: sunny + bank(200, 132) + arrow(310, 82, 0, '#2f6fe0') + '<path d="M0 144h480v26H0z" fill="#b8604b"/>',
  oilcut: '<path d="M0 124q120-34 240 0t240-6v52H0z" fill="#d99a55"/><path d="M130 136 160 34l30 102M142 96h36M150 64h20" stroke="#1c2747" stroke-width="7" fill="none"/><path d="M280 84h62v52h-62zM352 98h50v38h-50z" fill="#c4502f"/>' + arrow(236, 78, 0, '#fff3c4'),
  green: sunny + '<path d="M0 130q120-24 240 0t240 0v40H0z" fill="#5fae6b"/>' + [90, 200, 310].map(x => `<path d="M${x} 82h84l-18 48h-84z" fill="#24407f" stroke="#fff" stroke-width="4"/><path d="M${x + 28} 82l-18 48M${x + 56} 82l-18 48M${x - 9} 106h84" stroke="#fff" stroke-width="2.5"/>`).join(''),
  tariff: sea('#2b4a68') + ship(110, 118, 1, '#c4502f') + ship(372, 118, 1, '#2459bd') + '<path d="M226 40h28v104h-28z" fill="#f2bd3a"/><path d="M226 58l28-14v16l-28 14zM226 92l28-14v16l-28 14zM226 126l28-14v16l-28 14z" fill="#1c2747"/>',
  drought: '<circle cx="380" cy="50" r="32" fill="#ffd45e"/><path d="M0 112h480v58H0z" fill="#b97b45"/><path d="M60 112l24 26-16 32M170 112l-12 30 30 28M290 112l22 24-14 34M400 112l-16 30 24 28" stroke="#6b4022" stroke-width="5" fill="none"/>' + [120, 230, 330].map(x => `<path d="M${x} 114V72M${x} 92l-14-14M${x} 84l14-12" stroke="#7a5a2a" stroke-width="5"/>`).join(''),
  virus: `<circle cx="150" cy="82" r="34" fill="#5b8f5a"/><path d="M150 32v100M100 82h100M115 47l70 70M185 47l-70 70" stroke="#5b8f5a" stroke-width="9" stroke-linecap="round"/><circle cx="140" cy="74" r="7" fill="#dff0d0"/><circle cx="162" cy="92" r="5" fill="#dff0d0"/><path d="M300 34h44v92a22 22 0 0 1-44 0z" fill="#fff" stroke="#24407f" stroke-width="5"/><path d="M303 82h38v44a19 19 0 0 1-38 0z" fill="#2f8fa0"/><path d="M294 24h56v14h-56z" fill="#24407f"/>`,
  ai: [70, 160, 250, 340].map((x, i) => `<path d="M${x} 34h70v112h-70z" fill="#24407f"/>${[0, 1, 2, 3].map(j => `<path d="M${x + 9} ${44 + j * 25}h52v15H${x + 9}z" fill="#101a3a"/><circle cx="${x + 18}" cy="${51 + j * 25}" r="3.5" fill="${(i + j) % 2 ? '#5fe3ff' : '#ffd45e'}"/><path d="M${x + 28} ${51 + j * 25}h26" stroke="#5fe3ff" stroke-width="3"/>`).join('')}`).join('') + '<path d="M0 146h480v24H0z" fill="#0d1534"/>',
  climate: '<circle cx="240" cy="62" r="42" fill="#2aa3b8"/><path d="M212 40q18-16 34-4-4 18-20 20-4 16-16 6zM250 66q22-8 26 8-10 22-24 18-10-14-2-26z" fill="#6fbf73"/>' + desk + head(120, 88, '#c4502f', '#e9b98f') + head(180, 104, '#24407f', '#c98f63') + head(300, 104, '#5b8f5a', '#f1c9a5') + head(360, 88, '#f2bd3a', '#8a5a3c'),
  travel: sea('#2aa3b8') + '<path d="M300 128q60-34 130 0z" fill="#f5dfa8"/><path d="M362 114q-6-30 4-54" stroke="#8a5a3c" stroke-width="7" fill="none"/><path d="M366 60q-30-14-44 8 24-6 44-8 30-14 44 8-24-6-44-8-8-28-30-24 20 8 30 24 8-28 30-24-20 8-30 24" fill="#3f9a57"/><path d="M70 80l120-26q20-2 18 8t-20 12l-34 8-46 40-14 4 24-38-32 8-14 14-10 2 4-20z" fill="#fff"/>',
  wondown: coin(150, 96, 36, '원', '#ffd45e') + arrow(212, 100, 0, '#24407f') + coin(320, 72, 44, '아르', '#9fd6b4') + arrow(394, 76, 1, '#c2331f'), wonup: coin(160, 72, 44, '원', '#ffd45e') + arrow(232, 76, 1, '#c2331f') + coin(330, 98, 36, '아르', '#9fd6b4') + arrow(394, 100, 0, '#24407f'),
  bubble: [60, 130, 200, 270].map((x, i) => `<path d="M${x} ${70 + i * 14}h56v${100 - i * 14}h-56z" fill="${['#c4502f', '#8a5f7d', '#24407f', '#5b6f8f'][i]}"/>${[0, 1, 2].map(j => `<path d="M${x + 10} ${82 + i * 14 + j * 24}h12v12h-12zM${x + 34} ${82 + i * 14 + j * 24}h12v12h-12z" fill="#e6eceb"/>`).join('')}`).join('') + '<circle cx="384" cy="70" r="38" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="22 12"/><path d="M384 14v-10M440 70h12M424 30l8-8M424 110l8 8M344 110l-8 8" stroke="#fff" stroke-width="5"/>',
  canal: sunny + '<path d="M0 96q90-30 190-8l50 82H0zM480 92q-90-30-170-6l-30 84h200z" fill="#8cc063"/><path d="M190 88h120l-30 82h-40z" fill="#2aa3b8"/>' + ship(250, 112, .7, '#c4502f'),
};
const art = e => { const [a, b] = SKY[e.mood]; return `<svg viewBox="0 0 480 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path fill="url(#sky)" d="M0 0h480v170H0z"/>${ART[e.id]}${['rain', 'storm'].includes(e.mood) ? `<path d="${[20, 80, 150, 215, 280, 350, 420, 460].map((x, i) => `M${x} ${8 + i % 3 * 22}l-7 24`).join('')}" stroke="#fff" stroke-width="2.5" opacity=".6"/>` : ''}</svg>`; };
const news = e => `<article class="news">${art(e)}<div><h2>${e.t}</h2><p>${e.d}</p><p class="q">${e.q}</p></div></article>`;
const teams = on => `<section class="teams" aria-label="팀 자산">${S.teams.map(t => `<div class="team c${t.c} ${on === t ? 'on' : ''}">${nm(t)}${t.ai ? ' (컴퓨터)' : ''}<b style="display:block">${won(W.worth(S, t))}</b><span class="sub">현금 ${won(t.cash)}</span></div>`).join('')}</section>`;
const said = x => `${{ buy: `${L(x.id)?.n} ${x.n}개 사기`, sell: `${L(x.id)?.n} ${x.n}개 팔기`, ins: `${L(x.id)?.n} 환율 보험`, deal: '다른 팀과 거래' }[x.k]}`;
const did = t => t.log.filter(x => x.r === S.r).map(said).join(' · ') || '지켜보기';

const VIEWS = {
  home: () => `<div class="stack"><h1>세계 뉴스를 읽고 투자하라</h1><p class="lead">팀마다 ${won(START)} 원으로 여섯 나라에 투자해요. 주가뿐 아니라 환율도 움직여요. 마지막에 원화로 센 자산이 가장 많은 팀이 이겨요.</p></div>
   <div class="two"><section class="card stack"><h2>팀 정하기</h2>${cfg.teams.map((t, i) => `<div class="setup"><span class="c${i}"><i class="dot"></i>${i + 1}</span><input id="n${i}" maxlength="10" aria-label="${i + 1}번 팀 이름" value="${esc(t.name)}"><select id="k${i}" aria-label="${i + 1}번 팀 종류">${i > 1 ? `<option value="off" ${t.on ? '' : 'selected'}>쉬기</option>` : ''}<option value="man" ${t.on && !t.ai ? 'selected' : ''}>사람</option><option value="ai" ${t.on && t.ai ? 'selected' : ''}>컴퓨터</option></select></div>`).join('')}
     <div class="row"><label for="rounds">몇 라운드?</label><select id="rounds">${[4, 6, 8].map(n => `<option ${n === cfg.rounds ? 'selected' : ''}>${n}</option>`).join('')}</select><label for="code">세계 번호</label><input id="code" class="num" inputmode="numeric" maxlength="4" value="${cfg.code}"></div><p class="lead">같은 세계 번호를 넣으면 같은 뉴스가 나와요. 여러 모둠의 결과를 비교할 때 맞춰 보세요.</p><button class="btn" id="go">게임 시작</button></section>
   <section class="card stack"><h2>한 라운드는 이렇게 해요</h2><ul><li>뉴스를 읽고 팀마다 ${ACTS}번씩 행동해요. 사기, 팔기, 환율 보험 중에서 골라요. 사고팔 때마다 수수료 1%를 내요.</li><li>나라마다 살 수 있는 투자권 수가 정해져 있어요. 다 팔리면 다른 팀과 협상해야 해요.</li><li>국제 회의가 열리면 투표로 결과를 바꿀 수 있어요.</li><li>라운드가 끝나면 주가와 환율이 바뀌고 배당을 받아요.</li></ul><h3>환율이 왜 중요할까요?</h3><p>코랄리아 주가가 10% 올라도 코랄리아 돈의 값이 10% 떨어지면, 원화로는 이익이 없어요. 환율 보험을 들면 그 라운드에 돈값이 떨어져 생긴 손해를 돌려받아요.</p></section></div>`,
  turn() {
    const t = T(), e = W.event(S), done = W.order(S).slice(0, S.at).map(i => `<li>${esc(S.teams[i].name)}: ${did(S.teams[i])}</li>`);
    return `${teams(t)}<div class="two"><section class="stack">${news(e)}${done.length ? `<div class="card"><h3>앞선 팀이 한 일</h3><ul>${done.join('')}</ul></div>` : ''}
      <div class="card stack"><h3>가장 많이 오를 나라는?</h3><p class="lead">원화로 셌을 때 가장 많이 오를 나라를 맞히면 ${won(BONUS)}을 받아요.</p><div class="chips" role="group" aria-label="예상">${LANDS.map(l => `<button data-guess="${l.id}" aria-pressed="${t.guess === l.id}">${l.n}</button>`).join('')}</div><label for="memo">그렇게 생각한 이유 (선택)</label><textarea id="memo" maxlength="160"></textarea></div></section>
     <section class="stack"><h2>${nm(t)} 차례</h2><p role="status">행동 ${t.acts}번 남음 · 현금 ${won(t.cash)}${msg ? ` · ${msg}` : ''}</p><div class="card">${LANDS.map(l => { const c = W.cost(S, l.id), left = W.left(S, l.id), f = t.ins.includes(l.id); return `<div class="land ${pick === l.id ? 'pick' : ''}" id="l-${l.id}"><div><h3>${l.n} <span class="lead">${l.tag}</span></h3><p>${l.d}</p><p class="nums"><b>1개 ${won(c)}</b> · 주가 ${S.price[l.id].toFixed(0)}${l.id === 'nuri' ? '' : ` · ${l.m} 환율 ${S.rate[l.id].toFixed(0)}`} · 우리 팀 ${t.own[l.id]}개 · 남은 투자권 ${left}개</p></div>
      <div class="acts" role="group" aria-label="${l.n}">${[1, LOT].map(n => `<button data-t="${l.id},${n}" ${t.acts && left >= n && t.cash >= c * n * 1.01 ? '' : 'disabled'}>${n}개 사기</button>`).join('')}${[1, LOT].map(n => `<button data-t="${l.id},${-n}" ${t.acts && t.own[l.id] >= n ? '' : 'disabled'}>${n}개 팔기</button>`).join('')}${l.id === 'nuri' ? '' : `<button data-ins="${l.id}" ${t.acts && t.own[l.id] && t.cash >= INS && !f ? '' : 'disabled'}>${f ? '보험 들었음' : `환율 보험 ${INS}만`}</button>`}</div></div>`; }).join('')}</div>
      <button class="btn" id="done" ${t.guess ? '' : 'disabled'}>차례 마치기</button>${t.guess ? '' : '<p class="lead">가장 많이 오를 나라를 고르면 차례를 마칠 수 있어요.</p>'}</section></div>`;
  },
  deal() {
    const e = W.event(S), men = S.teams.filter(t => !t.ai);
    const side = (k, t, h) => `<fieldset><legend>${h}</legend><label for="${k}id">나라 투자권</label><select id="${k}id">${LANDS.map(l => `<option value="${l.id}" ${D[k].id === l.id ? 'selected' : ''}>${l.n} (${t.own[l.id]}개 있음)</option>`).join('')}</select><label for="${k}n">개수</label><input class="num" id="${k}n" type="number" min="0" max="${t.own[D[k].id]}" value="${D[k].n}"><label for="${k}c">현금 (만 원)</label><input class="num" id="${k}c" type="number" min="0" value="${D[k].cash}"></fieldset>`;
    const ready = !e.vote || men.every(t => S.votes[t.c] !== undefined);
    return `${teams()}<div class="two"><section class="stack">${news(e)}<div class="card"><h3>이번 라운드에 한 일</h3><ul>${S.teams.map(t => `<li>${esc(t.name)}: ${did(t)}</li>`).join('')}</ul></div></section><section class="stack">
      ${e.vote ? `<div class="card stack"><h2>국제 회의 투표</h2><p class="lead">절반보다 많은 팀이 찬성해야 "${e.vote[1]}"가 통과돼요.</p>${men.map(t => `<div class="stack"><h3>${nm(t)}</h3><div class="chips" role="group" aria-label="${esc(t.name)} 투표">${e.vote.map((v, i) => `<button data-v="${t.c},${i}" aria-pressed="${S.votes[t.c] === i}">${v}</button>`).join('')}</div></div>`).join('')}${S.teams.some(t => t.ai) ? '<p class="lead">컴퓨터 팀은 가진 투자권에 유리한 쪽에 투표해요.</p>' : ''}</div>` : ''}
      ${men.length ? `<div class="card stack"><h2>팀끼리 거래하기</h2><p class="lead">거래는 하지 않아도 돼요.${e.vote ? ' 투표를 두고 협상해도 좋아요.' : ''}</p>${offer ? `<p>${nm(S.teams[D.a])} → ${nm(S.teams[D.b])}</p><p><b>${offer}</b></p><p>${esc(S.teams[D.b].name)}${ga(S.teams[D.b].name)} 결정해 주세요.</p><div class="row"><button class="btn" id="yes">받아들이기</button><button class="btn sub" id="no">거절하기</button></div>` : `<div class="row"><label for="da">제안하는 팀</label><select id="da">${men.map(t => `<option value="${t.c}" ${D.a === t.c ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select><label for="db">받는 팀</label><select id="db">${S.teams.filter(t => t.c !== D.a).map(t => `<option value="${t.c}" ${D.b === t.c ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div><div class="deal">${side('give', S.teams[D.a], '줄 것')}${side('take', S.teams[D.b], '받을 것')}</div><button class="btn sub" id="ask">제안하기</button>`}<p role="status">${msg}</p></div>` : ''}
      <button class="btn" id="open" ${ready && !offer ? '' : 'disabled'}>결과 보기</button>${ready ? '' : '<p class="lead">모든 팀이 투표하면 결과를 볼 수 있어요.</p>'}</section></div>`;
  },
  result() {
    const h = S.hist[S.hist.length - 1], e = EVENTS[h.i], dc = DICE[h.d];
    return `${teams()}<div class="two"><section class="stack"><h2>${S.r + 1}라운드 결과</h2><div class="card stack">${e.vote ? `<p>투표 결과: <b>${e.vote[h.second ? 1 : 0]}</b></p>` : ''}<h3>${dc.n}</h3><p>${h.second ? e.why2 : e.why}</p>${dc.id === 'priced' ? '<p>그런데 많은 투자자가 이미 예상하고 미리 사고팔았어요. 막상 일이 일어나자 값이 조금 반대로 움직였어요.</p>' : ''}<p class="lead">뉴스와 관계없이 오르내린 부분도 있어요.</p></div>
      <div class="card scroll"><table><thead><tr><th>나라</th><th>주가</th><th>돈값</th><th>원화로 세면</th></tr></thead><tbody>${LANDS.map(l => { const c = h.ch[l.id]; return `<tr><td>${l.n}${h.best === l.id ? ' (가장 많이 오름)' : ''}</td><td class="${cls(c.p)}">${sg(c.p)}</td><td class="${l.id === 'nuri' ? '' : cls(c.r)}">${l.id === 'nuri' ? '그대로' : sg(c.r)}</td><td class="${cls(c.t)}"><b>${sg(c.t)}</b></td></tr>`; }).join('')}</tbody></table></div></section>
     <section class="stack"><h2>팀별 결과</h2>${h.rows.map(r => { const t = S.teams[r.c]; return `<div class="card stack"><h3>${nm(t)} <span class="${cls(r.d)}">${dw(r.d)}</span></h3><p>환율로 ${dw(r.fx)} · 배당 ${won(r.div)}${r.top ? ` · 최대 투자자 보너스 ${won(r.top)}` : ''}${r.ins ? ` · 환율 보험금 ${won(r.ins)}` : ''}</p><p>${L(r.guess).n}${ga(L(r.guess).n)} 가장 많이 오를 거라고 예상했어요. ${r.hit ? `맞혀서 ${won(r.hit)}을 받았어요.` : '이번에는 빗나갔어요.'}</p></div>`; }).join('')}<button class="btn" id="next">${S.r + 1 >= S.rounds ? '마지막 결과 보기' : '다음 라운드로'}</button></section></div>`;
  },
  end() {
    const rank = S.teams.slice().sort((a, b) => W.worth(S, b) - W.worth(S, a)), top = rank[0], hits = t => S.hist.filter(h => h.rows[t.c].hit).length;
    return `<div class="stack"><h1>${esc(top.name)}${ga(top.name)} 이겼어요</h1><p class="lead">${S.rounds}라운드 뒤의 자산을 모두 원화로 바꿔 셌어요.</p></div><div class="two"><section class="card scroll"><table><thead><tr><th>순위</th><th>팀</th><th>자산</th><th>환율 효과</th><th>예상 적중</th></tr></thead><tbody>${rank.map((t, i) => `<tr><td>${i + 1}</td><td>${nm(t)}</td><td><b>${won(W.worth(S, t))}</b></td><td class="${cls(t.fx)}">${dw(t.fx)}</td><td>${hits(t)}번</td></tr>`).join('')}</tbody></table></section><section class="card">${chart()}</section></div>
     <div class="card scroll"><h2>세계에 있었던 일</h2><table><thead><tr><th></th><th>뉴스</th><th>충격</th><th>가장 많이 오른 나라</th></tr></thead><tbody>${S.hist.map((h, i) => `<tr><td>${i + 1}</td><td>${EVENTS[h.i].t}${EVENTS[h.i].vote ? ` (${EVENTS[h.i].vote[h.second ? 1 : 0]})` : ''}</td><td>${DICE[h.d].n}</td><td>${L(h.best).n} ${sg(h.ch[h.best].t)}</td></tr>`).join('')}</tbody></table></div>
     <div class="stack"><h2>어떤 활동이 재미있었나요?</h2><p class="lead">3개까지 고르세요. 투자 성적으로 직업을 추천하지는 않아요.</p><div class="chips">${COMPS.map(([id, d]) => `<button data-comp="${id}" aria-pressed="${(S.comp || []).includes(id)}">${d}</button>`).join('')}</div></div>
     <div class="stack"><h2>탐구 기록</h2><label for="ref" class="lead">주가는 올랐는데 환율 때문에 손해를 본 때가 있었나요? 경제 뉴스 하나가 결과를 바꾼 장면을 적어 보세요. 이름이나 학교는 적지 마세요.</label><textarea id="ref" maxlength="600"></textarea><div class="card"><pre id="rec"></pre></div><div class="row"><button class="btn" id="copy">기록 복사</button><span id="cmsg" role="status"></span></div></div><div class="row"><button class="btn" id="again">같은 세계에서 다시 하기</button><button class="btn sub" id="home">팀 다시 정하기</button></div>`;
  },
};
function chart() {
  const all = S.teams.flatMap(t => t.path), lo = Math.min(...all) - 20, hi = Math.max(...all) + 20, X = i => 60 + i * (400 / S.rounds), Y = v => 14 + (hi - v) / (hi - lo) * 200, ends = S.teams.map(t => ({ t, y: Y(t.path[t.path.length - 1]) })).sort((a, b) => a.y - b.y);
  ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 20); });
  return `<svg class="chart" viewBox="0 0 580 270" role="img" aria-label="라운드별 팀 자산"><path d="M60 ${Y(START)}H460" stroke="#c3d0d8" stroke-width="2" stroke-dasharray="6 5"/><text x="4" y="${Y(START) + 6}" font-size="16" fill="#4c5877">${START}만</text>${S.teams.map(t => `<path d="${t.path.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}" stroke="var(--t${t.c})" stroke-width="4.5" fill="none" stroke-linejoin="round"/>`).join('')}${ends.map(e => `<text x="470" y="${e.y + 5}" font-size="16" font-weight="700" fill="var(--t${e.t.c})">${esc(e.t.name)}</text>`).join('')}${S.hist.map((_, i) => `<text x="${X(i + 1)}" y="258" text-anchor="middle" font-size="16" fill="#4c5877">${i + 1}</text>`).join('')}</svg>`;
}
function record() {
  const rank = S.teams.slice().sort((a, b) => W.worth(S, b) - W.worth(S, a));
  return [`[글로벌 모의투자] 세계 번호 ${S.code} · ${S.rounds}라운드`, ...rank.map((t, i) => `${i + 1}위 ${t.name} ${won(W.worth(S, t))} (환율 효과 ${dw(t.fx)})`), ...S.hist.map((h, i) => [`${i + 1}라운드 ${EVENTS[h.i].t} → ${L(h.best).n} ${sg(h.ch[h.best].t)}`, ...h.rows.filter(r => !S.teams[r.c].ai).map(r => `  ${S.teams[r.c].name}: 예상 ${L(r.guess).n}, ${dw(r.d)}${r.memo ? ` · ${r.memo}` : ''}`)].join('\n')), S.ref ? `돌아보기: ${S.ref}` : '', `PS-WORLD|C:${(S.comp || []).join(',') || '-'}|O:-`].filter(Boolean).join('\n');
}
function scene() {
  if (!globe) return;
  const h = S && S.ph !== 'turn' && S.ph !== 'deal' ? S.hist[S.hist.length - 1] : null, text = {}, ring = {};
  LANDS.forEach(l => { const c = h && h.ch[l.id].t; text[l.id] = `<b>${l.n}</b>${S ? `<br>${won(W.cost(S, l.id))}${h ? ` <span class="${cls(c)}">${c >= 0 ? '▲' : '▼'}${Math.abs(c).toFixed(1)}</span>` : ''}` : `<br>${l.tag}`}`; if (h && Math.abs(c) > 2) ring[l.id] = c > 0 ? '#ff6a4d' : '#3f8cff'; else if (pick === l.id) ring[l.id] = '#ffd45e'; });
  GLOBE.update({ own: S ? S.teams.map(t => t.own) : [{ arkan: 5, nuri: 4, verd: 2 }, { sola: 5, mirko: 3 }, { coral: 4, nuri: 2 }, { mirko: 5, arkan: 3 }], text, ring }); GLOBE.mood(S ? W.event(S).mood : 'clear');
}
const click = (s, f) => $$(s).forEach(b => { b.onclick = () => f(b); });
function redraw(sel) { render(); const e = sel && $(sel); if (e && !e.disabled) e.focus({ preventScroll: true }); }
function flow() { // 컴퓨터 팀 차례는 자동으로 넘긴다
  while (S.ph === 'turn' && S.at < S.teams.length && T().ai) { W.ai(S, T()); S.at++; }
  if (S.ph === 'turn' && S.at >= S.teams.length) { S.ph = 'deal'; newDeal(); }
  render(true);
}
function newDeal() { const a = S.teams.find(t => !t.ai), b = S.teams.find(t => t !== a); D = { a: a ? a.c : 0, b: b.c, give: { id: 'nuri', n: 0, cash: 0 }, take: { id: 'nuri', n: 0, cash: 0 } }; offer = null; }
function begin() { S = W.start(cfg.teams.filter(t => t.on), cfg.rounds, cfg.code); msg = ''; pick = null; flow(); }
function render(top) {
  if (S && S.ph === 'deal' && !D) newDeal();
  $('#app').innerHTML = VIEWS[S ? S.ph : 'home'](); $('#restart').hidden = !S; save(); scene();
  if (!S) {
    const read = () => { cfg.teams.forEach((t, i) => { const k = $(`#k${i}`).value; t.name = $(`#n${i}`).value.trim() || `${COLORS[i]} 팀`; t.on = k !== 'off'; t.ai = k === 'ai'; }); cfg.rounds = +$('#rounds').value; const c = parseInt($('#code').value.replace(/\D/g, ''), 10); if (c > 0) cfg.code = c; };
    $('#go').onclick = () => { read(); begin(); };
  } else if (S.ph === 'turn') {
    const t = T(); $('#memo').value = t.memo; $('#memo').oninput = e => { t.memo = e.target.value; save(); };
    click('[data-guess]', b => { t.guess = b.dataset.guess; redraw(`[data-guess="${t.guess}"]`); });
    click('[data-t]', b => { const [id, n] = b.dataset.t.split(','); if (W.trade(S, t, id, +n)) msg = `${L(id).n} ${Math.abs(n)}개를 ${n > 0 ? '샀어요' : '팔았어요'}`; redraw(`[data-t="${id},${n}"]`); });
    click('[data-ins]', b => { if (W.insure(S, t, b.dataset.ins)) msg = `${L(b.dataset.ins).n} 환율 보험을 들었어요`; redraw(); });
    click('#done', () => { msg = ''; pick = null; S.at++; flow(); });
  } else if (S.ph === 'deal') {
    const num = s => Math.max(0, Math.floor(+$(s).value || 0)), read = () => ['give', 'take'].forEach(k => { D[k] = { id: $(`#${k}id`).value, n: num(`#${k}n`), cash: num(`#${k}c`) }; });
    click('[data-v]', b => { if (!offer && $('#da')) read(); const [c, v] = b.dataset.v.split(',').map(Number); S.votes[c] = v; redraw(`[data-v="${c},${v}"]`); });
    if ($('#da')) { $('#da').onchange = e => { read(); D.a = +e.target.value; if (D.b === D.a) D.b = S.teams.find(t => t.c !== D.a).c; redraw('#da'); }; $('#db').onchange = e => { read(); D.b = +e.target.value; redraw('#db'); }; ['give', 'take'].forEach(k => { $(`#${k}id`).onchange = () => { read(); redraw(`#${k}id`); }; }); }
    const say = o => [o.n ? `${L(o.id).n} ${o.n}개` : '', o.cash ? `현금 ${won(o.cash)}` : ''].filter(Boolean).join('과 ') || '아무것도 없음', swap = () => { msg = W.swap(S, S.teams[D.a], S.teams[D.b], D.give, D.take) ? '거래가 이루어졌어요.' : '거래할 수 없어요.'; D.give.n = D.take.n = D.give.cash = D.take.cash = 0; };
    click('#ask', () => {
      read(); const a = S.teams[D.a], b = S.teams[D.b];
      if (D.give.n + D.take.n === 0) msg = '주고받을 투자권 개수를 적어 주세요.'; else if (!W.can(a, D.give)) msg = `${esc(a.name)}${ga(a.name)} 가진 것보다 많아요.`; else if (!W.can(b, D.take)) msg = `${esc(b.name)}${ga(b.name)} 가진 것보다 많아요.`;
      else if (b.ai) { if (W.aiDeal(S, b, D.give, D.take)) swap(); else msg = `${esc(b.name)}${ga(b.name)} 거절했어요. 조건을 바꿔 보세요.`; } else { offer = `주는 것: ${say(D.give)} / 받는 것: ${say(D.take)}`; msg = ''; } redraw('#yes');
    });
    click('#yes', () => { swap(); offer = null; redraw(); }); click('#no', () => { offer = null; msg = '제안을 거절했어요.'; redraw(); });
    click('#open', () => { if (W.event(S).vote) S.teams.filter(t => t.ai).forEach(t => { S.votes[t.c] = W.aiVote(S, t); }); W.resolve(S); D = null; msg = ''; render(true); });
  } else if (S.ph === 'result') click('#next', () => { W.next(S); S.ph === 'end' ? render(true) : flow(); });
  else {
    click('[data-comp]', b => { const c = S.comp = S.comp || [], i = c.indexOf(b.dataset.comp); if (i >= 0) c.splice(i, 1); else if (c.length < 3) c.push(b.dataset.comp); redraw(`[data-comp="${b.dataset.comp}"]`); });
    $('#ref').value = S.ref || ''; const up = () => { $('#rec').textContent = record(); }; up(); $('#ref').oninput = e => { S.ref = e.target.value; up(); save(); };
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(record()); $('#cmsg').textContent = '복사했어요.'; } catch (e) { $('#cmsg').textContent = '복사가 막혀 있어요. 기록을 직접 선택해 복사하세요.'; } };
    click('#again', () => { S = W.start(S.teams.map(t => ({ name: t.name, ai: t.ai })), S.rounds, S.code); flow(); }); click('#home', () => { S = null; render(true); });
  }
  if (top && !first) { scrollTo(0, 0); $('#app').focus({ preventScroll: true }); } first = false;
}
$('#restart').onclick = () => { if (S.ph === 'end' || confirm('지금 판을 그만두고 처음부터 할까요?')) { S = null; D = null; offer = null; msg = ''; render(true); } };
// 3D를 쓸 수 없는 기기에서도 게임은 그대로 할 수 있다.
window.addEventListener('globe-ready', () => { try { GLOBE.init($('#map'), LANDS, id => { if (!S || S.ph !== 'turn') return; pick = id; render(); $(`#l-${id}`).scrollIntoView({ block: 'center' }); }); globe = true; scene(); } catch (e) { globe = false; } });
render(true);
})();
