// 확통 개념 도우미 - 화면 동작
(function () {
  const $ = (s) => document.querySelector(s);
  const norm = (t) => t.toLowerCase().replace(/\s+/g, "");
  const LEVELS = [["easy", "하"], ["mid", "중"], ["hard", "상"]];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // 질문에서 개념 찾기: 개념 이름/키워드가 포함되면 점수 부여 (긴 키워드일수록 높게)
  function search(query) {
    const q = norm(query);
    if (!q) return [];
    return CONCEPTS.map((c) => {
      let score = 0;
      [c.name, ...c.keywords].forEach((k) => {
        const nk = norm(k);
        if (nk && q.includes(nk)) score += nk.length + (k === c.name ? 5 : 0);
        else if (nk.length >= 2 && nk.includes(q)) score += q.length; // 짧게 물어본 경우
      });
      return { c, score };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.c);
  }

  function renderChips() {
    const units = [...new Set(CONCEPTS.map((c) => c.unit))];
    $("#chips").innerHTML = units.map((u) => `
      <div class="unit"><span class="unit-name">${u}</span>
        ${CONCEPTS.filter((c) => c.unit === u).map((c) => `<button class="chip" data-id="${c.id}">${c.name}</button>`).join("")}
      </div>`).join("");
    $("#chips").addEventListener("click", (e) => {
      const id = e.target.dataset.id;
      if (id) { $("#q").value = CONCEPTS.find((c) => c.id === id).name; show(id); }
    });
  }

  // 서로 다른 문제 3개 만들기 (같은 문제가 겹치지 않게 여러 번 시도)
  function threeHTML(conceptId, level) {
    const g = GENERATORS[conceptId] && GENERATORS[conceptId][level];
    if (!g) return `<li class="muted">아직 이 수준의 문제 틀이 없어요.</li>`;
    const seen = new Set(), list = [];
    for (let t = 0; t < 60 && list.length < 3; t++) {
      const p = g();
      if (!seen.has(p.q) || t > 50) { seen.add(p.q); list.push(p); }
    }
    return list.map((p) => `<li>${problemHTML(p)}</li>`).join("");
  }

  function problemHTML(p) {
    return `<p class="pq">${esc(p.q)}</p>
      <details><summary>정답과 풀이 보기</summary>
        <p class="pa"><b>정답:</b> ${esc(p.a)}</p>
        <pre class="ps">${esc(p.s)}</pre>
      </details>`;
  }

  function practiceHTML(c) {
    return LEVELS.map(([lv, label]) => `
      <div class="level level-${lv}">
        <div class="level-head"><span class="badge">${label}</span>
          <button class="regen" data-id="${c.id}" data-lv="${lv}">새 문제 3개</button></div>
        <ol class="plist" id="plist-${lv}">
          ${threeHTML(c.id, lv)}
        </ol>
      </div>`).join("");
  }

  function examsHTML(c) {
    const list = (window.EXAMS || []).filter((e) => e.concepts.includes(c.id))
      .sort((a, b) => b.year - a.year || a.number - b.number);
    if (!list.length) return `<p class="muted">아직 이 개념에 등록된 기출문제가 없어요. <code>exams.js</code>에 추가하면 여기에 나타나요.</p>`;
    return `<ul class="exams">${list.map((e) => `
      <li><b>${e.year} ${esc(e.exam)} ${e.number}번</b> <span class="badge sm">${esc(e.level || "")}</span>
        <div>${esc(e.point || "")}</div>${e.answer ? `<details><summary>정답</summary>${esc(e.answer)}</details>` : ""}</li>`).join("")}
      </ul><p class="muted small">문제 원문은 <a href="${EXAM_SOURCE_URL}" target="_blank" rel="noopener">한국교육과정평가원</a>에서 확인하세요.</p>`;
  }

  function show(id) {
    const c = CONCEPTS.find((x) => x.id === id);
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
      <section class="card"><h3>📝 관련 수능 기출</h3>${examsHTML(c)}</section>
      <section class="card"><h3>✏️ 수준별 연습문제</h3>
        <p class="muted small">숫자를 바꿔 자동으로 만든 문제예요. 정답은 계산으로 구했지만 수업에 쓰기 전에 확인해 주세요.</p>
        ${practiceHTML(c)}</section>`;
    $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function ask() {
    const q = $("#q").value.trim();
    if (!q) return;
    const found = search(q);
    if (!found.length) {
      $("#result").innerHTML = `<section class="card"><h3>관련 개념을 찾지 못했어요</h3>
        <p>개념 이름(예: 조건부확률, 이항분포, 중복조합)을 넣어 다시 물어보거나, 위의 개념 버튼을 눌러 보세요.</p></section>`;
      return;
    }
    show(found[0].id);
    if (found.length > 1) {
      $("#result").insertAdjacentHTML("afterbegin", `<div class="also">혹시 이 개념을 찾으셨나요? ${found.slice(1, 4).map((r) => `<button class="chip sm" data-go="${r.id}">${r.name}</button>`).join("")}</div>`);
    }
  }

  document.addEventListener("click", (e) => {
    const go = e.target.dataset.go;
    if (go) show(go);
    if (e.target.classList.contains("regen")) {
      const { id, lv } = e.target.dataset;
      $(`#plist-${lv}`).innerHTML = threeHTML(id, lv);
    }
  });
  $("#ask").addEventListener("click", ask);
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Enter") ask(); });
  renderChips();
})();
