/* 두 장부: 항해를 15번으로 정하고, 항구에서 내린 결정이 우리 배와 현지 사람들에게 남긴 것을 함께 적는다. */
const MAX_SAILS = 15, FARE = 0.8;
// t: 신뢰 변화, g: 금화, f: 명성, us/them: 두 장부에 적는 말, card: 만나는 인물
const DECISIONS = {
  "희망봉": { img: "event_cape", year: "1488년 무렵", title: "물가에서 만난 코이코이 목동", text: "마실 물이 떨어졌다. 샘 곁에는 소를 치는 코이코이 사람들이 있다. 이들에게 샘은 가축과 가족의 생명줄이다.",
    opts: [{ l: "구슬과 천을 주고 물을 나눠 달라고 한다", g: -60, t: 12, us: "60G를 쓰고 물과 고기를 얻었다.", them: "값을 받고 샘을 함께 썼다." }, { l: "허락 없이 물부터 긷는다", g: 0, t: -14, us: "돈을 아끼고 바로 떠났다.", them: "샘을 빼앗겼다고 느꼈고 돌을 던지며 맞섰다." }, { l: "멀리 떨어진 다른 샘을 찾는다", g: -20, t: 4, us: "20G와 하루를 더 썼다.", them: "아무 일 없이 샘을 지켰다." }],
    fact: "1488년 디아스의 선원들은 지금의 모슬베이에서 허락 없이 물을 긷다가 코이코이 사람들과 충돌했다고 전해진다." },
  "캘리컷": { img: "event_envoy", year: "1498년", title: "자모린에게 무엇을 내놓을까", text: "캘리컷의 왕 자모린이 묻는다. “무엇을 가져왔소?” 이곳은 이미 아랍·구자라트·중국 상인이 드나드는 부유한 항구다. 우리 짐은 모자와 대야, 꿀 정도다.", card: "zamorin",
    opts: [{ l: "초라한 선물임을 인정하고 정해진 세금을 낸다", g: -120, t: 14, us: "세금 120G를 내고 거래를 허락받았다.", them: "다른 상인과 똑같은 규칙을 지키게 했다." }, { l: "대포를 보여 주며 싼값을 요구한다", g: 260, t: -22, us: "당장은 260G 싸게 샀다.", them: "항구가 위협받았고 오래 거래한 상인들이 떠났다." }, { l: "현지 상인에게 중개를 부탁한다", g: -60, t: 8, us: "중개료 60G를 냈다.", them: "현지 상인이 일감과 정보를 얻었다." }],
    fact: "1498년 바스쿠 다 가마의 선물은 캘리컷 궁정에서 보잘것없다는 말을 들었다. 유럽인은 비어 있는 바다가 아니라 이미 활발한 인도양 무역에 뒤늦게 들어온 손님이었다." },
  "말라카": { img: "event_strait", year: "1511년", title: "함대가 온다는 소문", text: "포르투갈 함대가 이 도시를 치려 한다. 함대는 성의 약한 곳을 알려 주면 큰돈을 주겠다고 한다. 시장에는 여러 나라 말을 하는 상인들이 그대로 장사하고 있다.", card: "enrique",
    opts: [{ l: "성의 약한 곳을 알려 준다", g: 400, t: -28, us: "400G를 받았다.", them: "도시가 함락되고 많은 사람이 죽거나 노예가 되었다." }, { l: "모른다고 하고 조용히 떠난다", g: 0, t: -4, us: "아무 이득도 손해도 없었다.", them: "경고를 듣지 못한 채 공격을 맞았다." }, { l: "거래하던 상인들에게 위험을 알린다", g: -80, t: 18, us: "함대의 눈 밖에 나서 80G를 잃었다.", them: "일부 상인과 가족이 미리 피했다." }],
    fact: "포르투갈은 1511년 말라카를 점령했지만 무역을 모두 차지하지는 못했다. 많은 상인이 아체, 조호르 같은 다른 항구로 옮겨 갔다." },
  "살바도르": { img: "event_sugar", year: "1550년대", title: "설탕은 누가 만드는가", text: "싼 설탕의 이유를 알게 되었다. 농장에서는 강제로 끌려온 원주민과 아프리카 사람들이 쉬지 못하고 일한다. 농장주는 “다들 그렇게 산다”고 말한다.",
    opts: [{ l: "이 농장의 설탕은 사지 않고, 본 것을 기록한다", g: -100, t: 16, us: "계약이 깨져 100G를 손해 봤다.", them: "당장 풀려난 사람은 없지만 증언이 남았다." }, { l: "못 본 척하고 계약을 이어 간다", g: 220, t: -24, us: "220G를 더 벌었다.", them: "강제 노동이 계속되었고, 살 사람이 있어 농장은 더 커졌다." }, { l: "계약을 줄이고 농장주에게 항의한다", g: 40, t: 2, us: "40G만 벌었다.", them: "항의는 무시되었고 노동은 그대로였다." }],
    fact: "대서양 노예 무역으로 강제로 배에 실린 아프리카 사람은 모두 약 1,250만 명으로 추정된다. 브라질은 가장 많은 사람이 끌려간 곳이다." },
  "테노치티틀란": { img: "event_plague", year: "1520년", title: "배에 환자가 있다", text: "선원 한 명이 열이 나고 물집이 잡혔다. 천연두다. 이 도시 사람들은 이 병을 겪어 본 적이 없다. 하지만 짐을 팔면 큰돈이 된다.", card: "malinche",
    opts: [{ l: "아무도 내리지 않고 바다에서 기다린다", g: -140, t: 18, us: "기다리느라 140G를 썼다.", them: "이 배에서는 병이 옮지 않았다." }, { l: "환자만 숨기고 시내에서 장사한다", g: 300, t: -28, us: "300G를 벌었다.", them: "병이 퍼져 많은 가족이 쓰러졌다." }, { l: "건강해 보이는 사람만 잠깐 내린다", g: 80, t: -12, us: "80G를 벌었다.", them: "겉으로 건강해 보여도 병은 옮을 수 있었다." }],
    fact: "1520년 천연두가 퍼져 테노치티틀란에서 아주 많은 사람이 죽었다. 이듬해 도시가 무너진 데에는 전염병, 에스파냐군, 아스테카에 맞선 틀락스칼라 등 여러 도시의 동맹군이 함께 작용했다." },
  "세비야": { img: "event_ledger", year: "1522년", title: "세계 일주 기록에 누구를 적을까", text: "살아 돌아온 배의 기록을 정리한다. 출판업자는 유명한 지휘관 이름만 크게 쓰자고 한다. 통역을 맡았던 말라카 출신 엔리케와 이름 없는 선원들도 있었다.", card: "magellan",
    opts: [{ l: "통역과 선원, 도와준 섬사람까지 모두 적는다", g: -50, t: 14, us: "책이 두꺼워져 50G를 더 썼다.", them: "함께한 사람들의 이름이 남았다." }, { l: "지휘관의 영웅담으로 쓴다", g: 180, t: -12, f: 10, us: "책이 잘 팔려 180G를 벌었다.", them: "통역과 선원의 몫이 지워졌다." }, { l: "날짜와 항로만 짧게 적는다", g: 40, t: 0, us: "40G를 받았다.", them: "좋은 일도 나쁜 일도 빠졌다." }],
    fact: "마젤란은 1521년 필리핀에서 죽었고, 일주를 마친 것은 엘카노와 열여덟 명 남짓의 선원이었다. 노예였던 엔리케가 먼저 한 바퀴를 돌았을지도 모른다는 추측이 있지만 확인되지는 않았다." },
  "베네치아": { img: "port_venice", year: "1500년 무렵", title: "새 항로 소식의 값", text: "베네치아 상인들이 묻는다. “정말 배로 인도에 갈 수 있소?” 이 소식은 향신료 값을 흔들고, 여기서 일하는 짐꾼과 뱃사람의 앞날도 바꿀 수 있다.",
    opts: [{ l: "아는 만큼만 솔직하게 알려 준다", g: 60, t: 8, us: "감사의 뜻으로 60G를 받았다.", them: "바뀔 시장에 대비할 시간을 얻었다." }, { l: "부풀린 소문을 비싸게 판다", g: 240, t: -14, us: "240G를 벌었다.", them: "겁먹은 상인들이 물건을 헐값에 넘겼다." }, { l: "아무 말도 하지 않는다", g: 0, t: 0, us: "얻은 것도 잃은 것도 없다.", them: "나중에야 변화를 알았다." }],
    fact: "새 항로가 열렸다고 베네치아가 바로 망하지는 않았다. 지중해의 향신료 무역은 16세기 중반에 되살아나기도 했다." },
  "리스본": { img: "event_letter", year: "1526년", title: "콩고 왕의 편지", text: "콩고의 왕 아폰수 1세가 포르투갈 왕에게 편지를 보냈다. “상인들이 날마다 우리 백성을 붙잡아 갑니다.” 이 편지를 전하면 상인 조합이 싫어할 것이다.", card: "afonso",
    opts: [{ l: "편지를 왕에게 전하고 상인들에게도 읽어 준다", g: -100, t: 18, us: "조합과 거래가 끊겨 100G를 잃었다.", them: "호소가 전해졌다. 하지만 노예 무역은 멈추지 않았다." }, { l: "편지를 잃어버렸다고 한다", g: 200, t: -22, us: "조합에서 200G를 받았다.", them: "호소가 묻혔고 납치가 이어졌다." }, { l: "편지만 조용히 전한다", g: 0, t: 6, us: "아무 일도 없었다.", them: "글은 전해졌지만 아는 사람은 거의 없었다." }],
    fact: "아폰수 1세는 1526년에 실제로 이런 항의 편지를 여러 통 보냈다. 같은 시기 콩고 왕국도 노예 거래에 관여했기 때문에 역사가들은 그의 처지를 함께 살핀다." }
};
const clampTrust = v => Math.max(0, Math.min(100, v));
const priceMod = () => state.trust >= 70 ? { buy: 0.9, sell: 1 } : state.trust < 30 ? { buy: 1.15, sell: 0.8 } : { buy: 1, sell: 1 };
const cargoValue = () => Math.round(Object.entries(state.inventory).reduce((a, [k, n]) => a + n * (state.avg_price?.[k] || 0), 0));
function ledgerDefaults() { state.sails ??= 0; state.trust ??= 50; state.book ??= []; state.over ??= false; }
function updateLedgerHUD() {
  get("hud-sails").textContent = `${MAX_SAILS - state.sails}번`;
  get("hud-trust").textContent = state.trust; get("trust-fill").style.width = state.trust + "%";
  get("trust-note").textContent = state.trust >= 70 ? "믿음을 얻어 물건을 10% 싸게 사요." : state.trust < 30 ? "소문이 나빠요. 비싸게 사고 싸게 팔아야 해요." : "70을 넘으면 싸게 사고, 30보다 낮으면 손해를 봐요.";
  get("finish-btn").classList.toggle("hidden", state.sails < 6 || state.over);
}
function openDecision(port) {
  const d = DECISIONS[port]; if (!d || state.book.some(b => b.port === port)) return false;
  // 고르는 순서를 섞어 위치로 답을 짐작하지 못하게 한다
  const order = d.opts.map((_, i) => i).sort(() => Math.random() - 0.5);
  get("dec-img").src = `images/${d.img}.webp`; get("dec-year").textContent = `${port} · ${d.year}`; get("dec-title").textContent = d.title; get("dec-text").textContent = d.text;
  get("dec-opts").innerHTML = order.map(i => `<button class="dec-btn" onclick="decide('${port}',${i})">${d.opts[i].l}</button>`).join(""); get("dec-result").classList.add("hidden"); get("dec-opts").classList.remove("hidden");
  openModal("modal-decision"); return true;
}
function decide(port, i) {
  const d = DECISIONS[port], o = d.opts[i], g = Math.max(o.g, -state.gold); if (state.book.some(b => b.port === port)) return;
  state.gold += g; state.trust = clampTrust(state.trust + o.t); state.fame += o.f || 0; state.book.push({ port, i, g, t: o.t });
  const isNew = d.card && !state.figures.includes(d.card); if (isNew) state.figures.push(d.card);
  const sign = n => (n > 0 ? "+" : "") + n;
  get("dec-opts").classList.add("hidden"); get("dec-result").classList.remove("hidden");
  get("dec-result").innerHTML = `<p class="dec-picked">${o.l}</p><div class="two-ledgers"><div><h4>우리 배의 장부 <b>${sign(g)}G</b></h4><p>${o.us}</p></div><div><h4>현지의 장부 <b>신뢰 ${sign(o.t)}</b></h4><p>${o.them}</p></div></div><p class="dec-fact"><b>실제 역사</b> ${d.fact}</p>${isNew ? `<p class="dec-card">인물 카드를 얻었어요: ${FIGURES[d.card].name}</p>` : ""}<button class="btn-gold" onclick="closeDecision()">장부에 적고 계속하기</button>`;
  updateHUD();
}
function closeDecision() { closeModal("modal-decision"); updateState(); afterArrival(true); }
// 도착 뒤에 할 일: 결정 → 퀴즈 → 항해 끝 확인
function afterArrival(skipDecision) {
  if (state.over) return;
  if (!skipDecision && openDecision(state.port)) return;
  const q = QUIZZES.find(x => x.port === state.port); if (q && !state.solved_quiz.includes(q.id) && !state.seen_quiz?.includes(q.id)) { (state.seen_quiz ??= []).push(q.id); triggerQuiz(q.id); return; }
  updatePortUI(); checkEnd();
}
function canGoOn() {
  const mod = (state.equipment["해도"] ? 0.8 : 1), sell = PORTS[state.port].sell;
  const worth = state.gold + Object.entries(state.inventory).reduce((a, [k, n]) => a + (sell[k] ? n * sell[k] * priceMod().sell : 0), 0);
  return Object.keys(PORTS).some(p => p !== state.port && Math.floor((TRAVEL_COSTS[`${state.port}-${p}`] || 150) * mod) <= worth);
}
function checkEnd() { if (state.over) return; if (!canGoOn()) finishVoyage("항해할 돈이 떨어졌다."); else if (state.sails >= MAX_SAILS) { get("finish-btn").textContent = "마지막 항구예요. 짐을 팔고 항해를 마치세요"; get("finish-btn").classList.remove("hidden"); showToast("마지막 항해가 끝났어요. 짐을 판 뒤 항해를 마치세요."); } }
const REFLECT = "금화와 신뢰 가운데 무엇을 더 중요하게 여겼나요? 이득을 본 사람과 대가를 치른 사람이 달랐던 순간을 하나 적어 보세요.";
function finishVoyage(why) {
  state.over = true; const cargo = cargoValue(), rich = state.gold + cargo >= 3500, trusted = state.trust >= 60, never = Object.keys(DECISIONS).filter(p => !state.book.some(b => b.port === p));
  const E = rich && trusted ? ["함께 남긴 항해", "부를 쌓으면서 만난 사람들과의 약속도 지켰다. 다만 이 바다에서 벌어진 일이 모두 바뀐 것은 아니다."] : rich ? ["금화로만 남은 항해", "배는 금화로 가득하다. 그러나 다시 찾아가고 싶은 항구, 반겨 줄 사람은 적다."] : trusted ? ["이름이 남은 항해", "큰돈은 벌지 못했다. 대신 여러 항구에서 이 배를 믿을 수 있는 배로 기억한다."] : ["빈 배로 돌아온 항해", "돈도 믿음도 남기지 못했다. 어느 결정부터 달라졌을지 장부를 다시 펼쳐 보자."];
  get("end-img").src = `images/${rich === trusted && rich || trusted ? "event_home" : "event_ledger"}.webp`; get("end-title").textContent = E[0]; get("end-text").textContent = (why ? why + " " : "") + E[1];
  get("end-stats").innerHTML = [["금화와 짐", state.gold + cargo + "G"], ["현지 신뢰", state.trust], ["방문한 항구", `${state.visited.length} / 8`], ["맞힌 퀴즈", `${state.solved_quiz.length} / 8`]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("");
  get("end-book").innerHTML = state.book.length ? `<table><thead><tr><th>항구</th><th>우리 배의 장부</th><th>현지의 장부</th></tr></thead><tbody>${state.book.map(b => { const o = DECISIONS[b.port].opts[b.i]; return `<tr><th>${b.port}</th><td>${o.us}</td><td>${o.them}</td></tr>`; }).join("")}</tbody></table>` : "<p>항구에서 내린 결정이 없어요.</p>";
  get("end-miss").textContent = never.length ? `아직 겪지 않은 결정: ${never.map(p => DECISIONS[p].title).join(", ")}` : "여덟 항구의 결정을 모두 겪었어요."; get("end-ref-label").textContent = REFLECT;
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.add("hidden")); writeRecord(); updateLedgerHUD(); openModal("modal-end"); get("modal-end").scrollTop = 0;
}
function writeRecord() {
  const t = [`[대항해시대] ${get("end-title").textContent}`, `금화와 짐 ${state.gold + cargoValue()}G · 현지 신뢰 ${state.trust} · 항해 ${state.sails}번 · 항구 ${state.visited.length}/8 · 퀴즈 ${state.solved_quiz.length}/8`, ...state.book.map((b, k) => { const o = DECISIONS[b.port].opts[b.i]; return `${k + 1}. ${b.port}: ${o.l}\n   우리: ${o.us}\n   현지: ${o.them}`; })];
  const r = get("end-ref").value.trim(); if (r) t.push(`돌아보기: ${r}`); get("rec").textContent = t.join("\n");
}
async function copyRecord() { writeRecord(); try { await navigator.clipboard.writeText(get("rec").textContent); showToast("기록을 복사했어요."); } catch { showToast("복사가 막혀 있어요. 선생님께 화면을 보여 주세요."); } }
