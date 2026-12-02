// 본편 2차 체험 설문 장 (고침 2): 레퍼런스(원 차트 + Q 카드 + A 카드)에 맞춰 다시 그린다. 이전 그룹은 숨긴다.
// 왼쪽: 실제 PoC 이체 확인 화면(assets/survey2-poc.jpg)과 후기 문항 화면(assets/survey2-questions.jpg), 아래로 흐려짐
// 오른쪽 2x2: 도움 정도(원), 지금 은행 앱 이용(원), 도움 되는 기능(막대), 사장님 말(A 카드)
// "다른 은행에만 있다면" 결과는 논지에 도움이 적어 뺐다(부록 A14 이어서에는 그대로 있음).
// 이 블록 앞에 IMG_POC, IMG_Q 상수가 붙는다(gen 단계).
try { await figma.loadFontAsync({ family: 'Paperlogy', style: '6 SemiBold' }); } catch (e) {}
const sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('ir') === 'survey2');
if (!sl) throw new Error('2차 설문 장이 없음');
const G = 'IR 2차 체험 설문';
begin(sl, G);
const NAVY = raw('#0B1F4F');
const SH = (a, y, r) => [{ type: 'DROP_SHADOW', color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a }, offset: { x: 0, y }, radius: r, spread: 0, visible: true, blendMode: 'NORMAL' }];

// 제목, 부제 (다른 본편 장과 같은 자리)
center(put(T('써 본 사장님 3곳 모두, 지금 쓰는 은행 앱에 있으면 쓰겠다고 답했습니다.', { paper: true, size: 32, color: 'blue', align: 'CENTER', lh: 50, ls: 0, name: '제목' }), 0, 116), 960);
center(put(T('대상: 외국인을 고용 중이거나 고용 경험, 채용 계획이 있는 사장님 3곳의 페이체크 체험 설문 (2026.11.30)', { w: 'Medium', size: 24, rawFill: NAVY, align: 'CENTER', lh: 50, ls: 0, name: '부제' }), 0, 166), 960);

// ---------- 왼쪽: 실제 체험 화면 두 장 ----------
async function phone(b64, iw, ih, x, y, w, h, name) {
  const f = figma.createFrame(); f.name = name; f.resize(w, h); f.cornerRadius = 26; f.clipsContent = true;
  f.fills = paint('white'); f.strokes = paint('border'); f.strokeWeight = 1; f.effects = SH(0.12, 16, 40);
  const img = figma.createImage(figma.base64Decode(b64)); await img.getSizeAsync();
  const r = figma.createRectangle(); r.name = name + ' 그림'; r.resize(w, Math.round(w * ih / iw));
  r.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' }];
  f.appendChild(r); r.x = 0; r.y = 0;
  return put(f, x, y);
}
await phone(IMG_POC, 600, 1173, 140, 290, 300, 620, '체험 화면 PoC 이체 확인');
await phone(IMG_Q, 600, 1106, 345, 350, 300, 620, '체험 화면 후기 문항');
put(rect('흐림 막', 560, 740, [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]],
  gradientStops: [{ position: 0, color: { r: 0.98, g: 0.98, b: 0.98, a: 0 } }, { position: 0.5, color: { r: 0.98, g: 0.98, b: 0.98, a: 0 } },
    { position: 0.86, color: { r: 0.98, g: 0.98, b: 0.98, a: 0.97 } }, { position: 1, color: { r: 0.98, g: 0.98, b: 0.98, a: 1 } }] }]), 115, 290);
put(pill('1  페이체크 직접 써 보기', { fill: paint('blue'), color: 'white', size: 15, padX: 14, padY: 6, name: '단계 1' }), 128, 270);
put(pill('2  후기 8문항에 답하기', { fill: paint('white'), color: 'blue', size: 15, padX: 14, padY: 6, stroke: paint('blue200'), name: '단계 2' }), 380, 330);

