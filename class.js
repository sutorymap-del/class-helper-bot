// 교사용 학급 분석: 학생 기록 파일(JSON) 여러 개를 이 브라우저 안에서만 읽어 분석합니다.
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const STUDENTS = []; // { name, log, a }

  function readFile(f) {
    return new Promise((res) => {
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result), log = Array.isArray(d) ? d : d.log;
          if (!Array.isArray(log)) throw new Error();
          res({ name: f.name.replace(/\.json$/i, ""), log });
        } catch (e) { res({ name: f.name, error: true }); }
      };
      r.readAsText(f);
    });
  }

  $("#files").addEventListener("change", async (e) => {
    const bad = [];
    for (const f of e.target.files) {
      const s = await readFile(f);
      if (s.error) { bad.push(s.name); continue; }
      const i = STUDENTS.findIndex((x) => x.name === s.name);
      s.a = Progress.analyze(s.log);
      if (i >= 0) STUDENTS[i] = s; else STUDENTS.push(s);
    }
    e.target.value = "";
    $("#loaded").innerHTML = `불러온 학생: <b>${STUDENTS.length}명</b>` + (bad.length ? ` <span class="warn">· 읽지 못한 파일: ${bad.map(esc).join(", ")}</span>` : "");
    render();
  });
  $("#clear").addEventListener("click", () => { STUDENTS.length = 0; $("#loaded").textContent = ""; $("#out").innerHTML = ""; });

  function render() {
    if (!STUDENTS.length) { $("#out").innerHTML = ""; return; }
    const all = STUDENTS.flatMap((s) => s.a.solves);
    const total = all.length, ok = all.filter((e) => e.correct).length;
    const avgSelf = Math.round(STUDENTS.reduce((t, s) => t + s.a.selfRate, 0) / STUDENTS.length);
    const grown = STUDENTS.filter((s) => s.a.total >= 6 && s.a.late.acc > s.a.early.acc).length;

    // 개념별 학급 현황
    const rows = CONCEPTS.map((c) => {
      const per = STUDENTS.map((s) => s.a.byConcept[c.id]).filter((b) => b.solves.length);
      const sv = per.flatMap((b) => b.solves);
      const weak = per.filter((b) => b.solves.length >= 2 && b.score < 0.5).length;
      return { c, tried: per.length, n: sv.length, acc: pct(sv.filter((e) => e.correct).length, sv.length), weak,
        helped: pct(sv.filter((e) => e.helped).length, sv.length) };
    });
    const reteach = rows.filter((r) => r.n >= 3).sort((x, y) => x.acc - y.acc).slice(0, 3);
    const untouched = rows.filter((r) => r.tried === 0);

    // 많이 틀린 기출
    const exam = {};
    for (const e of all.filter((e) => e.kind === "exam" && e.ref)) { (exam[e.ref] = exam[e.ref] || { n: 0, ok: 0 }); exam[e.ref].n++; if (e.correct) exam[e.ref].ok++; }
    const hardExams = Object.entries(exam).filter(([, v]) => v.n >= 2).sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n).slice(0, 5);

    $("#out").innerHTML = `
      <section class="card"><h2>2. 학급 요약</h2>
        <div class="stats">
          <div><b>${STUDENTS.length}명</b><span>학생 수</span></div>
          <div><b>${total}</b><span>푼 문제(전체)</span></div>
          <div><b>${pct(ok, total)}%</b><span>학급 정답률</span></div>
          <div><b>${avgSelf}%</b><span>스스로 푼 비율(평균)</span></div>
        </div>
        <p class="small">6문제 이상 푼 학생 중 <b>${grown}명</b>이 처음보다 최근 정답률이 올랐어요.</p>
      </section>

      <section class="card"><h2>3. 수업에서 다시 다룰 개념</h2>
        ${reteach.length ? `<ul class="top">${reteach.map((r) => `<li><b>${r.c.name}</b> — 학급 정답률 ${r.acc}%, 보충 필요 학생 ${r.weak}명, 힌트·풀이 사용 ${r.helped}%</li>`).join("")}</ul>` : `<p class="muted">개념별로 3문제 이상 풀이 기록이 쌓이면 나타나요.</p>`}
        ${hardExams.length ? `<p><b>많이 틀린 수능 기출</b></p><ul class="top">${hardExams.map(([k, v]) => `<li>${esc(k.replace("대학수학능력시험 수학 영역(확률과 통계)", "수능"))} — 풀이 ${v.n}회 중 정답 ${v.ok}회 (${pct(v.ok, v.n)}%)</li>`).join("")}</ul>` : ""}
        ${untouched.length ? `<p class="small muted">아직 아무도 풀지 않은 개념: ${untouched.map((r) => `<span class="tag">${r.c.name}</span>`).join("")}</p>` : ""}
      </section>

      <section class="card"><h2>4. 개념별 학급 현황</h2>
        <div class="tbl-wrap"><table><thead><tr><th>단원</th><th>개념</th><th class="num">푼 학생</th><th class="num">푼 문제</th><th>정답률</th><th class="num">보충 필요</th><th class="num">힌트 사용</th></tr></thead><tbody>
        ${rows.map((r) => `<tr><td class="muted">${r.c.unit}</td><td>${r.c.name}</td><td class="num">${r.tried}</td><td class="num">${r.n}</td>
          <td>${r.n ? `<span class="meter"><span style="width:${r.acc}%"></span></span> ${r.acc}%` : "–"}</td>
          <td class="num ${r.weak ? "warn" : ""}">${r.weak || "–"}</td><td class="num">${r.n ? r.helped + "%" : "–"}</td></tr>`).join("")}
        </tbody></table></div>
        <p class="muted small">보충 필요: 그 개념을 2문제 이상 풀었고 숙달도(수준별 가중 정답률)가 50% 미만인 학생 수</p>
      </section>

      <section class="card"><h2>5. 학생별 현황</h2>
        <div class="tbl-wrap"><table id="stbl"><thead><tr><th>학생</th><th class="num">푼 문제</th><th class="num">정답률</th><th class="num">스스로 푼 비율</th><th class="num">성장(처음→최근)</th><th>약한 개념</th><th class="num">공부한 날</th><th class="num">마지막 학습</th></tr></thead><tbody>
        ${STUDENTS.map((s) => {
          const a = s.a;
          const weak = Object.values(a.byConcept).filter((b) => b.solves.length >= 2 && b.score < 0.5).map((b) => b.c.name);
          const last = s.log.length ? new Date(Math.max(...s.log.map((e) => e.t))) : null;
          const g = a.total >= 6 ? a.late.acc - a.early.acc : null;
          return `<tr><td><b>${esc(s.name)}</b></td><td class="num">${a.total}</td><td class="num">${pct(a.correct, a.total)}%</td><td class="num">${a.selfRate}%</td>
            <td class="num">${g === null ? "–" : `<span class="${g > 0 ? "good" : g < 0 ? "warn" : ""}">${a.early.acc}%→${a.late.acc}%</span>`}</td>
            <td>${weak.length ? weak.map((w) => `<span class="tag">${w}</span>`).join("") : "–"}</td>
            <td class="num">${a.activeDays}</td><td class="num">${last ? `${last.getMonth() + 1}/${last.getDate()}` : "–"}</td></tr>`;
        }).join("")}
        </tbody></table></div>
        <p><button class="btn" id="csv">학생별 현황 CSV로 저장</button></p>
      </section>`;
    $("#csv").addEventListener("click", saveCsv);
  }

  function saveCsv() {
    const head = ["학생", "푼 문제", "정답률(%)", "스스로 푼 비율(%)", "처음 정답률(%)", "최근 정답률(%)", "약한 개념", "공부한 날"];
    const lines = [head.join(",")].concat(STUDENTS.map((s) => {
      const a = s.a, weak = Object.values(a.byConcept).filter((b) => b.solves.length >= 2 && b.score < 0.5).map((b) => b.c.name).join(" / ");
      return [s.name, a.total, pct(a.correct, a.total), a.selfRate, a.early.acc, a.late.acc, weak, a.activeDays].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",");
    }));
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv" });
    const el = document.createElement("a");
    el.href = URL.createObjectURL(blob); el.download = "확통봇-학급분석.csv"; document.body.appendChild(el); el.click(); el.remove();
  }
})();
