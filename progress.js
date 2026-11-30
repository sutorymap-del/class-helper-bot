// 내 학습 기록과 성장 분석
// - 기록은 이 기기의 브라우저(localStorage)에만 저장됩니다. 서버로 보내지 않습니다.
// - 기록 내보내기(파일 저장)·불러오기로 다른 기기에서 이어 쓰거나 선생님께 제출할 수 있습니다.
(function () {
  const KEY = "hwt-progress-v1";
  const W = { "하": 1, "중": 2, "상": 3 };
  const LV = { easy: "하", mid: "중", hard: "상" };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }
  let LOG = load();
  function log(ev) { ev.t = Date.now(); LOG.push(ev); if (LOG.length > 5000) LOG = LOG.slice(-5000); save(LOG); }

  // ── 채점 ──
  const CIRCLE = { "①": 1, "②": 2, "③": 3, "④": 4, "⑤": 5 };
  function nums(str) {
    str = String(str).replace(/[①②③④⑤]/g, (c) => " " + CIRCLE[c] + " ").replace(/−/g, "-").replace(/\s+/g, " ");
    const out = [];
    str.replace(/-?\d+(?:\.\d+)?(?:\s*\/\s*-?\d+(?:\.\d+)?)?/g, (m) => {
      const [a, b] = m.split("/").map((x) => parseFloat(x));
      out.push(b === undefined ? a : a / b);
    });
    return out;
  }
  const same = (x, y) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)) || Math.abs(x - y) < 1e-9;
  // expected: "④ 84", "13/15", "94.12 ≤ m ≤ 105.88", "11.4명 (약 11명)"
  function check(given, expected) {
    const g = nums(given), e = nums(expected);
    if (!g.length || !e.length) return null;
    if (/≤/.test(expected)) return g.length >= 2 && same(g[0], e[0]) && same(g[1], e[1]);
    return e.some((v) => same(g[0], v));
  }

  // ── 분석 ──
  const day = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  function analyze(L) {
    L = L || LOG;
    const solves = L.filter((e) => e.type === "solve");
    const byConcept = {};
    for (const c of CONCEPTS) byConcept[c.id] = { c, solves: [], views: 0, asks: 0 };
    for (const e of L) {
      for (const id of e.ids || [e.id]) {
        const b = byConcept[id]; if (!b) continue;
        if (e.type === "solve") b.solves.push(e); else if (e.type === "view") b.views++; else if (e.type === "ask") b.asks++;
      }
    }
    for (const b of Object.values(byConcept)) {
      const s = b.solves, recent = s.slice(-10);
      const wsum = recent.reduce((a, e) => a + W[e.level], 0);
      b.score = wsum ? recent.reduce((a, e) => a + (e.correct ? W[e.level] : 0), 0) / wsum : 0;
      b.acc = pct(s.filter((e) => e.correct).length, s.length);
      b.lv = {}; for (const l of ["하", "중", "상"]) { const x = s.filter((e) => e.level === l); b.lv[l] = { n: x.length, ok: x.filter((e) => e.correct).length }; }
      if (s.length >= 4) { const h = Math.floor(s.length / 2); b.growth = pct(s.slice(h).filter((e) => e.correct).length, s.length - h) - pct(s.slice(0, h).filter((e) => e.correct).length, h); }
      b.status = !s.length ? (b.views ? "개념만 봄" : "아직 안 함") : s.length < 3 ? "시작함" :
        b.score >= 0.9 && b.lv["상"].ok > 0 ? "숙달" : b.score >= 0.7 ? "익숙함" : b.score >= 0.4 ? "연습 중" : "보충 필요";
    }
    const now = Date.now(), WEEK = 7 * 864e5;
    const thisW = solves.filter((e) => now - e.t < WEEK), prevW = solves.filter((e) => now - e.t >= WEEK && now - e.t < 2 * WEEK);
    const third = Math.max(1, Math.floor(solves.length / 3));
    const early = solves.slice(0, third), late = solves.slice(-third);
    const days = {};
    for (const e of solves) { const d = day(e.t); (days[d] = days[d] || { n: 0, ok: 0 }); days[d].n++; if (e.correct) days[d].ok++; }
    return {
      solves, byConcept, days,
      total: solves.length, correct: solves.filter((e) => e.correct).length,
      selfRate: pct(solves.filter((e) => !e.helped).length, solves.length),
      activeDays: new Set(L.map((e) => day(e.t))).size,
      thisW: { n: thisW.length, acc: pct(thisW.filter((e) => e.correct).length, thisW.length) },
      prevW: { n: prevW.length, acc: pct(prevW.filter((e) => e.correct).length, prevW.length) },
      early: { acc: pct(early.filter((e) => e.correct).length, early.length), self: pct(early.filter((e) => !e.helped).length, early.length) },
      late: { acc: pct(late.filter((e) => e.correct).length, late.length), self: pct(late.filter((e) => !e.helped).length, late.length) },
      examN: solves.filter((e) => e.kind === "exam").length, examOk: solves.filter((e) => e.kind === "exam" && e.correct).length
    };
  }

  // ── 화면 ──
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STATUS_CLASS = { "숙달": "st-4", "익숙함": "st-3", "연습 중": "st-2", "보충 필요": "st-1", "시작함": "st-0", "개념만 봄": "st-0", "아직 안 함": "st-x" };

  function chart(days) {
    const keys = Object.keys(days).sort().slice(-14);
    if (keys.length < 2) return `<p class="muted small">이틀 이상 문제를 풀면 날짜별 정답률 그래프가 나타나요.</p>`;
    const Wd = 640, H = 170, pad = 28, bw = (Wd - pad * 2) / keys.length;
    let bars = "", pts = [];
    keys.forEach((k, i) => {
      const d = days[k], acc = d.ok / d.n, x = pad + i * bw, h = (H - 50) * acc;
      bars += `<rect x="${x + bw * 0.2}" y="${H - 30 - h}" width="${bw * 0.6}" height="${h}" rx="3" class="bar"><title>${k}: ${d.ok}/${d.n} (${Math.round(acc * 100)}%)</title></rect>`;
      bars += `<text x="${x + bw / 2}" y="${H - 14}" class="lbl">${k.slice(5).replace("-", "/")}</text>`;
      bars += `<text x="${x + bw / 2}" y="${H - 34 - h}" class="val">${Math.round(acc * 100)}</text>`;
      pts.push(`${x + bw / 2},${H - 30 - h}`);
    });
    return `<svg viewBox="0 0 ${Wd} ${H}" class="chart" role="img" aria-label="날짜별 정답률">
      <line x1="${pad}" y1="${H - 30}" x2="${Wd - pad}" y2="${H - 30}" class="axis"/>${bars}
      <polyline points="${pts.join(" ")}" class="trend"/></svg>
      <p class="muted small">막대: 그날 푼 문제의 정답률(%) · 최근 14일</p>`;
  }

  function summaryText(a) {
    if (!a.total) return "아직 채점한 문제가 없어요. 연습문제나 기출에서 <b>내 답</b>을 입력하고 채점해 보세요. 기록이 쌓이면 성장 분석을 보여 드려요.";
    const lines = [];
    lines.push(`지금까지 <b>${a.activeDays}일</b> 동안 <b>${a.total}문제</b>를 풀었고, 전체 정답률은 <b>${pct(a.correct, a.total)}%</b>예요.`);
    if (a.total >= 6) {
      const d = a.late.acc - a.early.acc, ds = a.late.self - a.early.self;
      lines.push(d > 0 ? `처음 푼 문제들보다 최근 문제의 정답률이 <b>${d}%p 올랐어요</b> (${a.early.acc}% → ${a.late.acc}%). 👏` :
        d < 0 ? `최근 정답률이 처음보다 ${-d}%p 낮아졌어요 (${a.early.acc}% → ${a.late.acc}%). 더 어려운 수준에 도전 중이라면 자연스러운 일이에요.` :
          `처음과 최근의 정답률이 비슷해요 (${a.late.acc}%).`);
      if (ds > 0) lines.push(`힌트나 풀이를 보지 않고 스스로 푼 비율도 ${a.early.self}% → ${a.late.self}%로 늘었어요.`);
    }
    if (a.thisW.n && a.prevW.n) lines.push(`이번 주 ${a.thisW.n}문제(정답률 ${a.thisW.acc}%), 지난주 ${a.prevW.n}문제(정답률 ${a.prevW.acc}%)를 풀었어요.`);
    if (a.examN) lines.push(`수능 기출은 ${a.examN}문제 중 ${a.examOk}문제를 맞혔어요.`);
    return lines.join("<br>");
  }

  function adviceHTML(a) {
    const list = Object.values(a.byConcept);
    const tried = list.filter((b) => b.solves.length >= 3);
    const weak = tried.filter((b) => b.score < 0.7).sort((x, y) => x.score - y.score).slice(0, 3);
    const strong = tried.filter((b) => b.score >= 0.7).sort((x, y) => y.score - x.score).slice(0, 3);
    const levelUp = tried.filter((b) => b.score >= 0.8 && b.lv["상"].n === 0).slice(0, 3);
    const untouched = list.filter((b) => !b.solves.length).slice(0, 4);
    const chip = (b) => `<button class="chip sm" data-go="${b.c.id}">${b.c.name}</button>`;
    let h = "";
    if (strong.length) h += `<p>💪 <b>잘하는 개념</b> ${strong.map(chip).join(" ")}</p>`;
    if (weak.length) h += `<p>🔧 <b>보충이 필요한 개념</b> ${weak.map(chip).join(" ")}<br><span class="muted small">개념 설명과 '자주 하는 실수'를 다시 보고, '하' 수준부터 다시 풀어 보세요.</span></p>`;
    if (levelUp.length) h += `<p>🚀 <b>한 단계 위에 도전해 볼 개념</b> ${levelUp.map(chip).join(" ")}<br><span class="muted small">정답률이 높아요. '상' 수준 문제나 관련 수능 기출에 도전해 보세요.</span></p>`;
    if (untouched.length) h += `<p>🗺️ <b>아직 풀어 보지 않은 개념</b> ${untouched.map(chip).join(" ")}</p>`;
    return h || `<p class="muted">한 개념에서 3문제 이상 풀면 개념별 맞춤 조언이 나타나요.</p>`;
  }

  function tableHTML(a) {
    const units = [...new Set(CONCEPTS.map((c) => c.unit))];
    return units.map((u) => {
      const rows = CONCEPTS.filter((c) => c.unit === u).map((c) => {
        const b = a.byConcept[c.id];
        const lvs = ["하", "중", "상"].map((l) => b.lv[l].n ? `${b.lv[l].ok}/${b.lv[l].n}` : "–").join(" · ");
        const g = b.growth === undefined ? "" : b.growth > 0 ? `<span class="up">▲${b.growth}</span>` : b.growth < 0 ? `<span class="down">▼${-b.growth}</span>` : "–";
        return `<tr><td><button class="chip sm" data-go="${c.id}">${c.name}</button></td>
          <td><span class="st ${STATUS_CLASS[b.status]}">${b.status}</span></td>
          <td><div class="meter"><span style="width:${Math.round(b.score * 100)}%"></span></div></td>
          <td class="num">${lvs}</td><td class="num">${g}</td></tr>`;
      }).join("");
      return `<h4>${u}</h4><div class="tbl-wrap"><table class="ptable"><thead><tr><th>개념</th><th>상태</th><th>숙달도</th><th>하 · 중 · 상 (맞힘/푼 수)</th><th>성장</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }).join("");
  }

  function render() {
    const a = analyze();
    return `
      <section class="card no-math">
        <h2>📈 내 학습 기록과 성장 분석</h2>
        <p>${summaryText(a)}</p>
        <div class="stats">
          <div><b>${a.total}</b><span>푼 문제</span></div>
          <div><b>${pct(a.correct, a.total)}%</b><span>정답률</span></div>
          <div><b>${a.selfRate}%</b><span>스스로 푼 비율</span></div>
          <div><b>${a.activeDays}</b><span>공부한 날</span></div>
        </div>
      </section>
      <section class="card no-math"><h3>📊 날짜별 정답률</h3>${chart(a.days)}</section>
      <section class="card no-math"><h3>🧭 다음에 할 일</h3>${adviceHTML(a)}</section>
      <section class="card no-math"><h3>📚 개념별 숙달도</h3>
        <p class="muted small">숙달도는 최근 10문제를 수준별로 가중(하 1, 중 2, 상 3)해 계산해요. '성장'은 그 개념에서 처음 절반과 나중 절반 문제의 정답률 차이(%p)예요. '숙달'은 상 수준 문제를 맞혀야 받을 수 있어요.</p>
        ${tableHTML(a)}</section>
      <section class="card no-math"><h3>💾 기록 관리</h3>
        <p class="muted small">기록은 <b>이 기기의 이 브라우저에만</b> 저장되고 다른 곳으로 보내지 않아요. 다른 기기에서 이어 하거나 선생님께 제출하려면 파일로 내보내세요. 공용 컴퓨터라면 다 쓴 뒤 기록을 내보내고 지워 주세요.</p>
        <div class="ai-btns">
          <button class="chip" data-prog="export">기록 내보내기(파일)</button>
          <label class="chip">기록 불러오기<input type="file" accept=".json,application/json" id="prog-import" hidden></label>
          <button class="chip" data-prog="reset">기록 모두 지우기</button>
        </div>
        <p class="muted small" id="prog-msg"></p>
        <p class="small">👩‍🏫 선생님이라면: 학생들이 내보낸 기록 파일을 모아 <a href="class.html" target="_blank" rel="noopener">학급 분석</a>에서 한꺼번에 볼 수 있어요. 수업용 문제지는 <a href="worksheet.html" target="_blank" rel="noopener">학습지 만들기</a>에서 인쇄할 수 있어요.</p>
      </section>`;
  }

  function exportFile() {
    const blob = new Blob([JSON.stringify({ app: "확통 개념 도우미", version: 1, exportedAt: new Date().toISOString(), log: LOG }, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `확통-학습기록-${day(Date.now())}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function importFile(file, done) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result), list = Array.isArray(data) ? data : data.log;
        if (!Array.isArray(list)) throw new Error();
        const seen = new Set(LOG.map((e) => e.t + e.type + e.id));
        const add = list.filter((e) => e && e.t && e.type && !seen.has(e.t + e.type + e.id));
        LOG = LOG.concat(add).sort((x, y) => x.t - y.t); save(LOG);
        done(`${add.length}개의 기록을 불러왔어요.`);
      } catch (e) { done("이 파일은 학습 기록 파일이 아니에요."); }
    };
    r.readAsText(file);
  }
  function reset() { LOG = []; save(LOG); }


  // AI에게 넘길 학습 기록 요약 (이름 등 개인정보 없음)
  function profileText() {
    const a = analyze();
    if (!a.total) return "";
    const tried = Object.values(a.byConcept).filter((b) => b.solves.length);
    const fmt = (b) => `${b.c.name}(${b.status}, 정답률 ${b.acc}%, 푼 문제 ${b.solves.length}개)`;
    const weak = tried.filter((b) => b.solves.length >= 2 && b.score < 0.7).sort((x, y) => x.score - y.score).slice(0, 3);
    const strong = tried.filter((b) => b.score >= 0.7).sort((x, y) => y.score - x.score).slice(0, 3);
    let t = `전체 ${a.total}문제, 정답률 ${pct(a.correct, a.total)}%, 힌트·풀이 없이 스스로 푼 비율 ${a.selfRate}%`;
    if (a.total >= 6) t += `, 처음→최근 정답률 ${a.early.acc}%→${a.late.acc}%`;
    if (strong.length) t += `\n잘하는 개념: ${strong.map(fmt).join(", ")}`;
    if (weak.length) t += `\n약한 개념: ${weak.map(fmt).join(", ")}`;
    return t;
  }
  function weakList() {
    const a = analyze();
    const tried = Object.values(a.byConcept).filter((b) => b.solves.length);
    return {
      weak: tried.filter((b) => b.solves.length >= 2 && b.score < 0.7).sort((x, y) => x.score - y.score).slice(0, 3).map((b) => b.c),
      tried: tried.map((b) => b.c),
      untouched: Object.values(a.byConcept).filter((b) => !b.solves.length).map((b) => b.c)
    };
  }
  window.Progress = { profileText, weakList, log, check, render, exportFile, importFile, reset, LV, analyze, get count() { return LOG.length; } };
})();
