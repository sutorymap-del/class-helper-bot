// 확통 개념 도우미 - 화면 동작
(function () {
  const $ = (s) => document.querySelector(s);
  const norm = (t) => t.toLowerCase().replace(/\s+/g, "");
  const LEVELS = [["easy", "하"], ["mid", "중"], ["hard", "상"]];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nl = (t) => esc(t).replace(/\n/g, "<br>");
  const byId = (id) => CONCEPTS.find((c) => c.id === id);
  let current = null; // 지금 보고 있는 개념 id (추가 질문의 기준)

  // 질문에서 개념 찾기: 개념 이름/키워드가 포함되면 점수 부여 (긴 키워드일수록 높게)
  function search(query) {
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

  function renderChips() {
    const units = [...new Set(CONCEPTS.map((c) => c.unit))];
    $("#chips").innerHTML = units.map((u) => `
      <div class="unit"><span class="unit-name">${u}</span>
        ${CONCEPTS.filter((c) => c.unit === u).map((c) => `<button class="chip" data-go="${c.id}">${c.name}</button>`).join("")}
      </div>`).join("");
  }

  // ── 연습문제 ──
  function makeProblems(conceptId, level, n) {
    const g = GENERATORS[conceptId] && GENERATORS[conceptId][level];
    if (!g) return [];
    const seen = new Set(), list = [];
    for (let t = 0; t < 60 && list.length < n; t++) {
      const p = g();
      if (!seen.has(p.q) || t > 50) { seen.add(p.q); list.push(p); }
    }
    return list;
  }
  function problemHTML(p, open) {
    return `<p class="pq">${esc(p.q)}</p>
      <details${open ? " open" : ""}><summary>정답과 풀이 보기</summary>
        <p class="pa"><b>정답:</b> ${esc(p.a)}</p>
        <pre class="ps">${esc(p.s)}</pre>
      </details>`;
  }
  function threeHTML(id, lv) {
    const list = makeProblems(id, lv, 3);
    return list.length ? list.map((p) => `<li>${problemHTML(p)}</li>`).join("") : `<li class="muted">아직 이 수준의 문제 틀이 없어요.</li>`;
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
  function examsHTML(c) {
    const list = examList(c.id);
    if (!list.length) return `<p class="muted">아직 이 개념에 등록된 기출문제가 없어요.</p>`;
    return `<ul class="exams">${list.map((e) => `
      <li><b>${e.year}학년도 ${esc(e.exam)} ${e.number}번</b> <span class="badge sm lv-${esc(e.level || "")}">${esc(e.level || "")}</span>
        <div>${esc(e.point || "")}</div>${e.answer ? `<details><summary>정답</summary>${esc(e.answer)}</details>` : ""}</li>`).join("")}
      </ul><p class="muted small">문제 원문은 <a href="${EXAM_SOURCE_URL}" target="_blank" rel="noopener">한국교육과정평가원</a>에서 확인하세요.</p>`;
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
        return l.length ? `이 개념이 나온 수능 문항: ${l.map((e) => `${e.year}학년도 ${e.number}번`).join(", ")}<br><span class="muted small">위의 '관련 수능 기출'에서 핵심 포인트를 볼 수 있어요.</span>` : "등록된 기출이 아직 없어요.";
      }
      case "example": {
        const p = makeProblems(id, "easy", 1)[0];
        return p ? `예시를 하나 더 들어 볼게요.${problemHTML(p, true)}` : nl(c.example);
      }
      case "problem": {
        const lv = /어려운|심화|상\s*수준|난이도\s*상/.test(text) ? "hard" : /쉬운|기초|하\s*수준|난이도\s*하/.test(text) ? "easy" : "mid";
        const label = { easy: "하", mid: "중", hard: "상" }[lv];
        const p = makeProblems(id, lv, 1)[0];
        return p ? `<span class="badge sm lv-${label}">${label}</span> 수준 문제예요.${problemHTML(p)}` : "이 수준의 문제 틀이 아직 없어요.";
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
    let ans = answerFollow(target, text);
    if (ans === null) ans = `질문을 잘 이해하지 못했어요. 아래처럼 물어보거나 버튼을 눌러 보세요.<br><span class="muted small">"왜 이런 공식이 나와?", "자주 하는 실수는?", "○○와 차이는?", "더 어려운 문제 줘"</span><br><span class="muted small">준비된 답으로 해결되지 않는 질문은 선생님께 해 주세요.</span>`;
    if (target !== current) ans = `<span class="muted small">[${byId(target).name}]</span><br>` + ans;
    $("#thread").insertAdjacentHTML("beforeend", `<div class="qa"><div class="me">${esc(text)}</div><div class="bot">${ans}</div></div>`);
    $("#thread").lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });
    $("#fq").value = "";
  }

  function show(id) {
    const c = byId(id);
    current = id;
    const related = CONCEPTS.filter((x) => x.unit === c.unit && x.id !== c.id);
    $("#result").innerHTML = `
      <section class="card">
        <div class="unit-tag">${c.unit}</div>
        <h2>${c.name}</h2>
        <p>${esc(c.summary)}</p>
        <div class="formula">${esc(c.formula)}</div>
        <p><b>예시</b> ${esc(c.example)}</p>
        <ul class="tips">${c.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="related">같은 단원: ${related.map((r) => `<button class="chip sm" data-go="${r.id}">${r.name}</button>`).join("")}</div>
      </section>
      ${followCard(c)}
      <section class="card"><h3>📝 관련 수능 기출</h3>${examsHTML(c)}</section>
      <section class="card"><h3>✏️ 수준별 연습문제</h3>
        <p class="muted small">숫자를 바꿔 자동으로 만든 문제예요. 정답은 계산으로 구했지만 수업에 쓰기 전에 확인해 주세요.</p>
        ${practiceHTML(c)}</section>`;
    $("#fq").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) follow($("#fq").value); });
    $("#fask").addEventListener("click", () => follow($("#fq").value));
    $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function ask() {
    const q = $("#q").value.trim();
    if (!q) return;
    const found = search(q), intent = intentOf(q);
    // 개념을 보고 있는 중에 후속 질문 형태로 물은 경우 → 추가 질문으로 처리
    if (current && (intent || !found.length) && (!found.length || found[0].id === current || intent === "compare")) {
      follow(q); $("#q").value = ""; return;
    }
    if (!found.length) {
      $("#result").innerHTML = `<section class="card"><h3>관련 개념을 찾지 못했어요</h3>
        <p>개념 이름(예: 조건부확률, 이항분포, 중복조합)을 넣어 다시 물어보거나, 위의 개념 버튼을 눌러 보세요.</p></section>`;
      current = null;
      return;
    }
    show(found[0].id);
    if (intent && intent !== "compare") follow(q); // "조건부확률 왜 그래?" 처럼 개념+질문을 한 번에 물은 경우
    if (found.length > 1) {
      $("#result").insertAdjacentHTML("afterbegin", `<div class="also">혹시 이 개념을 찾으셨나요? ${found.slice(1, 4).map((r) => `<button class="chip sm" data-go="${r.id}">${r.name}</button>`).join("")}</div>`);
    }
  }

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.dataset.go) { $("#q").value = byId(t.dataset.go).name; show(t.dataset.go); }
    if (t.dataset.ask) follow(t.dataset.ask);
    if (t.classList.contains("regen")) $(`#plist-${t.dataset.lv}`).innerHTML = threeHTML(t.dataset.id, t.dataset.lv);
  });
  $("#ask").addEventListener("click", ask);
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) ask(); });
  renderChips();
})();