// ---------- 오른쪽: 같은 크기 섹션 4개 ----------
const X = [700, 1260], Y = [258, 640], W = 530, H = 362;
function section(x, y, q, key) {
  put(rect('섹션 바탕 ' + key, W, H, paint('blue50'), 24), x, y);
  const qb = rect('Q 상자 ' + key, W - 40, 64, paint('white'), 16); qb.effects = SH(0.05, 4, 12); put(qb, x + 20, y + 20);
  put(T('Q.', { w: 'Bold', size: 22, color: 'blue', ls: 0, name: 'Q.' }), x + 42, y + 37);
  const qt = put(T(q[0], { w: 'SemiBold', size: 18, lh: 26, color: 'ink', ls: -0.5, width: W - 130, name: '질문 ' + key }), x + 84, y + 0);
  qt.y = y + 20 + 32 - qt.height / 2;
  if (q[1]) emph(qt, q[1], 'blue', 'Bold');
}
function srcLine(x, y, txt) { put(T(txt, { size: 12, color: 'gray400', ls: 0, name: '섹션 출처' }), x + 24, y + H - 26); }
// 원 차트: slices = [[곳 수, 색, 글색, 이름표]]
function pie(cx, cy, R, slices) {
  let a = -Math.PI / 2;
  for (const [n, k, , lab] of slices) {
    const span = 2 * Math.PI * n / 3, e = figma.createEllipse(); e.name = '원 ' + lab; e.resize(R * 2, R * 2);
    if (n < 3) e.arcData = { startingAngle: a, endingAngle: a + span, innerRadius: 0 };
    e.fills = paint(k); e.effects = SH(0.10, 8, 20); put(e, cx - R, cy - R);
    a += span;
  }
  a = -Math.PI / 2;
  for (const [n, k, tc, lab] of slices) {
    const span = 2 * Math.PI * n / 3, mid = a + span / 2, rr = n === 3 ? 0 : R * (n === 1 ? 0.55 : 0.42);
    const lx = cx + rr * Math.cos(mid), ly = cy + rr * Math.sin(mid);
    const pl = put(pill(lab, { fill: paint('white'), color: k === 'blue' ? 'blue' : 'blue', size: n === 1 ? 13 : 15, padX: 10, padY: 4, name: '원 이름표 ' + lab }), 0, 0);
    pl.x = Math.round(lx - pl.width / 2); pl.y = Math.round(ly - (n === 1 ? 26 : 34));
    const v = put(T(n + '곳', { paper: true, size: n === 1 ? 24 : 34, color: tc, ls: 0, name: '원 값 ' + lab }), 0, 0);
    v.x = Math.round(lx - v.width / 2); v.y = pl.y + pl.height + 4;
    a += span;
  }
}
function bigStat(x, y, top, line) {
  put(T('3곳 중', { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.3, name: '큰 수 머리' }), x, y);
  put(T(top, { paper: true, size: 52, color: 'blue', ls: 0, name: '큰 수' }), x, y + 26);
  put(T(line, { w: 'Medium', size: 17, lh: 25, color: 'gray600', ls: -0.4, width: 200, name: '큰 수 설명' }), x, y + 96);
}
// 1. 도움 정도
section(X[0], Y[0], ['지금 급여 관리 방식보다 페이체크가 도움이 될 것 같나요?', '도움이']);
pie(X[0] + 150, Y[0] + 215, 105, [[2, 'blue', 'white', '매우 도움이 됨'], [1, 'blue500', 'white', '도움이 됨']]);
bigStat(X[0] + 310, Y[0] + 150, '3곳', '모두 도움이 된다고 답했어요');
srcLine(X[0], Y[0], '5점 척도, 매우 도움 2곳, 도움 1곳');
// 2. 지금 은행 앱
section(X[1], Y[0], ['지금 쓰는 은행 앱에서 제공된다면 이용하시겠어요?', '지금 쓰는 은행 앱']);
pie(X[1] + 150, Y[0] + 215, 105, [[3, 'blue', 'white', '이용할 의향 있음']]);
bigStat(X[1] + 310, Y[0] + 150, '3곳', '모두 이용하겠다고 답했어요');
srcLine(X[1], Y[0], '5점 척도, 3곳 모두 4점(이용할 의향 있음)');
// 3. 도움 되는 기능
section(X[0], Y[1], ['가장 도움이 될 것 같은 기능은? (2개까지 선택)', '가장 도움']);
const BARS = [['이체 전 급여, 공제 확인', 2], ['이체와 명세서 발송 한 번에', 2], ['모국어 명세서와 설명', 1], ['지급, 열람 기록 보관', 1]];
BARS.forEach(([l, n], i) => {
  const by = Y[1] + 108 + i * 54, w = n === 2 ? 470 : 250, hi = n === 2, bx = X[0] + 30;
  const bar = put(rect('막대 ' + l, w, 44, paint(hi ? 'blue' : 'border'), 8), bx, by);
  if (hi) {
    bar.effects = SH(0.12, 6, 14);
    const pl = put(pill(l, { fill: paint('white'), color: 'blue', size: 14, padX: 12, padY: 4, name: '막대 이름표 ' + l }), bx + 12, by + 8);
    put(T(n + '곳', { paper: true, size: 18, color: 'white', ls: 0, name: '막대 값 ' + l }), bx + w - 46, by + 11);
  } else {
    put(T(l, { w: 'Medium', size: 14, color: 'gray600', ls: -0.3, name: '막대 글 ' + l }), bx + 16, by + 13);
    put(T(n + '곳', { w: 'Bold', size: 15, color: 'gray400', ls: 0, name: '막대 값 ' + l }), bx + w - 38, by + 12);
  }
});
srcLine(X[0], Y[1], '복수 선택, 3곳 응답');
// 4. 사장님 말 (A 카드)
section(X[1], Y[1], ['카카오뱅크, 케이뱅크 같은 은행 앱에서 제공된다면?', '은행 앱']);
const ac = rect('A 카드', W - 40, 214, paint('blue'), 18); ac.effects = SH(0.16, 10, 24); put(ac, X[1] + 20, Y[1] + 104);
put(T('A.', { w: 'Bold', size: 22, color: 'white', ls: 0, name: 'A.' }), X[1] + 44, Y[1] + 126);
const qt = put(T('“카카오뱅크랑 케이뱅크에서 하는 거면\n신뢰되니까 당연히 하지”', { w: 'Bold', size: 22, lh: 34, color: 'white', ls: -0.6, width: W - 130, name: '사장님 말' }), X[1] + 84, Y[1] + 124);
emph(qt, '신뢰되니까 당연히 하지', 'yellow');
put(T('새 앱이 아니라, 믿는 은행이 해 주니까 씁니다.', { w: 'SemiBold', size: 17, color: 'yellow', ls: -0.4, name: '인사이트' }), X[1] + 84, Y[1] + 124 + qt.height + 18);
put(T('체험 설문에 참여한 사장님', { w: 'Medium', size: 14, color: 'blue200', ls: -0.3, name: '누가' }), X[1] + 84, Y[1] + 124 + qt.height + 50);
srcLine(X[1], Y[1], '체험 중 사장님이 직접 한 말 (설문 집계 아님)');

// 아래 출처
const src = put(T('자료: 페이체크 체험 설문 관리 화면 종합 결과(2026.11.30 접수 3곳, 3곳 모두 직접 사용). 표본이 작아 비율 대신 곳 수로 적었습니다. 의향 응답은 실제 이용 실적과 다릅니다. 전체 집계는 부록 A14 이어서. 왼쪽 화면은 체험 설문의 실제 화면(가상 데이터)입니다.', { size: 13, lh: 19, color: 'gray400', ls: 0, width: 1620, align: 'CENTER', name: '출처' }), 150, 0);
src.y = 1052 - src.height;
finish(G);
await new Promise((r) => setTimeout(r, 1500));
await png(sl, 'main_survey2', 0.6);
out.id = sl.id;
