// 수준별 연습문제 생성기
// - 각 개념(id)마다 easy(하) / mid(중) / hard(상) 함수가 있습니다.
// - 함수는 매번 숫자를 바꿔 { q: 문제, a: 정답, s: 풀이 }를 돌려줍니다.
// - 정답은 프로그램이 직접 계산하지만, 수업에 쓰기 전에 꼭 확인해 주세요.

(function () {
  // ── 도구 함수 ──
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); // a 이상 b 이하 정수
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const P = (n, r) => fact(n) / fact(n - r);
  const C = (n, r) => (r < 0 || r > n) ? 0 : Math.round(fact(n) / (fact(r) * fact(n - r)));
  const H = (n, r) => C(n + r - 1, r);
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const fr = (n, d) => { // 기약분수 문자열
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d); n /= g; d /= g;
    return d === 1 ? String(n) : `${n}/${d}`;
  };
  const F = (n, d) => fr(n, d);
  const dec = (x, k = 4) => String(+x.toFixed(k)); // 소수 정리
  const sup = (n) => String(n).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
  // 표준정규분포표 P(0 ≤ Z ≤ z)
  const Z = { 0.5: 0.1915, 1: 0.3413, 1.5: 0.4332, 2: 0.4772, 2.5: 0.4938, 3: 0.4987 };
  const zTable = "(단, P(0≤Z≤0.5)=0.1915, P(0≤Z≤1)=0.3413, P(0≤Z≤1.5)=0.4332, P(0≤Z≤2)=0.4772, P(0≤Z≤2.5)=0.4938, P(0≤Z≤3)=0.4987)";

  window.GENERATORS = {
    // ───────── 경우의 수 ─────────
    circular: {
      easy() { const n = ri(4, 7); return { q: `${n}명의 학생이 원형 탁자에 둘러앉는 경우의 수를 구하시오.`, a: String(fact(n - 1)), s: `원순열의 수 (${n}−1)! = ${n - 1}! = ${fact(n - 1)}` }; },
      mid() { const n = ri(5, 7); const v = fact(n - 2) * 2; return { q: `${n}명의 학생이 원형 탁자에 둘러앉을 때, 특정한 두 학생 A, B가 이웃하여 앉는 경우의 수를 구하시오.`, a: String(v), s: `A, B를 한 사람으로 보면 ${n - 1}명의 원순열: (${n - 2})! = ${fact(n - 2)}\nA, B가 자리를 바꾸는 경우 2가지 → ${fact(n - 2)} × 2 = ${v}` }; },
      hard() { const n = ri(5, 8); const all = fact(n - 1), adj = 2 * fact(n - 2); return { q: `${n}명의 학생이 원형 탁자에 둘러앉을 때, 특정한 두 학생 A, B가 이웃하지 않게 앉는 경우의 수를 구하시오.`, a: String(all - adj), s: `전체: (${n}−1)! = ${all}\nA, B가 이웃: ${n - 2}! × 2 = ${adj}\n이웃하지 않는 경우: ${all} − ${adj} = ${all - adj}` }; }
    },
    repPerm: {
      easy() { const k = ri(3, 5), r = ri(3, 4); const d = Array.from({ length: k }, (_, i) => i + 1).join(", "); return { q: `${d}의 숫자 중에서 중복을 허용하여 만들 수 있는 ${r}자리 자연수의 개수를 구하시오.`, a: String(k ** r), s: `각 자리에 ${k}가지씩 → ${k}Π${r} = ${k}${sup(r)} = ${k ** r}` }; },
      mid() { const k = ri(3, 5), r = ri(3, 4); const d = Array.from({ length: k + 1 }, (_, i) => i).join(", "); const v = k * (k + 1) ** (r - 1); return { q: `${d}의 숫자 중에서 중복을 허용하여 만들 수 있는 ${r}자리 자연수의 개수를 구하시오.`, a: String(v), s: `맨 앞자리는 0이 될 수 없으므로 ${k}가지, 나머지 ${r - 1}자리는 각각 ${k + 1}가지\n${k} × ${k + 1}${sup(r - 1)} = ${v}` }; },
      hard() { const a = ri(3, 5), b = ri(3, 5); const v = b ** a - b ** (a - 1); return { q: `두 집합 X = {1, 2, …, ${a}}, Y = {1, 2, …, ${b}}에 대하여 X에서 Y로의 함수 f 중에서 f(1) ≠ f(2)인 함수의 개수를 구하시오.`, a: String(v), s: `전체 함수의 개수: ${b}Π${a} = ${b ** a}\nf(1) = f(2)인 함수: f(1)을 정하면 f(2)가 정해지므로 ${b}${sup(a - 1)} = ${b ** (a - 1)}\n${b ** a} − ${b ** (a - 1)} = ${v}` }; }
    },
    samePerm: {
      easy() { const p = ri(2, 4), q = ri(2, 3); const w = "a".repeat(p) + "b".repeat(q); const v = fact(p + q) / (fact(p) * fact(q)); return { q: `${w.split("").join(", ")}를 모두 일렬로 나열하는 경우의 수를 구하시오.`, a: String(v), s: `${p + q}!/(${p}!×${q}!) = ${v}` }; },
      mid() { const m = ri(3, 5), n = ri(2, 4); const v = C(m + n, m); return { q: `가로 방향으로 ${m}칸, 세로 방향으로 ${n}칸인 바둑판 모양의 도로망에서 A 지점(왼쪽 아래)에서 B 지점(오른쪽 위)까지 최단 거리로 가는 경우의 수를 구하시오.`, a: String(v), s: `오른쪽 ${m}번(→), 위쪽 ${n}번(↑)을 일렬로 나열 → ${m + n}!/(${m}!×${n}!) = ${v}` }; },
      hard() { const m = ri(4, 6), n = ri(3, 4), i = ri(1, m - 1), j = ri(1, n - 1); const v1 = C(i + j, i), v2 = C(m - i + n - j, m - i); return { q: `가로 ${m}칸, 세로 ${n}칸인 바둑판 모양의 도로망에서 A 지점(왼쪽 아래, 좌표 (0,0))에서 B 지점(오른쪽 위, 좌표 (${m},${n}))까지 최단 거리로 갈 때, P 지점(좌표 (${i},${j}))을 반드시 지나는 경우의 수를 구하시오.`, a: String(v1 * v2), s: `A→P: ${i + j}!/(${i}!${j}!) = ${v1}\nP→B: ${m - i + n - j}!/(${m - i}!${n - j}!) = ${v2}\n${v1} × ${v2} = ${v1 * v2}` }; }
    },
    repComb: {
      easy() { const n = ri(3, 5), r = ri(3, 6); return { q: `서로 다른 ${n}종류의 사탕 중에서 중복을 허용하여 ${r}개를 택하는 경우의 수를 구하시오. (같은 종류의 사탕끼리는 구별하지 않는다.)`, a: String(H(n, r)), s: `${n}H${r} = ${n + r - 1}C${r} = ${H(n, r)}` }; },
      mid() { const k = ri(5, 10); return { q: `방정식 x + y + z = ${k}를 만족시키는 음이 아닌 정수 x, y, z의 순서쌍 (x, y, z)의 개수를 구하시오.`, a: String(H(3, k)), s: `3H${k} = ${k + 2}C${k} = ${H(3, k)}` }; },
      hard() { const k = ri(8, 14); const v = H(4, k - 4); return { q: `방정식 a + b + c + d = ${k}를 만족시키는 자연수 a, b, c, d의 순서쌍 (a, b, c, d)의 개수를 구하시오.`, a: String(v), s: `a=a'+1, b=b'+1, … 로 놓으면 a'+b'+c'+d' = ${k - 4} (음이 아닌 정수)\n4H${k - 4} = ${k - 1}C${k - 4} = ${v}` }; }
    },
    binomial: {
      easy() { const n = ri(4, 7), a = ri(2, 3), r = ri(1, n - 1); const v = C(n, r) * a ** (n - r); return { q: `다항식 (x + ${a})${sup(n)}의 전개식에서 ${r === 1 ? "x" : "x" + sup(r)}의 계수를 구하시오.`, a: String(v), s: `일반항: ${n}Cₖ x^(${n}−k) ${a}^k\n${r === 1 ? "x" : "x" + sup(r)}이 되려면 k = ${n - r}\n${n}C${n - r} × ${a}${sup(n - r)} = ${C(n, n - r)} × ${a ** (n - r)} = ${v}` }; },
      mid() { const n = ri(4, 6), a = ri(1, 3), r = ri(1, n - 1); const v = C(n, r) * 2 ** r * a ** (n - r); return { q: `다항식 (2x + ${a})${sup(n)}의 전개식에서 ${r === 1 ? "x" : "x" + sup(r)}의 계수를 구하시오.`, a: String(v), s: `일반항: ${n}Cₖ (2x)^k ${a}^(${n}−k)\nk = ${r} → ${n}C${r} × 2${sup(r)} × ${a}${sup(n - r)} = ${C(n, r)} × ${2 ** r} × ${a ** (n - r)} = ${v}` }; },
      hard() { const n = ri(6, 11); return { q: `${n}C1 + ${n}C3 + ${n}C5 + … (r가 홀수인 ${n}Cr를 모두 더한 값)을 구하시오.`, a: String(2 ** (n - 1)), s: `(1+1)ⁿ = ΣnCr = 2ⁿ, (1−1)ⁿ = Σ(−1)ʳnCr = 0\n두 식을 빼서 2로 나누면 홀수 항의 합 = 2ⁿ⁻¹ = 2${sup(n - 1)} = ${2 ** (n - 1)}` }; }
    },

    // ───────── 확률 ─────────
    classical: {
      easy() { const N = ri(15, 30), k = ri(3, 6); const c = Math.floor(N / k); return { q: `1부터 ${N}까지의 자연수가 하나씩 적힌 ${N}장의 카드 중에서 임의로 한 장을 뽑을 때, ${k}의 배수가 적힌 카드일 확률을 구하시오.`, a: fr(c, N), s: `${k}의 배수: ${c}개 → ${c}/${N} = ${fr(c, N)}` }; },
      mid() { const a = ri(3, 6), b = ri(2, 5), n = a + b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 임의로 2개의 공을 동시에 꺼낼 때, 꺼낸 공이 모두 흰 공일 확률을 구하시오.`, a: fr(C(a, 2), C(n, 2)), s: `${a}C2 / ${n}C2 = ${C(a, 2)}/${C(n, 2)} = ${fr(C(a, 2), C(n, 2))}` }; },
      hard() { const a = ri(3, 6), b = ri(2, 5), n = a + b; const num = C(a, 2) * b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 임의로 3개의 공을 동시에 꺼낼 때, 흰 공이 정확히 2개일 확률을 구하시오.`, a: fr(num, C(n, 3)), s: `(${a}C2 × ${b}C1) / ${n}C3 = (${C(a, 2)} × ${b}) / ${C(n, 3)} = ${fr(num, C(n, 3))}` }; }
    },
    addition: {
      easy() { const d = pick([6, 8, 10, 12]); const c = ri(1, Math.floor(d / 4)), a = ri(c + 1, Math.floor(d / 2)), b = ri(c + 1, d - a + c); return { q: `두 사건 A, B에 대하여 P(A) = ${fr(a, d)}, P(B) = ${fr(b, d)}, P(A∩B) = ${fr(c, d)}일 때, P(A∪B)를 구하시오.`, a: fr(a + b - c, d), s: `P(A∪B) = P(A) + P(B) − P(A∩B) = (${a} + ${b} − ${c})/${d} = ${fr(a + b - c, d)}` }; },
      mid() { const N = pick([20, 30, 40, 50]); const [x, y] = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5]]); const nx = Math.floor(N / x), ny = Math.floor(N / y), nxy = Math.floor(N / (x * y)); const v = nx + ny - nxy; return { q: `1부터 ${N}까지의 자연수 중에서 임의로 하나를 택할 때, ${x}의 배수 또는 ${y}의 배수일 확률을 구하시오.`, a: fr(v, N), s: `${x}의 배수 ${nx}개, ${y}의 배수 ${ny}개, ${x * y}의 배수 ${nxy}개\n(${nx} + ${ny} − ${nxy})/${N} = ${fr(v, N)}` }; },
      hard() { const d = pick([8, 10, 12]); const c = ri(1, 2), a = ri(c + 1, d / 2), b = ri(c + 1, d / 2); const u = a + b - c; return { q: `두 사건 A, B에 대하여 P(A∪B) = ${fr(u, d)}, P(B) = ${fr(b, d)}일 때, P(A∩Bᶜ)를 구하시오.`, a: fr(u - b, d), s: `P(A∩Bᶜ) = P(A∪B) − P(B) = (${u} − ${b})/${d} = ${fr(u - b, d)}` }; }
    },
    complement: {
      easy() { const n = ri(3, 6); return { q: `동전 ${n}개를 동시에 던질 때, 적어도 한 개는 앞면이 나올 확률을 구하시오.`, a: fr(2 ** n - 1, 2 ** n), s: `여사건(모두 뒷면)의 확률: 1/2${sup(n)} = 1/${2 ** n}\n1 − 1/${2 ** n} = ${fr(2 ** n - 1, 2 ** n)}` }; },
      mid() { const a = ri(2, 5), b = ri(3, 6), n = a + b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 임의로 3개의 공을 동시에 꺼낼 때, 흰 공이 적어도 1개 포함될 확률을 구하시오.`, a: fr(C(n, 3) - C(b, 3), C(n, 3)), s: `여사건(모두 검은 공): ${b}C3/${n}C3 = ${C(b, 3)}/${C(n, 3)}\n1 − ${C(b, 3)}/${C(n, 3)} = ${fr(C(n, 3) - C(b, 3), C(n, 3))}` }; },
      hard() { const n = ri(5, 8); return { q: `A, B를 포함한 ${n}명의 학생이 임의로 일렬로 설 때, A와 B가 이웃하지 않을 확률을 구하시오.`, a: fr(n - 2, n), s: `A, B가 이웃할 확률: (${n - 1}! × 2)/${n}! = 2/${n}\n여사건: 1 − 2/${n} = ${fr(n - 2, n)}` }; }
    },
    conditional: {
      easy() { const d = pick([10, 12, 20]); const a = ri(3, d - 2), c = ri(1, a - 1); return { q: `두 사건 A, B에 대하여 P(A) = ${fr(a, d)}, P(A∩B) = ${fr(c, d)}일 때, P(B|A)를 구하시오.`, a: fr(c, a), s: `P(B|A) = P(A∩B)/P(A) = (${c}/${d}) ÷ (${a}/${d}) = ${fr(c, a)}` }; },
      mid() { const m = ri(12, 20), f = ri(12, 20), x = ri(3, m - 3), y = ri(3, f - 3); return { q: `어느 반 학생 중 남학생은 ${m}명, 여학생은 ${f}명이다. 남학생 중 ${x}명, 여학생 중 ${y}명이 안경을 썼다. 이 반에서 임의로 택한 학생이 안경을 쓴 학생일 때, 이 학생이 여학생일 확률을 구하시오.`, a: fr(y, x + y), s: `안경 쓴 학생: ${x} + ${y} = ${x + y}명, 그중 여학생 ${y}명\n${y}/${x + y} = ${fr(y, x + y)}` }; },
      hard() { const a1 = ri(2, 5), b1 = ri(1, 4), a2 = ri(1, 4), b2 = ri(2, 5); const n1 = a1 + b1, n2 = a2 + b2; const num = a1 * n2, den = a1 * n2 + a2 * n1; return { q: `주머니 A에는 흰 공 ${a1}개와 검은 공 ${b1}개, 주머니 B에는 흰 공 ${a2}개와 검은 공 ${b2}개가 들어 있다. 동전 한 개를 던져 앞면이 나오면 주머니 A, 뒷면이 나오면 주머니 B를 택하여 공 1개를 꺼낸다. 꺼낸 공이 흰 공일 때, 그 공이 주머니 A에서 나왔을 확률을 구하시오.`, a: fr(num, den), s: `P(A이고 흰 공) = 1/2 × ${a1}/${n1}\nP(B이고 흰 공) = 1/2 × ${a2}/${n2}\n구하는 확률 = (${a1}/${n1}) / (${a1}/${n1} + ${a2}/${n2}) = ${fr(num, den)}` }; }
    },
    multiplication: {
      easy() { const a = ri(3, 6), b = ri(2, 5), n = a + b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 공을 한 개씩 2번 꺼낼 때(꺼낸 공은 다시 넣지 않는다), 두 번 모두 흰 공일 확률을 구하시오.`, a: fr(a * (a - 1), n * (n - 1)), s: `${a}/${n} × ${a - 1}/${n - 1} = ${fr(a * (a - 1), n * (n - 1))}` }; },
      mid() { const a = ri(3, 6), b = ri(2, 5), n = a + b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 공을 한 개씩 2번 꺼낼 때(꺼낸 공은 다시 넣지 않는다), 첫 번째는 흰 공, 두 번째는 검은 공일 확률을 구하시오.`, a: fr(a * b, n * (n - 1)), s: `${a}/${n} × ${b}/${n - 1} = ${fr(a * b, n * (n - 1))}` }; },
      hard() { const a = ri(3, 6), b = ri(2, 5), n = a + b; const num = a * (a - 1) + b * a, den = n * (n - 1); return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 공을 한 개씩 2번 꺼낼 때(꺼낸 공은 다시 넣지 않는다), 두 번째 꺼낸 공이 흰 공일 확률을 구하시오.`, a: fr(num, den), s: `(흰, 흰): ${a}/${n} × ${a - 1}/${n - 1}\n(검, 흰): ${b}/${n} × ${a}/${n - 1}\n합: ${num}/${den} = ${fr(num, den)}  (첫 번째가 흰 공일 확률 ${fr(a, n)}과 같습니다)` }; }
    },
    independent: {
      easy() { const a = ri(1, 4), d1 = ri(a + 1, 6), b = ri(1, 4), d2 = ri(b + 1, 6); return { q: `두 사건 A, B가 서로 독립이고 P(A) = ${fr(a, d1)}, P(B) = ${fr(b, d2)}일 때, P(A∩B)를 구하시오.`, a: fr(a * b, d1 * d2), s: `P(A∩B) = P(A)P(B) = ${fr(a, d1)} × ${fr(b, d2)} = ${fr(a * b, d1 * d2)}` }; },
      mid() { const a = ri(1, 3), d1 = ri(a + 1, 5), b = ri(1, 3), d2 = ri(b + 1, 5); const D = d1 * d2, num = a * d2 + b * d1 - a * b; return { q: `두 사건 A, B가 서로 독립이고 P(A) = ${fr(a, d1)}, P(B) = ${fr(b, d2)}일 때, P(A∪B)를 구하시오.`, a: fr(num, D), s: `P(A∩B) = ${fr(a * b, D)}\nP(A∪B) = ${fr(a, d1)} + ${fr(b, d2)} − ${fr(a * b, D)} = ${fr(num, D)}` }; },
      hard() { const a = ri(1, 3), d1 = ri(a + 1, 5), b = ri(1, 3), d2 = ri(b + 1, 5); const D = d1 * d2, num = a * d2 + b * d1 - a * b; return { q: `두 사건 A, B가 서로 독립이고 P(A) = ${fr(a, d1)}, P(A∪B) = ${fr(num, D)}일 때, P(B)를 구하시오.`, a: fr(b, d2), s: `P(A∪B) = P(A) + P(B) − P(A)P(B) = P(A) + P(B){1 − P(A)}\nP(B) = {P(A∪B) − P(A)} / {1 − P(A)} = ${fr(num * d1 - a * D, D * d1)} ÷ ${fr(d1 - a, d1)} = ${fr(b, d2)}` }; }
    },
    bernoulli: {
      easy() { const n = ri(3, 6), k = ri(1, n - 1); return { q: `동전 한 개를 ${n}번 던질 때, 앞면이 정확히 ${k}번 나올 확률을 구하시오.`, a: fr(C(n, k), 2 ** n), s: `${n}C${k} (1/2)${sup(n)} = ${C(n, k)}/${2 ** n} = ${fr(C(n, k), 2 ** n)}` }; },
      mid() { const n = ri(3, 5), k = ri(1, n - 1); const num = C(n, k) * 2 ** (n - k), den = 3 ** n; return { q: `주사위 한 개를 ${n}번 던질 때, 3의 배수의 눈이 정확히 ${k}번 나올 확률을 구하시오.`, a: fr(num, den), s: `3의 배수일 확률 p = 1/3\n${n}C${k} (1/3)${sup(k)} (2/3)${sup(n - k)} = ${num}/${den} = ${fr(num, den)}` }; },
      hard() { const n = ri(4, 6); const den = 3 ** n, bad = 2 ** n + n * 2 ** (n - 1); return { q: `주사위 한 개를 ${n}번 던질 때, 3의 배수의 눈이 2번 이상 나올 확률을 구하시오.`, a: fr(den - bad, den), s: `여사건: 0번 또는 1번\n0번: (2/3)${sup(n)} = ${2 ** n}/${den}\n1번: ${n}C1 (1/3)(2/3)${sup(n - 1)} = ${n * 2 ** (n - 1)}/${den}\n1 − ${bad}/${den} = ${fr(den - bad, den)}` }; }
    },

    // ───────── 통계 ─────────
    discreteRV: {
      easy() { const n = ri(3, 6), s = n * (n + 1) / 2; return { q: `이산확률변수 X가 갖는 값이 1, 2, …, ${n}이고 P(X = x) = kx (x = 1, 2, …, ${n})일 때, 상수 k의 값을 구하시오.`, a: fr(1, s), s: `확률의 합 = k(1 + 2 + … + ${n}) = ${s}k = 1 → k = ${fr(1, s)}` }; },
      mid() { const n = ri(3, 6); return { q: `이산확률변수 X가 갖는 값이 1, 2, …, ${n}이고 P(X = x) = kx (x = 1, 2, …, ${n})일 때, E(X)를 구하시오.`, a: fr(2 * n + 1, 3), s: `k = 1/${n * (n + 1) / 2}\nE(X) = Σx·kx = k(1² + … + ${n}²) = ${n * (n + 1) * (2 * n + 1) / 6}/${n * (n + 1) / 2} = ${fr(2 * n + 1, 3)}` }; },
      hard() { const a = ri(2, 5), b = ri(2, 5), n = a + b; const p0 = C(b, 2), p1 = a * b, p2 = C(a, 2), T = C(n, 2); return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 임의로 2개의 공을 동시에 꺼낼 때, 꺼낸 흰 공의 개수를 X라 하자. E(X)를 구하시오.`, a: fr(2 * a, n), s: `P(X=0) = ${p0}/${T}, P(X=1) = ${p1}/${T}, P(X=2) = ${p2}/${T}\nE(X) = (0×${p0} + 1×${p1} + 2×${p2})/${T} = ${fr(p1 + 2 * p2, T)}` }; }
    },
    expectation: {
      easy() { const m = ri(2, 10), a = ri(2, 5), b = ri(-5, 5); return { q: `확률변수 X에 대하여 E(X) = ${m}일 때, E(${a}X ${b >= 0 ? "+ " + b : "− " + (-b)})를 구하시오.`, a: String(a * m + b), s: `E(aX+b) = aE(X)+b = ${a}×${m} ${b >= 0 ? "+ " + b : "− " + (-b)} = ${a * m + b}` }; },
      mid() { const v = ri(2, 9), a = pick([-3, -2, 2, 3, 4]), b = ri(1, 9); return { q: `확률변수 X에 대하여 V(X) = ${v}일 때, V(${a}X + ${b})를 구하시오.`, a: String(a * a * v), s: `V(aX+b) = a²V(X) = (${a})² × ${v} = ${a * a * v}  (상수 ${b}는 분산에 영향을 주지 않음)` }; },
      hard() { const m = ri(1, 5), v = ri(1, 6), s = m * m + v, a = ri(2, 4), b = ri(1, 5); return { q: `확률변수 X에 대하여 E(X) = ${m}, E(X²) = ${s}일 때, V(${a}X + ${b})를 구하시오.`, a: String(a * a * v), s: `V(X) = E(X²) − {E(X)}² = ${s} − ${m * m} = ${v}\nV(${a}X+${b}) = ${a * a} × ${v} = ${a * a * v}` }; }
    },
    binomDist: {
      easy() { const k = ri(2, 6), n = k * ri(5, 20); return { q: `확률변수 X가 이항분포 B(${n}, 1/${k})를 따를 때, E(X)를 구하시오.`, a: String(n / k), s: `E(X) = np = ${n} × 1/${k} = ${n / k}` }; },
      mid() { const k = ri(2, 6), j = ri(1, k - 1), n = ri(10, 60); return { q: `확률변수 X가 이항분포 B(${n}, ${fr(j, k)})를 따를 때, V(X)를 구하시오.`, a: fr(n * j * (k - j), k * k), s: `V(X) = np(1−p) = ${n} × ${fr(j, k)} × ${fr(k - j, k)} = ${fr(n * j * (k - j), k * k)}` }; },
      hard() { const k = ri(2, 5), j = ri(1, k - 1), n = k * ri(3, 12); const e = fr(n * j, k), v = fr(n * j * (k - j), k * k); return { q: `확률변수 X가 이항분포 B(n, p)를 따르고 E(X) = ${e}, V(X) = ${v}일 때, n의 값을 구하시오.`, a: String(n), s: `1 − p = V(X)/E(X) = ${fr(k - j, k)} → p = ${fr(j, k)}\nn = E(X)/p = ${e} ÷ ${fr(j, k)} = ${n}` }; }
    },
    continuousRV: {
      easy() { const a = ri(3, 8), b = ri(0, a - 2), c = ri(b + 1, a); return { q: `연속확률변수 X가 갖는 값의 범위는 0 ≤ X ≤ ${a}이고, X의 확률밀도함수는 f(x) = k (k는 상수)이다. P(${b} ≤ X ≤ ${c})를 구하시오.`, a: fr(c - b, a), s: `넓이 = ${a}k = 1 → k = 1/${a}\nP(${b} ≤ X ≤ ${c}) = (${c} − ${b}) × 1/${a} = ${fr(c - b, a)}` }; },
      mid() { const a = ri(2, 6); return { q: `연속확률변수 X가 갖는 값의 범위는 0 ≤ X ≤ ${a}이고, X의 확률밀도함수는 f(x) = kx이다. 상수 k의 값을 구하시오.`, a: fr(2, a * a), s: `그래프 아래 넓이(삼각형) = 1/2 × ${a} × ${a}k = ${a * a}k/2 = 1\nk = ${fr(2, a * a)}` }; },
      hard() { const a = ri(3, 8), b = ri(1, a - 1); return { q: `연속확률변수 X가 갖는 값의 범위는 0 ≤ X ≤ ${a}이고, X의 확률밀도함수는 f(x) = kx (k는 상수)이다. P(0 ≤ X ≤ ${b})를 구하시오.`, a: fr(b * b, a * a), s: `k = 2/${a * a}\nP(0 ≤ X ≤ ${b}) = 1/2 × ${b} × ${b}k = ${b * b}/${a * a} = ${fr(b * b, a * a)}` }; }
    },
    normal: {
      easy() { const m = pick([50, 60, 70, 100]), s = pick([2, 4, 5, 10]), z = pick([0.5, 1, 1.5, 2]); const x = m + z * s; return { q: `확률변수 X가 정규분포 N(${m}, ${s}²)을 따를 때, P(X ≤ ${x})를 구하시오. ${zTable}`, a: dec(0.5 + Z[z]), s: `Z = (X − ${m})/${s} → P(Z ≤ ${z}) = 0.5 + ${Z[z]} = ${dec(0.5 + Z[z])}` }; },
      mid() { const m = pick([50, 60, 70, 100]), s = pick([2, 4, 5, 10]), z1 = pick([0.5, 1, 1.5, 2]), z2 = pick([1, 1.5, 2, 2.5]); return { q: `확률변수 X가 정규분포 N(${m}, ${s}²)을 따를 때, P(${m - z1 * s} ≤ X ≤ ${m + z2 * s})를 구하시오. ${zTable}`, a: dec(Z[z1] + Z[z2]), s: `P(−${z1} ≤ Z ≤ ${z2}) = P(0≤Z≤${z1}) + P(0≤Z≤${z2}) = ${Z[z1]} + ${Z[z2]} = ${dec(Z[z1] + Z[z2])}` }; },
      hard() { const m = pick([60, 65, 70, 75]), s = pick([5, 8, 10]), z = pick([1, 1.5, 2]), N = pick([500, 1000, 2000]); const p = 0.5 - Z[z]; return { q: `어느 시험에 응시한 ${N}명의 점수는 정규분포 N(${m}, ${s}²)을 따른다고 한다. 점수가 ${m + z * s}점 이상인 학생은 약 몇 명인지 구하시오. ${zTable}`, a: `${dec(N * p, 1)}명 (약 ${Math.round(N * p)}명)`, s: `P(X ≥ ${m + z * s}) = P(Z ≥ ${z}) = 0.5 − ${Z[z]} = ${dec(p)}\n${N} × ${dec(p)} = ${dec(N * p, 1)}` }; }
    },
    sampleMean: {
      easy() { const r = pick([2, 3, 4, 5, 6]), n = r * r, k = ri(1, 4), sg = r * k, m = ri(40, 80); return { q: `모평균이 ${m}, 모표준편차가 ${sg}인 모집단에서 크기가 ${n}인 표본을 임의추출할 때, 표본평균 X̄의 표준편차 σ(X̄)를 구하시오.`, a: String(k), s: `σ(X̄) = σ/√n = ${sg}/√${n} = ${sg}/${r} = ${k}` }; },
      mid() { const sg = ri(3, 12), n = pick([4, 8, 9, 16, 25]), m = ri(40, 80); return { q: `모평균이 ${m}, 모표준편차가 ${sg}인 모집단에서 크기가 ${n}인 표본을 임의추출할 때, E(X̄) + V(X̄)의 값을 구하시오.`, a: fr(m * n + sg * sg, n), s: `E(X̄) = ${m}, V(X̄) = σ²/n = ${sg * sg}/${n} = ${fr(sg * sg, n)}\n합: ${fr(m * n + sg * sg, n)}` }; },
      hard() { const r = pick([2, 3, 4, 5]), n = r * r, k = ri(1, 3), sg = r * k, m = ri(50, 80), z = pick([1, 1.5, 2]); const c = m + z * k; return { q: `정규분포 N(${m}, ${sg}²)을 따르는 모집단에서 크기가 ${n}인 표본을 임의추출하여 구한 표본평균을 X̄라 할 때, P(X̄ ≥ ${c})를 구하시오. ${zTable}`, a: dec(0.5 - Z[z]), s: `X̄ ~ N(${m}, (${sg}/√${n})²) = N(${m}, ${k}²)\nP(X̄ ≥ ${c}) = P(Z ≥ ${z}) = 0.5 − ${Z[z]} = ${dec(0.5 - Z[z])}` }; }
    },
    estimate: {
      easy() { const r = pick([4, 5, 6, 8, 10]), n = r * r, k = ri(1, 4), sg = r * k, x = ri(50, 120); const e = 1.96 * k; return { q: `모표준편차가 ${sg}인 정규분포를 따르는 모집단에서 크기가 ${n}인 표본을 임의추출하여 구한 표본평균이 ${x}이었다. 이 결과를 이용하여 구한 모평균 m에 대한 신뢰도 95%의 신뢰구간을 구하시오. (단, P(|Z| ≤ 1.96) = 0.95)`, a: `${dec(x - e, 2)} ≤ m ≤ ${dec(x + e, 2)}`, s: `σ/√n = ${sg}/${r} = ${k}\n${x} ± 1.96 × ${k} = ${x} ± ${dec(e, 2)}` }; },
      mid() { const r = pick([4, 5, 6, 8, 10]), n = r * r, k = ri(1, 4), sg = r * k, x = ri(50, 120); const e = 2.58 * k; return { q: `모표준편차가 ${sg}인 정규분포를 따르는 모집단에서 크기가 ${n}인 표본을 임의추출하여 구한 표본평균이 ${x}이었다. 이 결과를 이용하여 구한 모평균 m에 대한 신뢰도 99%의 신뢰구간을 구하시오. (단, P(|Z| ≤ 2.58) = 0.99)`, a: `${dec(x - e, 2)} ≤ m ≤ ${dec(x + e, 2)}`, s: `σ/√n = ${sg}/${r} = ${k}\n${x} ± 2.58 × ${k} = ${x} ± ${dec(e, 2)}` }; },
      hard() { const r = pick([4, 5, 6, 7, 8, 10]), n = r * r, sg = pick([5, 10, 15, 20]); const L = 2 * 1.96 * sg / r; return { q: `모표준편차가 ${sg}인 정규분포를 따르는 모집단에서 크기가 n인 표본을 임의추출하여 모평균에 대한 신뢰도 95%의 신뢰구간을 구했더니 신뢰구간의 길이가 ${dec(L, 2)}이었다. n의 값을 구하시오. (단, P(|Z| ≤ 1.96) = 0.95)`, a: String(n), s: `길이 = 2 × 1.96 × ${sg}/√n = ${dec(L, 2)}\n√n = 2 × 1.96 × ${sg} / ${dec(L, 2)} ≈ ${r} → n = ${n}` }; }
    }
  };

  // ── 추가 문제 틀 (같은 수준에 여러 틀이 있으면 무작위로 골라 냅니다: easy2, mid2, hard2 …) ──
  const G = window.GENERATORS;
  G.circular.hard2 = () => { const N = pick([6, 8, 10]); return { q: `${N}명의 학생이 일정한 간격으로 원형 탁자에 둘러앉을 때, 특정한 두 학생 A, B가 서로 마주 보고 앉는 경우의 수를 구하시오.`, a: String(fact(N - 2)), s: `A를 먼저 앉히면(원순열이므로 위치는 상관없음) B의 자리는 A의 맞은편 하나로 정해짐\n나머지 ${N - 2}명을 남은 자리에 일렬로 앉힘 → ${N - 2}! = ${fact(N - 2)}` }; };
  G.repPerm.hard2 = () => { const a = ri(3, 5), b = ri(3, 5); const v = C(b, 2) * (2 ** a - 2); return { q: `두 집합 X = {1, 2, …, ${a}}, Y = {1, 2, …, ${b}}에 대하여 X에서 Y로의 함수 f 중에서 치역의 원소의 개수가 2인 함수의 개수를 구하시오.`, a: String(v), s: `치역이 될 두 원소를 고르기: ${b}C2 = ${C(b, 2)}\n두 원소로만 대응시키는 함수 2${sup(a)}개 중 한 원소에만 대응되는 2개를 빼면 2${sup(a)} − 2 = ${2 ** a - 2}\n${C(b, 2)} × ${2 ** a - 2} = ${v}` }; };
  G.samePerm.hard2 = () => { const k = pick([3, 4]); const letters = ["a", "b", "c", "d"].slice(0, k); const rest = fact(2 * k - 2) / 2 ** (k - 1); return { q: `${letters.map((x) => x + ", " + x).join(", ")}를 모두 일렬로 나열할 때, 양 끝에 같은 문자가 오는 경우의 수를 구하시오.`, a: String(k * rest), s: `양 끝에 올 문자를 고르기: ${k}가지\n가운데 ${2 * k - 2}개(같은 문자가 2개씩 ${k - 1}종류) 나열: ${2 * k - 2}!/(2!)${sup(k - 1)} = ${rest}\n${k} × ${rest} = ${k * rest}` }; };
  G.repComb.hard2 = () => { const a = ri(3, 5), b = ri(5, 7); const v = H(b - 2, a); return { q: `두 집합 X = {1, 2, …, ${a}}, Y = {1, 2, …, ${b}}에 대하여 X에서 Y로의 함수 f 중에서 다음 조건을 만족시키는 함수의 개수를 구하시오. (가) f(1) ≤ f(2) ≤ … ≤ f(${a}) (나) f(1) ≥ 2, f(${a}) ≤ ${b - 1}`, a: String(v), s: `함숫값은 모두 2 이상 ${b - 1} 이하 → 가능한 값 ${b - 2}개\n크기 순서가 정해져 있으므로 ${b - 2}개 중 중복을 허용해 ${a}개를 고르면 함수가 하나로 정해짐\n${b - 2}H${a} = ${b - 2 + a - 1}C${a} = ${v}` }; };
  G.binomial.hard2 = () => { const n = pick([4, 6, 8]), a = ri(1, 3); const r = n / 2, v = C(n, r) * a ** r; return { q: `다항식 (x + ${a}/x)${sup(n)}의 전개식에서 상수항을 구하시오.`, a: String(v), s: `일반항: ${n}Cr · x^(${n}−r) · (${a}/x)^r = ${n}Cr · ${a}^r · x^(${n}−2r)\n상수항: ${n} − 2r = 0 → r = ${r}\n${n}C${r} × ${a}${sup(r)} = ${C(n, r)} × ${a ** r} = ${v}` }; };
  G.classical.hard2 = () => { const N = ri(6, 9); let even = 0, all = 0; for (let i = 1; i <= N; i++) for (let j = i + 1; j <= N; j++) for (let k = j + 1; k <= N; k++) { all++; if ((i + j + k) % 2 === 0) even++; } const o = Math.ceil(N / 2), e = Math.floor(N / 2); return { q: `1부터 ${N}까지의 자연수가 하나씩 적힌 ${N}장의 카드 중에서 임의로 3장을 동시에 뽑을 때, 뽑은 세 수의 합이 짝수일 확률을 구하시오.`, a: fr(even, all), s: `홀수 카드 ${o}장, 짝수 카드 ${e}장\n합이 짝수: (짝, 짝, 짝) 또는 (홀, 홀, 짝)\n${e}C3 + ${o}C2 × ${e}C1 = ${C(e, 3)} + ${C(o, 2) * e} = ${even}\n${even}/${N}C3 = ${even}/${all} = ${fr(even, all)}` }; };
  G.complement.hard2 = () => { const n = ri(4, 7); const bad = 1 + n; return { q: `동전 ${n}개를 동시에 던질 때, 앞면이 2개 이상 나올 확률을 구하시오.`, a: fr(2 ** n - bad, 2 ** n), s: `여사건: 앞면이 0개 또는 1개\n0개: 1가지, 1개: ${n}C1 = ${n}가지 → ${bad}/2${sup(n)}\n1 − ${bad}/${2 ** n} = ${fr(2 ** n - bad, 2 ** n)}` }; };
  G.multiplication.hard2 = () => { const a = ri(3, 6), b = ri(2, 5), n = a + b; return { q: `흰 공 ${a}개와 검은 공 ${b}개가 들어 있는 주머니에서 공을 한 개씩 3번 꺼낼 때(꺼낸 공은 다시 넣지 않는다), 세 번 모두 흰 공일 확률을 구하시오.`, a: fr(a * (a - 1) * (a - 2), n * (n - 1) * (n - 2)), s: `${a}/${n} × ${a - 1}/${n - 1} × ${a - 2}/${n - 2} = ${fr(a * (a - 1) * (a - 2), n * (n - 1) * (n - 2))}` }; };
  G.conditional.hard2 = () => { const m = ri(2, 3), k = ri(3, 4); const pm = F(m, 2 ** m), pk = F(k, 2 ** k); const num = m * 2 ** k, den = m * 2 ** k + k * 2 ** m; return { q: `주사위 한 개를 던져 짝수의 눈이 나오면 동전을 ${m}번, 홀수의 눈이 나오면 동전을 ${k}번 던진다. 앞면이 정확히 1번 나왔을 때, 주사위의 눈이 짝수였을 확률을 구하시오.`, a: fr(num, den), s: `짝수이고 앞면 1번: 1/2 × ${m}C1/2${sup(m)} = 1/2 × ${pm}\n홀수이고 앞면 1번: 1/2 × ${k}C1/2${sup(k)} = 1/2 × ${pk}\n구하는 확률: ${pm} ÷ (${pm} + ${pk}) = ${fr(num, den)}` }; };
  G.independent.hard2 = () => { const a = ri(1, 3), d1 = ri(a + 1, 5), b = ri(1, 3), d2 = ri(b + 1, 5); return { q: `두 사건 A, B가 서로 독립이고 P(A) = ${fr(a, d1)}, P(B) = ${fr(b, d2)}일 때, P(A ∩ Bᶜ)를 구하시오. (단, Bᶜ은 B의 여사건이다.)`, a: fr(a * (d2 - b), d1 * d2), s: `A, B가 독립이면 A와 Bᶜ도 독립\nP(A ∩ Bᶜ) = P(A)P(Bᶜ) = ${fr(a, d1)} × ${fr(d2 - b, d2)} = ${fr(a * (d2 - b), d1 * d2)}` }; };
  G.bernoulli.hard2 = () => { const n = pick([4, 6, 8]); const half = C(n, n / 2); return { q: `동전 한 개를 ${n}번 던질 때, 앞면이 나온 횟수가 뒷면이 나온 횟수보다 많을 확률을 구하시오.`, a: fr(2 ** n - half, 2 ** (n + 1)), s: `앞면과 뒷면의 확률이 같으므로 (앞면이 많을 확률) = (뒷면이 많을 확률)\n앞면과 뒷면이 같을 확률: ${n}C${n / 2}/2${sup(n)} = ${half}/${2 ** n}\n구하는 확률: (1 − ${half}/${2 ** n}) ÷ 2 = ${fr(2 ** n - half, 2 ** (n + 1))}` }; };
  G.discreteRV.hard2 = () => { const d = pick([6, 8, 10]); const p1 = ri(1, d - 3), p2 = ri(1, d - p1 - 1), p0 = d - p1 - p2; const e = p1 + 2 * p2; return { q: `이산확률변수 X의 확률분포가 P(X=0) = ${fr(p0, d)}, P(X=1) = ${fr(p1, d)}, P(X=2) = a일 때, E(X)를 구하시오.`, a: fr(e, d), s: `확률의 합 = 1 → a = 1 − ${fr(p0, d)} − ${fr(p1, d)} = ${fr(p2, d)}\nE(X) = 0 × ${fr(p0, d)} + 1 × ${fr(p1, d)} + 2 × ${fr(p2, d)} = ${fr(e, d)}` }; };
  G.expectation.hard2 = () => { const d = pick([4, 5, 8, 10]); const p1 = ri(1, d - 2), p2 = ri(1, d - p1 - 1), p0 = d - p1 - p2; const E1 = p1 + 2 * p2, E2 = p1 + 4 * p2; const vn = E2 * d - E1 * E1, vd = d * d; return { q: `확률변수 X가 갖는 값이 0, 1, 2이고 P(X=0) = ${fr(p0, d)}, P(X=1) = ${fr(p1, d)}, P(X=2) = ${fr(p2, d)}일 때, V(X)를 구하시오.`, a: fr(vn, vd), s: `E(X) = ${fr(E1, d)}, E(X²) = 1 × ${fr(p1, d)} + 4 × ${fr(p2, d)} = ${fr(E2, d)}\nV(X) = E(X²) − {E(X)}² = ${fr(E2, d)} − (${fr(E1, d)})² = ${fr(vn, vd)}` }; };
  G.binomDist.hard2 = () => { const k = ri(2, 5), n = k * ri(3, 10); const E = n / k, Vn = n * (k - 1), Vd = k * k; return { q: `확률변수 X가 이항분포 B(${n}, 1/${k})를 따를 때, E(X²)을 구하시오.`, a: fr(Vn + E * E * Vd, Vd), s: `E(X) = ${n} × 1/${k} = ${E}, V(X) = ${n} × 1/${k} × ${k - 1}/${k} = ${fr(Vn, Vd)}\nE(X²) = V(X) + {E(X)}² = ${fr(Vn, Vd)} + ${E * E} = ${fr(Vn + E * E * Vd, Vd)}` }; };
  G.continuousRV.hard2 = () => { const a = ri(2, 5), b = ri(1, a - 1); return { q: `연속확률변수 X가 갖는 값의 범위는 0 ≤ X ≤ ${2 * a}이고, X의 확률밀도함수 f(x)의 그래프는 세 점 (0, 0), (${a}, k), (${2 * a}, 0)을 꼭짓점으로 하는 삼각형의 두 변이다. P(0 ≤ X ≤ ${b})를 구하시오. (단, k는 상수)`, a: fr(b * b, 2 * a * a), s: `넓이 = 1/2 × ${2 * a} × k = 1 → k = ${fr(1, a)}\n0 ≤ x ≤ ${a}에서 f(x) = (k/${a})x = x/${a * a}\nP(0 ≤ X ≤ ${b}) = 1/2 × ${b} × ${b}/${a * a} = ${fr(b * b, 2 * a * a)}` }; };
  G.normal.hard2 = () => { const m = pick([20, 30, 40, 50]), sg = pick([2, 4, 5]), t = pick([1, 2, 3]), z = pick([1, 1.5, 2]); const lo = m - t * sg, hi = m + t * sg, c = m + z * sg; return { q: `확률변수 X가 정규분포 N(m, ${sg}²)을 따르고 P(X ≤ ${lo}) = P(X ≥ ${hi})일 때, P(X ≥ ${c})를 구하시오. ${zTable}`, a: dec(0.5 - Z[z]), s: `정규분포 곡선은 x = m에 대칭이므로 m = (${lo} + ${hi})/2 = ${m}\nP(X ≥ ${c}) = P(Z ≥ (${c} − ${m})/${sg}) = P(Z ≥ ${z}) = 0.5 − ${Z[z]} = ${dec(0.5 - Z[z])}` }; };
  G.sampleMean.hard2 = () => { const r = pick([2, 3, 4, 5, 6]), k = ri(1, 3), sg = r * k * 2; return { q: `모표준편차가 ${sg}인 모집단에서 크기가 n인 표본을 임의추출할 때, 표본평균 X̄의 표준편차가 ${2 * k} 이하가 되도록 하는 자연수 n의 최솟값을 구하시오.`, a: String(r * r), s: `σ(X̄) = ${sg}/√n ≤ ${2 * k} → √n ≥ ${sg}/${2 * k} = ${r}\nn ≥ ${r * r} → 최솟값 ${r * r}` }; };
  G.estimate.hard2 = () => { const sg = pick([5, 10, 15, 20]), L = pick([2, 3, 4, 5]); const n = Math.ceil((2 * 2.58 * sg / L) ** 2); return { q: `모표준편차가 ${sg}인 정규분포를 따르는 모집단에서 크기가 n인 표본을 임의추출하여 모평균에 대한 신뢰도 99%의 신뢰구간을 구할 때, 신뢰구간의 길이가 ${L} 이하가 되도록 하는 자연수 n의 최솟값을 구하시오. (단, P(|Z| ≤ 2.58) = 0.99)`, a: String(n), s: `길이 = 2 × 2.58 × ${sg}/√n ≤ ${L}\n√n ≥ ${dec(2 * 2.58 * sg / L, 4)} → n ≥ ${dec((2 * 2.58 * sg / L) ** 2, 4)}\n자연수 n의 최솟값: ${n}` }; };
  G.addition.hard2 = () => { const N = pick([30, 40, 50, 60]); const [x, y] = pick([[2, 3], [2, 5], [3, 5], [4, 6], [3, 4]]); const l = x * y / gcd(x, y); const nx = Math.floor(N / x), ny = Math.floor(N / y), nl = Math.floor(N / l); const v = nx + ny - 2 * nl; return { q: `1부터 ${N}까지의 자연수 중에서 임의로 하나를 택할 때, ${x}의 배수와 ${y}의 배수 중 하나에만 해당할 확률을 구하시오.`, a: fr(v, N), s: `${x}의 배수 ${nx}개, ${y}의 배수 ${ny}개, 둘 다(${l}의 배수) ${nl}개\n하나에만 해당: ${nx} + ${ny} − 2 × ${nl} = ${v}\n${v}/${N} = ${fr(v, N)}` }; };
})();
