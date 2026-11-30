// 수능 기출문제 목록 (2022~2027학년도 수능 확률과 통계 23~30번)
// ⚠ 공개 저장소이므로 문제 원문(지문·그림·보기)은 넣지 않습니다.
//   연도, 문항 번호, 개념 태그, 핵심 포인트(직접 요약), 정답만 적습니다.
//   원문은 한국교육과정평가원(www.suneung.re.kr) 기출문제 자료실에서 확인합니다.
//   정답은 평가원 정답표 기준입니다. level(하/중/상)과 개념 분류는 교사 판단으로 고쳐 주세요.
//
// 항목 양식:
// { year: 2026, exam: "수능", number: 23, concepts: ["repPerm"], level: "하", point: "...", answer: "③" }
//
// 사용할 수 있는 개념 id:
// circular, repPerm, samePerm, repComb, binomial,
// classical, addition, complement, conditional, multiplication, independent, bernoulli,
// discreteRV, expectation, binomDist, continuousRV, normal, sampleMean, estimate

window.EXAMS = [
  // ── 2022학년도 수능 ──
  { year: 2022, exam: "수능", number: 23, concepts: ["binomial"], level: "하", point: "이항정리의 일반항으로 특정 차수 항의 계수 구하기", answer: "④ 84" },
  { year: 2022, exam: "수능", number: 24, concepts: ["binomDist", "expectation"], level: "하", point: "이항분포의 분산 npq와 V(aX)=a²V(X)로 n 구하기", answer: "④ 45" },
  { year: 2022, exam: "수능", number: 25, concepts: ["repComb"], level: "중", point: "조건으로 일부 변수를 먼저 정한 뒤, 나머지 자연수 해의 개수를 중복조합으로 세기", answer: "① 30" },
  { year: 2022, exam: "수능", number: 26, concepts: ["complement", "classical"], level: "중", point: "카드 3장을 뽑을 때 '가장 작은 수' 조건 — 여사건으로 세면 간단", answer: "③ 13/15" },
  { year: 2022, exam: "수능", number: 27, concepts: ["estimate"], level: "중", point: "표본 크기와 신뢰도가 다른 두 신뢰구간의 관계에서 σ를 구한 뒤 구간의 길이 계산", answer: "② 7.84" },
  { year: 2022, exam: "수능", number: 28, concepts: ["repPerm"], level: "상", point: "함숫값 범위 조건과 치역의 원소 개수 조건을 만족시키는 함수의 개수 — 경우 나누기", answer: "① 128" },
  { year: 2022, exam: "수능", number: 29, concepts: ["continuousRV"], level: "상", point: "확률밀도함수 그래프 넓이=1을 이용해 다른 확률변수의 밀도함수와 확률 구하기", answer: "31" },
  { year: 2022, exam: "수능", number: 30, concepts: ["conditional", "bernoulli"], level: "상", point: "주사위 시행 반복 후 공의 개수 조건 — 조건부확률을 경우별 독립시행으로 계산", answer: "191" },

  // ── 2023학년도 수능 ──
  { year: 2023, exam: "수능", number: 23, concepts: ["binomial"], level: "하", point: "(xⁿ+a)⁵ 꼴의 전개식에서 특정 차수 항의 계수", answer: "③ 90" },
  { year: 2023, exam: "수능", number: 24, concepts: ["repPerm"], level: "하", point: "중복순열로 조건(크기, 홀수)을 만족시키는 네 자리 수 세기 — 자리별로 경우 곱하기", answer: "② 150" },
  { year: 2023, exam: "수능", number: 25, concepts: ["complement"], level: "중", point: "'적어도 한 개' 조건은 여사건(모두 다른 색)으로 계산", answer: "⑤ 10/13" },
  { year: 2023, exam: "수능", number: 26, concepts: ["addition", "classical"], level: "중", point: "두 사건의 확률과 교사건을 각각 세어 덧셈정리 적용", answer: "③ 13/20" },
  { year: 2023, exam: "수능", number: 27, concepts: ["estimate"], level: "중", point: "주어진 신뢰구간에서 σ를 구하고, 신뢰구간 길이 조건으로 표본 크기의 최솟값 구하기", answer: "② 74" },
  { year: 2023, exam: "수능", number: 28, concepts: ["continuousRV"], level: "상", point: "삼각형 모양 확률밀도함수 — 넓이 조건 두 개로 상수 구하기", answer: "④ 7" },
  { year: 2023, exam: "수능", number: 29, concepts: ["conditional"], level: "상", point: "카드 뒤집기 시행 결과의 합 조건 아래 조건부확률 — 배반인 경우로 나누어 계산", answer: "49" },
  { year: 2023, exam: "수능", number: 30, concepts: ["repComb"], level: "상", point: "증가 조건(f(x)≤f(x+1))과 구간별 조건을 만족시키는 함수의 개수 — 중복조합 활용", answer: "100" },

  // ── 2024학년도 수능 ──
  { year: 2024, exam: "수능", number: 23, concepts: ["samePerm"], level: "하", point: "같은 문자가 있는 문자열을 일렬로 나열하는 경우의 수", answer: "③ 30" },
  { year: 2024, exam: "수능", number: 24, concepts: ["independent", "complement"], level: "하", point: "여사건 관계로 P(A)를 구하고 독립 조건 P(A∩B)=P(A)P(B) 이용", answer: "④ 3/4" },
  { year: 2024, exam: "수능", number: 25, concepts: ["complement", "classical"], level: "중", point: "양 끝 두 수의 합 조건 — 조건을 만족하지 않는 경우(여사건)가 훨씬 적음", answer: "⑤ 14/15" },
  { year: 2024, exam: "수능", number: 26, concepts: ["discreteRV", "expectation"], level: "중", point: "이항분포를 따르는 X를 이용해 새로 정의한 확률변수 Y의 기댓값", answer: "② 13/8" },
  { year: 2024, exam: "수능", number: 27, concepts: ["estimate"], level: "중", point: "신뢰구간 양 끝의 관계식에서 표본평균 구하기", answer: "② 15.4" },
  { year: 2024, exam: "수능", number: 28, concepts: ["conditional", "bernoulli"], level: "상", point: "시행 반복 후 공의 개수 조건 아래 조건부확률 — 카드 결과의 조합별로 계산", answer: "④ 3/35" },
  { year: 2024, exam: "수능", number: 29, concepts: ["repComb"], level: "상", point: "대소 관계 조건을 만족시키는 순서쌍의 개수 — 공통 변수를 기준으로 경우 나누기", answer: "196" },
  { year: 2024, exam: "수능", number: 30, concepts: ["normal"], level: "상", point: "정규분포의 대칭성 조건으로 t의 범위를 구하고 표준화한 확률의 최댓값 찾기", answer: "673" },

  // ── 2025학년도 수능 ──
  { year: 2025, exam: "수능", number: 23, concepts: ["binomial"], level: "하", point: "(xⁿ+a)⁵ 꼴의 전개식에서 특정 차수 항의 계수", answer: "⑤ 80" },
  { year: 2025, exam: "수능", number: 24, concepts: ["conditional", "independent", "addition"], level: "하", point: "P(A|B)=P(A)는 독립을 뜻함 → P(B) 구한 뒤 덧셈정리", answer: "③ 7/10" },
  { year: 2025, exam: "수능", number: 25, concepts: ["estimate"], level: "하", point: "신뢰구간의 길이 = 2×1.96×σ/√n", answer: "① 0.49" },
  { year: 2025, exam: "수능", number: 26, concepts: ["complement"], level: "중", point: "'적어도 한 명' 조건은 여사건(모두 다른 쪽 선택)으로 계산", answer: "③ 17/20" },
  { year: 2025, exam: "수능", number: 27, concepts: ["sampleMean", "expectation"], level: "중", point: "모분산을 구한 뒤 V(X̄)=σ²/n과 V(aX̄+b)=a²V(X̄) 이용", answer: "③ 3" },
  { year: 2025, exam: "수능", number: 28, concepts: ["repComb"], level: "상", point: "양 끝 함숫값 조건으로 경우를 나누고, 가운데 증가 조건은 중복조합으로 세기", answer: "② 171" },
  { year: 2025, exam: "수능", number: 29, concepts: ["normal"], level: "상", point: "대칭 조건으로 평균을, 평행이동 관계로 두 분포의 관계를 구한 뒤 표준화", answer: "25" },
  { year: 2025, exam: "수능", number: 30, concepts: ["independent", "bernoulli"], level: "상", point: "동전 뒤집기 시행 3번 후 상태 조건 — 각 동전이 뒤집힌 횟수의 홀짝으로 경우 나누기", answer: "19" },

  // ── 2026학년도 수능 ──
  { year: 2026, exam: "수능", number: 23, concepts: ["repPerm"], level: "하", point: "중복순열 nΠr = nʳ 기본 계산", answer: "③ 64" },
  { year: 2026, exam: "수능", number: 24, concepts: ["conditional", "addition"], level: "하", point: "곱셈정리로 P(A∩B)를 구한 뒤 덧셈정리로 P(B) 구하기", answer: "① 7/10" },
  { year: 2026, exam: "수능", number: 25, concepts: ["addition", "classical"], level: "중", point: "'같은 색' 또는 '같은 수' — 두 사건과 교사건을 세어 덧셈정리 적용", answer: "② 8/15" },
  { year: 2026, exam: "수능", number: 26, concepts: ["estimate"], level: "중", point: "신뢰구간의 한쪽 끝과 σ/√n으로 다른 쪽 끝 구하기", answer: "⑤ 5.5" },
  { year: 2026, exam: "수능", number: 27, concepts: ["discreteRV", "expectation"], level: "중", point: "확률의 합=1로 상수를 구하고 분산 계산, V(aX)=a²V(X) 이용", answer: "④ 45" },
  { year: 2026, exam: "수능", number: 28, concepts: ["conditional"], level: "상", point: "주사위 눈에 따라 상자에 공 넣기를 반복한 뒤 조건부확률 — 눈의 조합별로 계산", answer: "② 3/16" },
  { year: 2026, exam: "수능", number: 29, concepts: ["binomDist", "normal"], level: "상", point: "E(X)로 상수를 정해 이항분포를 구하고, 정규분포로 근사하여 확률 계산", answer: "977" },
  { year: 2026, exam: "수능", number: 30, concepts: ["repComb", "samePerm"], level: "상", point: "주머니 배치 조건(개수, 이웃 조건)을 만족시키는 경우의 수 — 배치 유형별로 세기", answer: "262" },
  // ── 2027학년도 수능 ──
  { year: 2027, exam: "수능", number: 23, concepts: ["repPerm"], level: "하", point: "두 종류에서 중복을 허용해 7개를 택해 나열 — 중복순열 2⁷", answer: "③ 128" },
  { year: 2027, exam: "수능", number: 24, concepts: ["addition"], level: "하", point: "덧셈정리를 거꾸로 써서 P(A∩B) 구하기", answer: "② 1/6" },
  { year: 2027, exam: "수능", number: 25, concepts: ["binomDist", "expectation"], level: "하", point: "표준편차로 분산을 구해 n을 찾은 뒤 E(X) = np 계산", answer: "⑤ 120" },
  { year: 2027, exam: "수능", number: 26, concepts: ["classical", "complement"], level: "중", point: "두 눈의 곱 범위 조건 — 범위를 벗어나는 경우(여사건)를 세면 간단", answer: "⑤ 25/36" },
  { year: 2027, exam: "수능", number: 27, concepts: ["estimate"], level: "중", point: "신뢰구간의 가운데가 표본평균, 반 길이로 σ 구하기", answer: "① 292" },
  { year: 2027, exam: "수능", number: 28, concepts: ["samePerm"], level: "상", point: "곱이 자연수가 아닌 이웃(1/2과 1)을 피하는 배열 — 2, 4를 먼저 놓고 사이사이에 넣기", answer: "③ 800" },
  { year: 2027, exam: "수능", number: 29, concepts: ["discreteRV", "expectation"], level: "상", point: "대칭인 분포의 분산을 a로 나타내고, 1 ≤ V(X) ≤ σ(X)에서 V(X) = 1을 끌어내기", answer: "41" },
  { year: 2027, exam: "수능", number: 30, concepts: ["conditional", "independent"], level: "상", point: "한 번의 시행에서 A, B가 일어나는 경우를 분류하고, 3번 반복한 결과의 조건부확률 계산", answer: "15" },
];

window.EXAM_SOURCE_URL = "https://www.suneung.re.kr";

// 평가원 기출문제 게시글 번호 (연도별 수학 영역 '문제 및 정답' 게시글)
// 문제 보기 버튼은 평가원 사이트의 해당 게시글을 엽니다. (확률과 통계: 문제지 9~12쪽, 23~30번)
window.EXAM_PAPERS = { 2022: 5070165, 2023: 5080828, 2024: 5086092, 2025: 5089363, 2026: 5093800, 2027: 5101282 };
window.paperUrl = (year) => window.EXAM_PAPERS[year]
  ? `https://www.suneung.re.kr/boardCnts/view.do?boardID=1500234&boardSeq=${window.EXAM_PAPERS[year]}&lev=0&m=0403&s=suneung`
  : window.EXAM_SOURCE_URL;
