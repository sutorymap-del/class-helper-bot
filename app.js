// 확통 개념 도우미 - 화면 동작
(function () {
  const $ = (s) => document.querySelector(s);
  const norm = (t) => t.toLowerCase().replace(/\s+/g, "");
  const LEVELS = [["easy", "하"], ["mid", "중"], ["hard", "상"]];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nl = (t) => esc(t).replace(/\n/g, "<br>");
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const byId = (id) => CONCEPTS.find((c) => c.id === id);
  let current = null; // 지금 보고 있는 개념 id (추가 질문의 기준)

  // 질문에서 개념 찾기: 개념 이름/키워드가 포함되면 점수 부여 (긴 키워드일수록 높게)
  // 오타 허용 비교 (편집 거리)
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const fixSpell = (t) => t.replace(/율/g, "률").replace(/확율/g, "확률").replace(/조합/g, "조합").replace(/[?!.~]/g, "");
  function fuzzy(query) {
    const words = fixSpell(query).split(/[\s,]+/).map((w) => w.replace(/(이야|이에요|예요|이란|란|이|가|은|는|을|를|에|의|랑|이랑|하고|뭐야|뭐|알려줘|알려|줘)$/, "")).filter((w) => w.length >= 3);
    const hits = [];
    for (const c of CONCEPTS) {
      let best = 99;
      for (const k of [c.name, ...c.keywords]) {
        const nk = norm(k); if (nk.length < 3) continue;
        for (const w of words) {
          const nw = norm(w);
          for (let L = Math.max(3, nk.length - 1); L <= nk.length + 1; L++)
            for (let i = 0; i + L <= nw.length; i++) best = Math.min(best, lev(nw.slice(i, i + L), nk) / nk.length);
          if (nw.length < nk.length) best = Math.min(best, lev(nw, nk) / nk.length);
        }
      }
      if (best <= 0.34) hits.push({ c, best });
    }
    return hits.sort((a, b) => a.best - b.best).map((x) => x.c);
  }
  function search(query) {
    const r = exactSearch(fixSpell(query));
    return r.length ? r : fuzzy(query);
  }
  function exactSearch(query) {
    const q = norm(query);
    if (!q) return [];
    return CONCEPTS.map((c) => {
      let score = 0;
      [c.name, ...c.keywords].forEach((k) => {
        const nk = norm(k);
        if (nk && q.includes(nk)) score += nk.length + (k === c.name ? 5 : 0);
        else if (nk.length >= 2 && q.length >= 2 && nk.includes(q)) score += q.length; // 짧게 물어본 경우
      });
      return { c, score };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.c);
  }

  // 추가 질문의 의도 파악
  const INTENTS = [
    ["compare", /차이|다른\s*점|다른점|달라|다르|비교|vs|구별|헷갈/i],
    ["why", /왜|이유|유도|증명|어떻게\s*나와|원리|나오는\s*거/],
    ["mistake", /실수|주의|틀리|조심|함정/],
    ["when", /언제|어떤\s*문제|어디에\s*써|쓰는\s*상황|활용/],
    ["exam", /기출|수능|평가원/],
    ["example", /예시|예제|예를|보기\s*하나/],
    ["problem", /문제|연습|풀어|더\s*쉬운|더\s*어려운|쉬운|어려운|심화|기초/],
    ["formula", /공식|식이|정리해/]
  ];
  const intentOf = (t) => (INTENTS.find(([, re]) => re.test(t)) || [null])[0];

  // ── 대화 흐름 ──
  const HIST = [];
  const userBubble = (t) => `<div class="turn-me"><div class="me">${esc(t)}</div></div><div class="bot-label">확통봇</div>`;
  function addHist(text, id) {
    if (HIST.length && HIST[HIST.length - 1].text === text) return;
    HIST.push({ text, id });
    const recent = HIST.slice(-6);
    $("#history").innerHTML = `최근 질문 ${recent.map((h, i) => `<button class="chip sm" data-hist="${HIST.length - recent.length + i}">${esc(h.text.length > 14 ? h.text.slice(0, 14) + "…" : h.text)}</button>`).join("")}`;
  }
  function conceptListHTML() {
    const units = [...new Set(CONCEPTS.map((c) => c.unit))];
    return units.map((u) => `
      <div class="unit"><span class="unit-name">${u}</span>
        ${CONCEPTS.filter((c) => c.unit === u).map((c) => `<button class="chip" data-go="${c.id}">${c.name}</button>`).join("")}
      </div>`).join("");
  }
  const EXAMPLES = ["조건부확률이 뭐야?", "독립이랑 배반은 뭐가 달라?", "중복조합 문제 내 줘", "정규분포 왜 표준화해?", "신뢰구간 길이 구하는 법", "이항분포 평균이랑 분산"];
  const CHEERS = ["모르는 걸 묻는 게 제일 멋진 공부예요 🌱", "틀려도 괜찮아요. 틀린 문제가 제일 많이 가르쳐 줘요 💛", "오늘 한 문제만 풀어도 어제보다 한 걸음 앞이에요 👣", "천천히 해도 돼요. 확통봇은 언제나 기다릴게요 ☕", "‘왜?’라고 묻는 순간 수학이 재밌어져요 ✨"];
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return "늦은 시간까지 공부하네요, 대단해요! 🌙";
    if (h < 12) return "좋은 아침이에요! ☀️";
    if (h < 18) return "반가워요! 오늘 하루는 어땠어요? 🌤️";
    return "오늘도 수고 많았어요! 🌇";
  }
  function welcome() {
    current = null;
    $("#result").innerHTML = `<div class="bot-label">확통봇</div>
      <section class="card bot-bubble">
        <p>${greeting()} 확률과 통계를 같이 공부할 친구 <b>확통봇</b>이에요. 궁금한 게 생기면 아래 입력창에 편하게 물어봐요. 아무리 사소한 질문도 좋아요!</p>
        <p class="cheer">${pick(CHEERS)}</p>
        <p class="muted small">개념 설명 → 추가 질문("왜?", "차이는?") → 수준별 연습문제(채점) → 수능 기출 풀이 순서로 도와드려요. 푼 문제는 📈 내 학습 기록에서 성장 분석으로 볼 수 있어요.</p>
        <div class="examples">${EXAMPLES.map((q) => `<button class="chip" data-q="${esc(q)}">💬 ${esc(q)}</button>`).join("")}</div>
        <details open><summary>📚 개념 목록에서 고르기</summary><div id="chips">${conceptListHTML()}</div></details>
      </section>`;
  }

  // ── 연습문제 ──
  function makeProblems(conceptId, level, n) {
    const set = GENERATORS[conceptId] || {};
    const gens = Object.keys(set).filter((k) => k === level || (k.startsWith(level) && /\d$/.test(k))).map((k) => set[k]);
    if (!gens.length) return [];
    const g = () => pick(gens)();
    const seen = new Set(), list = [];
    for (let t = 0; t < 60 && list.length < n; t++) {
      const p = g();
      if (!seen.has(p.q) || t > 50) { seen.add(p.q); list.push(p); }
    }
    return list;
  }
  // ── AI(ChatGPT·Claude)로 이어서 질문하기: API 없이 새 탭 링크 + 질문 복사 ──
  function aiLinks(prompt) {
    const q = encodeURIComponent(prompt);
    return `<div class="ai-box">
      <div class="ai-title">🤖 AI에게 이어서 물어보기</div>
      <div class="ai-btns">
        <a class="ai-btn" href="https://chatgpt.com/?q=${q}" target="_blank" rel="noopener" data-copy="${esc(prompt)}">ChatGPT로 열기</a>
        <a class="ai-btn" href="https://claude.ai/new?q=${q}" target="_blank" rel="noopener" data-copy="${esc(prompt)}">Claude로 열기</a>
        <button class="chip sm" data-copy="${esc(prompt)}">질문 복사</button>
      </div>
      ${/\[내 학습 기록 요약\]/.test(prompt) ? '<p class="muted small">📈 내 학습 기록 요약(정답률·약한 개념, 이름 없음)이 함께 전달돼 내 수준에 맞는 설명을 받을 수 있어요.</p>' : ""}
      <details class="ai-prompt"><summary>보낼 질문 보기</summary><pre>${esc(prompt)}</pre></details>
      <p class="muted small">새 탭에 질문이 들어가지 않으면 '질문 복사' 후 붙여 넣으세요. AI 답변도 틀릴 수 있으니 풀이를 꼭 확인하고, 이름 같은 개인정보는 입력하지 마세요. (Claude는 만 18세 이상만 가입할 수 있어요.)</p>
    </div>`;
  }
  function profileBlock() {
    const t = Progress.profileText();
    return t ? `[내 학습 기록 요약]\n${t}\n(이 기록을 참고해서 내 수준에 맞게 설명해 줘.)\n\n` : "";
  }
  const TUTOR_RULES = "규칙: 고등학교 확률과 통계 교육과정 범위에서 설명해 줘. 정답을 바로 알려 주지 말고, 문제는 한 번에 하나씩 내고 내 답을 기다린 뒤 채점과 피드백을 해 줘. 틀리면 힌트를 주고 다시 풀게 해 줘. 수식은 읽기 쉽게 써 줘.";
  function tutorPrompts() {
    const w = Progress.weakList(), prof = Progress.profileText();
    const names = (l) => l.map((c) => c.name).join(", ");
    const base = `나는 고등학교 '확률과 통계'를 공부하는 학생이야.\n[내 학습 기록 요약]\n${prof || "아직 기록이 거의 없어."}\n\n`;
    const list = [];
    if (w.weak.length) list.push({ title: "🔧 약한 개념 보충받기", desc: names(w.weak), prompt: base + `내가 약한 개념은 다음과 같아: ${names(w.weak)}. 각 개념의 핵심을 짧게 다시 설명해 주고, 쉬운 문제부터 조금씩 어려운 문제로 개념마다 3문제씩 내 줘.\n` + TUTOR_RULES });
    list.push({ title: "🧪 실력 점검 퀴즈", desc: w.tried.length ? names(w.tried.slice(0, 6)) : "전 단원", prompt: base + `${w.tried.length ? names(w.tried.slice(0, 6)) + " 개념을 섞어서" : "확률과 통계 전 단원에서"} 수능형 실력 점검 문제 5개를 쉬운 것부터 내 줘. 다 풀면 내 강점과 약점을 정리해 줘.\n` + TUTOR_RULES });
    list.push({ title: "🗓️ 1주일 학습 계획", desc: "기록 바탕", prompt: base + `이 기록을 바탕으로 하루 30분씩 1주일 동안 공부할 계획을 세워 줘. 약한 개념 보충, 잘하는 개념의 심화(수능 기출 수준), 아직 안 한 개념(${names(w.untouched.slice(0, 5)) || "없음"}) 시작을 균형 있게 넣어 줘. 날짜별로 할 일을 표로 정리해 줘.` });
    list.push({ title: "💬 자유롭게 질문하기", desc: "튜터 모드", prompt: base + `지금부터 너는 나의 확률과 통계 튜터야. 내가 궁금한 것을 물어보면 내 수준에 맞게 설명해 줘. 먼저 오늘 무엇을 공부하고 싶은지 물어봐 줘.\n` + TUTOR_RULES });
    return list;
  }
  function conceptPrompt(id, text) {
    const c = byId(id);
    return `나는 고등학교 '확률과 통계'를 공부하는 학생이야.\n${profileBlock()}지금 공부하는 개념: ${c.name}\n핵심 공식: ${c.formula}\n\n질문: ${text}\n\n고등학교 교육과정 범위에서, 고등학생이 이해할 수 있게 단계별로 설명해 줘. 예시도 하나 들어 줘.`;
  }
  function problemPrompt(pid, text) {
    const pr = PROBS[pid];
    const names = pr.concepts.map(byId).filter(Boolean).map((c) => c.name).join(", ");
    const shown = pr.steps.slice(0, Math.max(pr.shown, 0));
    return `나는 고등학교 '확률과 통계'를 공부하는 학생이야.\n` + profileBlock() +
      (pr.q ? `[문제]\n${pr.q}\n` : `[문제] ${pr.title}\n(핵심: ${pr.point})\n문제 원문은 내가 따로 보내 줄게. 원문이 없으면 정확히 모른다고 말하고 원문을 요청해 줘.\n`) +
      `[관련 개념] ${names}\n` +
      (shown.length ? `[내가 지금까지 본 풀이]\n${shown.map((x, i) => `${i + 1}. ${x.replace(/^\s*-\s*/, "")}`).join("\n")}\n` : "") +
      `\n[질문] ${text || "이 문제를 이해할 수 있게 도와줘."}\n\n정답을 바로 알려 주지 말고, 힌트부터 시작해서 단계별로 설명해 줘.`;
  }

  // ── 문제별 질문 위젯 ──
  const PROBS = {}; let pidSeq = 0;
  function registerProblem(o) { const id = "p" + (++pidSeq); PROBS[id] = Object.assign({ shown: 0 }, o); return id; }
  function qaWidget(pid, summary) {
    return `<div class="ans"><input id="ans-${pid}" type="text" placeholder="내 답 (예: 3/8, 84, ④)" autocomplete="off">
      <button data-pid="${pid}" data-pact="check">채점</button><span class="res" id="res-${pid}"></span></div>
      <details class="pqa"><summary>${summary || "🙋 풀이 보기 · 이 문제 질문하기"}</summary>
      <div class="pqa-btns">
        <button class="chip sm" data-pid="${pid}" data-pact="hint">💡 힌트</button>
        <button class="chip sm" data-pid="${pid}" data-pact="next">풀이 한 단계씩</button>
        <button class="chip sm" data-pid="${pid}" data-pact="all">전체 풀이</button>
        <button class="chip sm" data-pid="${pid}" data-pact="answer">정답</button>
        <button class="chip sm" data-pid="${pid}" data-pact="concept">어떤 개념?</button>
        <button class="chip sm" data-pid="${pid}" data-pact="similar">비슷한 문제</button>
        <button class="chip sm ai-chip" data-pid="${pid}" data-pact="ai">🤖 AI에게 묻기</button>
      </div>
      <div class="pqa-thread" id="th-${pid}"></div>
      <div class="askbox small-box"><input id="in-${pid}" type="text" placeholder="이 문제 질문하기 (예: 2단계가 왜 그래? / 어디서부터 시작해?)" autocomplete="off">
        <button data-pid="${pid}" data-pact="ask">질문</button></div>
    </details>`;
  }
  function practiceProblem(p, conceptId, lv) {
    const c = byId(conceptId);
    const pid = registerProblem({ kind: "practice", level: Progress.LV[lv] || "중", q: p.q, concepts: [conceptId], hint: `'${c.name}' 문제예요. 핵심 공식: ${c.formula}`, steps: p.s.split("\n"), answer: p.a });
    return pid;
  }
  function problemHTML(p, open, conceptId, lv) {
    const pid = practiceProblem(p, conceptId || current, lv || "mid");
    return `<p class="pq">${esc(p.q)}</p>${qaWidget(pid)}`;
  }
  const P_INTENTS = [
    ["all", /전체\s*풀이|풀이\s*전부|다\s*보여|전부\s*보여/],
    ["why", /왜|이유|어떻게\s*그렇|이해가\s*안/],
    ["hint", /힌트|실마리|시작|막혀|어떻게\s*풀|모르겠/],
    ["next", /다음|단계|계속|이어서/],
    ["answer", /정답|답이|답\s*뭐|답\s*알려/],
    ["similar", /비슷|유사|연습|더\s*풀|하나\s*더/],
    ["concept", /개념|공식|무슨|어떤/]
  ];
  function stepLine(pr, i) { return `<div class="step"><span class="sn">${i + 1}</span>${esc(pr.steps[i].replace(/^\s*-\s*/, ""))}</div>`; }
  function problemAnswer(pid, act, text) {
    const pr = PROBS[pid];
    const cs = pr.concepts.map(byId).filter(Boolean);
    switch (act) {
      case "hint": return `💡 ${esc(pr.hint)}`;
      case "next":
        if (pr.shown >= pr.steps.length) return `풀이가 끝났어요. <b>정답: ${esc(pr.answer)}</b>`;
        pr.shown++;
        return stepLine(pr, pr.shown - 1) + (pr.shown < pr.steps.length ? `<button class="chip sm" data-pid="${pid}" data-pact="next">다음 단계 ▶</button>` : `<div><b>정답: ${esc(pr.answer)}</b></div>`);
      case "all": pr.shown = pr.steps.length; return pr.steps.map((_, i) => stepLine(pr, i)).join("") + `<div><b>정답: ${esc(pr.answer)}</b></div>`;
      case "answer": return `<b>정답: ${esc(pr.answer)}</b>`;
      case "concept": return cs.map((c) => `<b>${c.name}</b><div class="formula">${esc(c.formula)}</div>`).join("") + `<button class="chip sm" data-go="${cs[0].id}">개념 설명 보기</button>`;
      case "similar": {
        const c = cs.find((x) => GENERATORS[x.id]);
        if (!c) return "비슷한 문제 틀이 아직 없어요.";
        const np = makeProblems(c.id, "mid", 1)[0];
        return `<span class="muted small">[${c.name}] 연습문제</span><p class="pq">${esc(np.q)}</p>${qaWidget(practiceProblem(np, c.id, "mid"), "풀이 보기 · 질문하기")}`;
      }
      case "ai": return aiLinks(problemPrompt(pid, text));
      case "why": {
        const m = text.match(/(\d+)\s*(번째|단계)/);
        const i = m ? +m[1] - 1 : pr.shown - 1;
        const f = (window.FAQ || {})[cs[0].id] || {};
        const stepTxt = i >= 0 && i < pr.steps.length ? stepLine(pr, i) : "";
        return (stepTxt ? `${stepTxt}이 단계는 <b>${cs.map((c) => c.name).join(", ")}</b>을(를) 이용한 거예요.<br>` : "") +
          (f.why ? `${esc(f.why)}` : "") + `<div class="formula">${esc(cs[0].formula)}</div><span class="muted small">그래도 이해가 안 되면 선생님께 질문하거나 AI에게 이어서 물어보세요.</span>` + aiLinks(problemPrompt(pid, text || "이 단계가 왜 이렇게 되는지 설명해 줘."));
      }
    }
    return `준비된 풀이로는 답하기 어려운 질문이에요. '힌트 줘', '다음 단계', '3단계가 왜 그래?'처럼 물어보거나, AI에게 이어서 물어보세요.` + aiLinks(problemPrompt(pid, text));
  }
  function checkAnswer(pid) {
    const pr = PROBS[pid], inp = $("#ans-" + pid), res = $("#res-" + pid);
    const r = Progress.check(inp.value, pr.answer);
    if (r === null) { res.innerHTML = `<span class="muted">숫자로 입력해 주세요 (분수는 3/8처럼)</span>`; return; }
    const ok = r && !pr.revealed;
    res.innerHTML = r ? `✅ 정답!${pr.revealed ? ' <span class="muted small">(정답을 먼저 봐서 기록에는 오답으로 남아요)</span>' : pr.helped ? ' <span class="muted small">(힌트·풀이 도움)</span>' : ""}` : `❌ 다시 생각해 볼까요? <span class="muted small">힌트나 풀이를 열어 보세요.</span>`;
    if (!pr.logged) {
      pr.logged = true;
      Progress.log({ type: "solve", kind: pr.kind, level: pr.level, id: pr.concepts[0], ids: pr.concepts, correct: ok, helped: !!pr.helped, ref: pr.title || "" });
    }
  }
  function problemAsk(pid, act) {
    if (act === "check") { checkAnswer(pid); return; }
    if (["hint", "next", "all", "why", "answer"].includes(act)) PROBS[pid].helped = true;
    if (["all", "answer"].includes(act) && !PROBS[pid].logged) PROBS[pid].revealed = true;
    let text = "";
    if (act === "ask") {
      const inp = $("#in-" + pid); text = inp.value.trim(); inp.value = "";
      if (!text) return;
      const m = P_INTENTS.find(([, re]) => re.test(text));
      act = m ? m[0] : null;
      if (act && act !== "similar" && act !== "concept") PROBS[pid].helped = true;
      if ((act === "all" || act === "answer") && !PROBS[pid].logged) PROBS[pid].revealed = true;
    }
    const label = { ai: "AI에게 물어볼래", hint: "힌트 줘", next: "다음 단계", all: "전체 풀이 보여 줘", answer: "정답 알려 줘", concept: "어떤 개념을 써?", similar: "비슷한 문제 줘" }[act];
    const th = $("#th-" + pid);
    th.insertAdjacentHTML("beforeend", `<div class="qa"><div class="me">${esc(text || label)}</div><div class="bot">${problemAnswer(pid, act, text)}</div></div>`);
    th.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function threeHTML(id, lv) {
    const list = makeProblems(id, lv, 3);
    return list.length ? list.map((p) => `<li>${problemHTML(p, false, id, lv)}</li>`).join("") : `<li class="muted">아직 이 수준의 문제 틀이 없어요.</li>`;
  }
  function practiceHTML(c) {
    return LEVELS.map(([lv, label]) => `
      <div class="level level-${lv}">
        <div class="level-head"><span class="badge">${label}</span>
          <button class="regen" data-id="${c.id}" data-lv="${lv}">새 문제 3개</button></div>
        <ol class="plist" id="plist-${lv}">${threeHTML(c.id, lv)}</ol>
      </div>`).join("");
  }

  function examList(id) {
    return (window.EXAMS || []).filter((e) => e.concepts.includes(id)).sort((a, b) => b.year - a.year || a.number - b.number);
  }
  function examQA(e) {
    const sol = (window.SOLUTIONS || {})[e.year + "-" + e.number];
    if (!sol) return e.answer ? `<details><summary>정답</summary>${esc(e.answer)}</details>` : "";
    const pid = registerProblem({ kind: "exam", level: e.level || "중", title: `${e.year}학년도 대학수학능력시험 수학 영역(확률과 통계) ${e.number}번`, point: e.point, concepts: e.concepts, hint: sol.hint, steps: sol.steps, answer: e.answer || "" });
    return qaWidget(pid, "🙋 풀이 보기 · 이 문제 질문하기");
  }
  function examsHTML(c) {
    const list = examList(c.id);
    if (!list.length) return `<p class="muted">아직 이 개념에 등록된 기출문제가 없어요.</p>`;
    return `<ul class="exams">${list.map((e) => `
      <li><b>${e.year}학년도 ${esc(e.exam)} ${e.number}번</b> <span class="badge sm lv-${esc(e.level || "")}">${esc(e.level || "")}</span>
        <div>${esc(e.point || "")}</div><a class="paper-btn" href="${paperUrl(e.year)}" target="_blank" rel="noopener">📄 문제 보기 (평가원)</a>${examQA(e)}</li>`).join("")}
      </ul><p class="muted small">📄 문제 보기를 누르면 평가원 사이트의 해당 연도 수학 문제지 게시글이 새 탭에 열려요. 문제지 파일을 열고 <b>확률과 통계(9~12쪽, 23~30번)</b>에서 문항을 찾아 풀어 보세요. 문제의 저작권은 한국교육과정평가원에 있습니다.</p>`;
  }

  // ── 추가 질문 ──
  const SUGGEST = ["왜 이런 공식이 나와?", "언제 쓰는 개념이야?", "자주 하는 실수는?", "예시 하나 더", "비슷한 개념과 차이는?", "더 어려운 문제 줘", "더 쉬운 문제 줘"];

  function followCard(c) {
    return `<section class="card follow">
      <h3>💬 ${c.name}, 더 궁금한 점이 있나요?</h3>
      <div class="suggest">${SUGGEST.map((s) => `<button class="chip sm" data-ask="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <div id="thread"></div>
      <div class="askbox small-box">
        <input id="fq" type="text" placeholder="예: 독립이랑 배반은 뭐가 달라? / 왜 n−1로 나눠?" autocomplete="off">
        <button id="fask">묻기</button>
      </div>
    </section>`;
  }

  function compareAnswer(id, text) {
    const others = search(text).map((c) => c.id).filter((x) => x !== id);
    let hit = null;
    // 질문에 개념 두 개가 나오면 그 둘을 먼저 비교, 아니면 지금 개념과 비교
    for (let i = 0; i < others.length && !hit; i++) for (let j = i + 1; j < others.length && !hit; j++)
      hit = COMPARE.find((cp) => cp.ids.includes(others[i]) && cp.ids.includes(others[j]));
    for (const o of others) { if (hit) break; hit = COMPARE.find((cp) => cp.ids.includes(id) && cp.ids.includes(o)); }
    if (hit) return `<b>${esc(hit.title)}</b><br>${nl(hit.a)}`;
    const mine = COMPARE.filter((cp) => cp.ids.includes(id));
    if (mine.length === 1) return `<b>${esc(mine[0].title)}</b><br>${nl(mine[0].a)}`;
    if (mine.length) return `어떤 개념과 비교할까요? ${mine.map((cp) => `<button class="chip sm" data-ask="${esc(cp.title)} 차이">${esc(cp.title)}</button>`).join(" ")}`;
    return `이 개념과 비교한 설명은 아직 준비되어 있지 않아요. 선생님께 질문해 보세요.`;
  }

  function answerFollow(id, text) {
    const c = byId(id), f = (window.FAQ || {})[id] || {};
    const intent = intentOf(text);
    // 1) 개념별 자주 묻는 질문(키워드 일치)
    const faqHit = (f.faq || []).find((x) => x.k.some((k) => norm(text).includes(norm(k))));
    if (faqHit && intent !== "compare") return nl(faqHit.a);
    switch (intent) {
      case "compare": return compareAnswer(id, text);
      case "why": return f.why ? nl(f.why) : nl(c.summary);
      case "when": return f.when ? nl(f.when) : nl(c.summary);
      case "mistake": return f.mistakes ? `<ul>${f.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : "준비된 내용이 없어요.";
      case "formula": return `<div class="formula">${esc(c.formula)}</div>`;
      case "exam": {
        const l = examList(id);
        return l.length ? `이 개념이 나온 수능 문항: ${l.map((e) => `${e.year}학년도 ${e.number}번`).join(", ")}<br><span class="muted small">아래 '관련 수능 기출'에서 문제 보기와 풀이를 볼 수 있어요.</span>` : "등록된 기출이 아직 없어요.";
      }
      case "example": {
        const p = makeProblems(id, "easy", 1)[0];
        return p ? `예시를 하나 더 들어 볼게요.${problemHTML(p, true, id, "easy")}` : nl(c.example);
      }
      case "problem": {
        const lv = /어려운|심화|상\s*수준|난이도\s*상/.test(text) ? "hard" : /쉬운|기초|하\s*수준|난이도\s*하/.test(text) ? "easy" : "mid";
        const label = { easy: "하", mid: "중", hard: "상" }[lv];
        const p = makeProblems(id, lv, 1)[0];
        return p ? `<span class="badge sm lv-${label}">${label}</span> 수준 문제예요.${problemHTML(p, false, id, lv)}` : "이 수준의 문제 틀이 아직 없어요.";
      }
    }
    return null;
  }

  function follow(text) {
    text = text.trim();
    if (!text || !current) return;
    const intent = intentOf(text);
    const found = search(text);
    // 다른 개념 이름만 물어본 경우 → 그 개념으로 이동
    if (!intent && found.length && found[0].id !== current && !(FAQ[current]?.faq || []).some((x) => x.k.some((k) => norm(text).includes(norm(k))))) {
      show(found[0].id); return;
    }
    // 다른 개념에 대해 '왜/실수' 등을 물은 경우 → 그 개념 기준으로 답
    let target = current;
    if (intent && intent !== "compare" && found.length && found[0].id !== current && norm(text).includes(norm(found[0].name))) target = found[0].id;
    Progress.log({ type: "ask", id: target });
    let ans = answerFollow(target, text);
    if (ans === null) ans = `준비된 답으로는 해결하기 어려운 질문이에요. "왜 이런 공식이 나와?", "자주 하는 실수는?", "○○와 차이는?"처럼 물어보거나, AI에게 이어서 물어보세요.` + aiLinks(conceptPrompt(target, text));
    else if (!["problem", "example", "exam"].includes(intent)) ans += `<details class="more-ai"><summary>🤖 더 자세히 AI에게 묻기</summary>${aiLinks(conceptPrompt(target, text))}</details>`;
    if (target !== current) ans = `<span class="muted small">[${byId(target).name}]</span><br>` + ans;
    $("#thread").insertAdjacentHTML("beforeend", `<div class="qa"><div class="me">${esc(text)}</div><div class="bot">${ans}</div></div>`);
    $("#thread").lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
    $("#fq").value = "";
  }

  function show(id, said) {
    const c = byId(id);
    current = id;
    said = said || `${c.name} 알려 줘`;
    Progress.log({ type: "view", id });
    addHist(said, id);
    const related = CONCEPTS.filter((x) => x.unit === c.unit && x.id !== c.id);
    $("#result").innerHTML = userBubble(said) + `
      <section class="card bot-bubble">
        <div class="unit-tag">${c.unit}</div>
        <h2>${c.name}</h2>
        <p>${esc(c.summary)}</p>
        <div class="formula">${esc(c.formula)}</div>
        <p><b>예시</b> ${esc(c.example)}</p>
        <ul class="tips">${c.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="related">같은 단원: ${related.map((r) => `<button class="chip sm" data-go="${r.id}">${r.name}</button>`).join("")}</div>
      </section>
      ${followCard(c)}
      <section class="card"><h3>✏️ 수준별 연습문제</h3>
        <p class="muted small">숫자를 바꿔 자동으로 만든 문제예요. 정답은 계산으로 구했지만 수업에 쓰기 전에 확인해 주세요. <a href="worksheet.html?v=18&c=${c.id}" target="_blank" rel="noopener">🖨️ 이 개념으로 학습지 만들기</a></p>
        ${practiceHTML(c)}</section>
      <section class="card"><h3>📝 관련 수능 기출</h3>${examsHTML(c)}</section>`;
    $("#fq").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) follow($("#fq").value); });
    $("#fask").addEventListener("click", () => follow($("#fq").value));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function ask() {
    const q = $("#q").value.trim();
    if (!q) return;
    const found = search(q), intent = intentOf(q);
    // 개념을 보고 있는 중에 후속 질문 형태로 물은 경우 → 추가 질문으로 처리
    $("#q").value = "";
    if (current && (intent || !found.length) && (!found.length || found[0].id === current || intent === "compare")) {
      follow(q); return;
    }
    if (!found.length) {
      current = null;
      addHist(q, null);
      $("#result").innerHTML = userBubble(q) + `<section class="card bot-bubble"><p>어떤 개념에 대한 질문인지 찾지 못했어요. 개념 이름(예: 조건부확률, 이항분포, 중복조합)을 넣어 다시 물어보거나, 아래 목록에서 골라 주세요.</p>
        <details open><summary>📚 개념 목록</summary>${conceptListHTML()}</details>
        <details class="more-ai"><summary>🤖 AI에게 바로 물어보기</summary>${aiLinks(`나는 고등학교 '확률과 통계'를 공부하는 학생이야.\n${profileBlock()}질문: ${q}\n\n고등학교 교육과정 범위에서, 고등학생이 이해할 수 있게 단계별로 설명해 줘.`)}</details></section>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    show(found[0].id, q);
    if (intent) follow(q); // "조건부확률 왜 그래?", "독립이랑 배반 차이"처럼 개념+질문을 한 번에 물은 경우
    if (found.length > 1) {
      $("#result").insertAdjacentHTML("afterbegin", `<div class="also">혹시 이 개념을 찾으셨나요? ${found.slice(1, 4).map((r) => `<button class="chip sm" data-go="${r.id}">${r.name}</button>`).join("")}</div>`);
    }
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.go) show(t.dataset.go);
    if (t.dataset.q) { $("#q").value = t.dataset.q; ask(); }
    if (t.dataset.hist) { const h = HIST[+t.dataset.hist]; if (h.id) show(h.id, h.text); else { $("#q").value = h.text; ask(); } }
    if (t.id === "go-home") welcome();
    if (t.id === "go-worksheet") window.open(`worksheet.html?v=18${current ? "&c=" + current : ""}`, "_blank", "noopener");
    if (t.dataset.ask) follow(t.dataset.ask);
    if (t.dataset.pact) problemAsk(t.dataset.pid, t.dataset.pact);
    if (t.dataset.copy !== undefined) {
      const txt = t.dataset.copy;
      const done = () => { if (t.tagName === "BUTTON") { const o = t.textContent; t.textContent = "복사됨 ✓"; setTimeout(() => (t.textContent = o), 1500); } };
      try { navigator.clipboard.writeText(txt).then(done, () => {}); } catch (err) { /* 복사가 안 되는 환경 */ }
    }
    if (t.classList.contains("regen")) $(`#plist-${t.dataset.lv}`).innerHTML = threeHTML(t.dataset.id, t.dataset.lv);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing && e.target.id && e.target.id.startsWith("in-p")) problemAsk(e.target.id.slice(3), "ask");
    if (e.key === "Enter" && !e.isComposing && e.target.id && e.target.id.startsWith("ans-p")) checkAnswer(e.target.id.slice(4));
  });
  function showProgress() {
    current = null;
    $("#result").innerHTML = userBubble("내 학습 기록 보여 줘") + Progress.render();
    const tp = tutorPrompts();
    $("#result").querySelectorAll("section")[2].insertAdjacentHTML("afterend", `<section class="card"><h3>🤖 AI 튜터와 맞춤 학습</h3>
      <p class="muted small">내 학습 기록을 바탕으로 ChatGPT나 Claude에게 맞춤 학습을 요청해요. 원하는 활동을 고르면 요청 문장이 만들어져요.</p>
      <div class="ai-btns">${tp.map((x, i) => `<button class="chip" data-tutor="${i}">${x.title}</button>`).join("")}</div>
      <div id="tutor-box"></div></section>`);
    $("#result").querySelectorAll("[data-tutor]").forEach((b) => b.addEventListener("click", () => {
      const x = tp[+b.dataset.tutor];
      $("#tutor-box").innerHTML = `<p><b>${x.title}</b> <span class="muted small">${x.desc}</span></p>` + aiLinks(x.prompt);
    }));
    $("#prog-import").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      Progress.importFile(f, (msg) => { showProgress(); $("#prog-msg").textContent = msg; });
    });
    $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.id === "my-progress") showProgress();
    if (t.dataset.prog === "export") Progress.exportFile();
    if (t.dataset.prog === "reset" && confirm("이 기기에 저장된 학습 기록을 모두 지울까요? 되돌릴 수 없어요.")) { Progress.reset(); showProgress(); }
  });
  $("#ask").addEventListener("click", ask);
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) ask(); });
  welcome();
})();
