// 수식 표시: 화면에 나온 문장 속 수식을 찾아 교과서 모양(KaTeX)으로 바꿉니다.
// - 데이터 파일(concepts.js 등)은 평소처럼 "5C2", "1/2", "x²", "√n", "P(B|A)" 처럼 써도 됩니다.
// - 인터넷이 없어 KaTeX를 불러오지 못하면 원래 글자 그대로 보입니다.
(function () {
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "ⁿ": "n", "ʳ": "r", "ᵏ": "k", "⁻": "-", "⁺": "+" };
  const SUB = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9", "ᵢ": "i", "ₖ": "k" };
  const SYM = [["−", "-"], ["×", "\\times "], ["÷", "\\div "], ["≤", "\\le "], ["≥", "\\ge "], ["≠", "\\ne "], ["∩", "\\cap "], ["∪", "\\cup "],
    ["∅", "\\varnothing "], ["σ", "\\sigma "], ["Σ", "\\sum "], ["⇔", "\\Leftrightarrow "], ["→", "\\to "], ["±", "\\pm "], ["≈", "\\approx "],
    ["∈", "\\in "], ["·", "\\cdot "], ["…", "\\cdots "], ["⋯", "\\cdots "], ["~", "\\sim "], ["ᶜ", "^{C}"], ["∞", "\\infty "]];

  // 수식 한 조각을 LaTeX로 바꾸기
  function toTex(s) {
    s = s.replace(/[{}%]/g, (c) => "\\" + c);                                   // 특수문자 처리
    s = s.replace(/\s{2,}/g, " \\quad ").replace(/,\s+/g, ",\\ ");               // 띄어쓰기 살리기
    s = s.replace(/([A-Za-z])\u0304/g, "\\overline{$1}");                         // X̄
    s = s.replace(/[₀-₉ᵢₖ]+/g, (m) => "_{" + [...m].map((c) => SUB[c]).join("") + "}");
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿʳᵏ⁻⁺]+/g, (m) => "^{" + [...m].map((c) => SUP[c]).join("") + "}");
    s = s.replace(/\^\(([^()]*)\)/g, "^{$1}").replace(/\^([A-Za-z0-9])/g, "^{$1}"); // x^(7−r), 2^r
    s = s.replace(/√\(([^()]*)\)/g, "\\sqrt{$1}").replace(/√([0-9.]+|[A-Za-z])/g, "\\sqrt{$1}");
    // nCr, nPr, nHr, nΠr
    s = s.replace(/(?<![A-Za-z\\])(\d+|[a-z]|\([^()]+\))\s*([CPHΠ])\s*(?:_\{(\w+)\}|(\d+|[a-z]))(?![A-Za-z])/g, (m, n, op, r1, r2) => {
      n = n.replace(/^\((.*)\)$/, "$1");
      return `{}_{${n}}${op === "Π" ? "\\Pi" : "\\mathrm{" + op + "}"}_{${r1 || r2}}`;
    });
    // P(B|A)의 세로선
    s = s.replace(/\(([^()|]*)\|([^()|]*)\)/g, "($1\\mid $2)");
    for (const [a, b] of SYM) s = s.split(a).join(b);
    s = s.replace(/\\sigma (?=[\^_\/(])/g, "\\sigma");
    // 확률·기댓값·분산 기호는 똑바른 글자
    s = s.replace(/(?<![A-Za-z\\])([PEVBN])\(/g, "\\mathrm{$1}(");
    // 분수
    const T = "(?:\\\\mathrm\\{[A-Z]\\}\\([^()]*\\)|\\\\sqrt\\{[^{}]*\\}|(?:[0-9]*\\.?[0-9]+)?\\\\sigma|\\\\overline\\{[A-Za-z]\\}|[0-9]*\\.?[0-9]+[A-Za-z]{0,2}|[A-Za-z]{1,3})(?:_\\{[^{}]*\\})?(?:\\^\\{[^{}]*\\})?!?";
    const rules = [
      new RegExp(`(?<![A-Za-z}])\\(([^()]+)\\)\\s*/\\s*(${T})`, "g"),
      new RegExp(`(?<![A-Za-z0-9.}\\\\])(${T})\\s*/\\s*\\(([^()]+)\\)`, "g"),
      new RegExp(`(?<![A-Za-z0-9.}\\\\])(${T})\\s*/\\s*(${T})`, "g")
    ];
    for (let k = 0; k < 4; k++) {
      const before = s;
      s = s.replace(rules[0], "\\frac{$1}{$2}").replace(rules[1], "\\frac{$1}{$2}").replace(rules[2], "\\frac{$1}{$2}");
      if (s === before) break;
    }
    s = s.replace(/\\frac\{/g, "\\dfrac{");                                   // 교과서처럼 큰 분수
    return s;
  }

  const RUN = /[A-Za-z0-9()[\]{}+\-−×÷=<>≤≥≠/.,:|!∩∪∅σΣΠ√⁰¹²³⁴⁵⁶⁷⁸⁹ⁿʳᵏ⁻⁺ᶜ₀-₉ᵢₖ\u0304·…⋯→⇔±≈∈~%^ ]+/g;
  const MATHY = /[A-Za-z=+\-−×÷≤≥≠/|!∩∪σΣΠ√⁰¹²³⁴⁵⁶⁷⁸⁹ⁿʳᵏ⁻ᶜ₀-₉→⇔^]/;
  const NOT_MATH = /^(AI|OK|vs|km|mL|PDF|pdf|zip)$|^[A-Za-z]{4,}$/;

  function render(tex) {
    try { return katex.renderToString(tex, { throwOnError: false, strict: false }); } catch (e) { return null; }
  }

  // 텍스트 한 덩어리 → HTML(수식 부분만 KaTeX)
  function mathify(text) {
    let out = "", last = 0, changed = false;
    text.replace(RUN, (m, idx) => {
      const lead = m.match(/^[\s,.:]*/)[0], trail = m.match(/[\s,.:]*$/)[0];
      const core = m.slice(lead.length, m.length - trail.length);
      if (!core || !MATHY.test(core) || !/[A-Za-z0-9√σΣ]/.test(core) || NOT_MATH.test(core) || /^[()\[\]]+$/.test(core)) return m;
      const html = render(toTex(core));
      if (!html) return m;
      out += esc(text.slice(last, idx)) + esc(lead) + html + esc(trail);
      last = idx + m.length; changed = true;
      return m;
    });
    if (!changed) return null;
    return out + esc(text.slice(last));
  }
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const SKIP = "script,style,input,textarea,button,a,summary,.badge,.katex,.ai-box,.chip,h2,h3,.unit-tag,.no-math,svg";
  function processRoot(root) {
    if (typeof katex === "undefined" || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (n.nodeValue.trim() && !(n.parentElement && n.parentElement.closest(SKIP))) nodes.push(n);
    }
    for (const n of nodes) {
      const html = mathify(n.nodeValue);
      if (html === null) continue;
      const span = document.createElement("span");
      span.innerHTML = html;
      n.replaceWith(...span.childNodes);
    }
  }

  window.MathView = { toTex, mathify, processRoot };
  // #result 안의 내용이 바뀔 때마다 수식 변환
  function watch() {
    const el = document.getElementById("result");
    if (!el) return;
    let pending = false;
    new MutationObserver(() => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; processRoot(el); });
    }).observe(el, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();
