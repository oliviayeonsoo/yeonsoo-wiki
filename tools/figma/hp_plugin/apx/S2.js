// 본편: 2차 체험 설문 장. 1차 인터뷰 장(2162:698) 바로 뒤에 넣는다(건너뛰기 아님).
// 왼쪽: 실제 설문 첫 화면(assets/survey2-form.jpg, 2026.12.2 공개 화면을 찍음) + 아래로 흐려지는 막 + 말풍선
// 가운데와 오른쪽: 설문 결과 4개(관리 화면 종합 결과, 3곳 응답). 표본이 작아 비율 대신 곳 수로 적는다.
// 이 블록 앞에 IMG_B64 상수가 붙는다(gen 단계).
try { await figma.loadFontAsync({ family: 'Paperlogy', style: '6 SemiBold' }); } catch (e) {}
const FIRST = '2162:698', G = 'IR 2차 체험 설문';
let sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('ir') === 'survey2');
if (!sl) {
  const prev = await figma.getNodeByIdAsync(FIRST);
  if (!prev) throw new Error('1차 인터뷰 장을 찾지 못함');
  sl = figma.createSlide(); sl.fills = paint('bg'); sl.setPluginData('ir', 'survey2');
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === prev.id) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = false;
}
begin(sl, G);
const NAVY = raw('#0B1F4F');

// 제목, 부제 (다른 본편 장과 같은 자리: 가운데, y 116 / 166)
center(put(T('써 본 사장님 3곳 모두, 지금 쓰는 은행 앱에 있으면 쓰겠다고 답했습니다.', { paper: true, size: 32, color: 'blue', align: 'CENTER', lh: 50, ls: 0, name: '제목' }), 0, 116), 960);
center(put(T('대상: 외국인을 고용 중이거나 고용 경험, 채용 계획이 있는 사장님 3곳의 페이체크 체험 설문 (2026.11.30)', { w: 'Medium', size: 24, rawFill: NAVY, align: 'CENTER', lh: 50, ls: 0, name: '부제' }), 0, 166), 960);

// ---------- 왼쪽: 실제 설문 화면 ----------
const CX = 150, CY = 270, CW = 470, CH = 660;
const card = figma.createFrame(); card.name = '설문 화면'; card.resize(CW, CH); card.cornerRadius = 28; card.clipsContent = true;
card.fills = paint('white'); card.strokes = paint('border'); card.strokeWeight = 1;
card.effects = [{ type: 'DROP_SHADOW', color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a: 0.10 }, offset: { x: 0, y: 18 }, radius: 44, spread: 0, visible: true, blendMode: 'NORMAL' }];
const img = figma.createImage(figma.base64Decode(IMG_B64));
out.imgSize = await img.getSizeAsync();
const pic = figma.createRectangle(); pic.name = '설문 첫 화면'; pic.resize(CW, Math.round(CW * 1847 / 920));
pic.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FILL' }];
card.appendChild(pic); pic.x = 0; pic.y = 0;
put(card, CX, CY);
// 아래로 흐려지는 막 (배경색, 위는 투명)
const fade = rect('흐림 막', CW + 60, CH + 80, [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]],
  gradientStops: [{ position: 0, color: { r: 0.98, g: 0.98, b: 0.98, a: 0 } }, { position: 0.38, color: { r: 0.98, g: 0.98, b: 0.98, a: 0 } },
    { position: 0.78, color: { r: 0.98, g: 0.98, b: 0.98, a: 0.96 } }, { position: 1, color: { r: 0.98, g: 0.98, b: 0.98, a: 1 } }] }]);
put(fade, CX - 30, CY);
put(pill('실제 설문 화면', { fill: paint('white'), color: 'gray600', size: 14, padX: 12, padY: 5, stroke: paint('border'), name: '설문 화면 표시' }), CX + 18, CY + 18);

// 말풍선
function bubble(txt, sub, x, y, w, o) {
  const f = figma.createFrame(); f.name = o.name; f.layoutMode = 'VERTICAL'; f.itemSpacing = 8;
  f.counterAxisSizingMode = 'FIXED'; f.resize(w, 100);
  f.paddingLeft = f.paddingRight = 26; f.paddingTop = f.paddingBottom = 20; f.cornerRadius = 22; f.fills = paint(o.fill);
  f.effects = [{ type: 'DROP_SHADOW', color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a: 0.14 }, offset: { x: 0, y: 10 }, radius: 24, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const t = T(txt, { w: o.w || 'SemiBold', size: o.size || 22, lh: o.lh || 34, color: o.color, ls: -0.5, width: w - 52, name: '말' });
  f.appendChild(t); t.layoutAlign = 'STRETCH';
  if (sub) { const s = T(sub, { w: 'Medium', size: 15, color: o.subColor, ls: -0.3, name: '누가' }); f.appendChild(s); }
  f.primaryAxisSizingMode = 'AUTO';
  put(f, x, y);
  const tail = figma.createVector(); tail.name = '꼬리';
  tail.vectorPaths = [{ windingRule: 'NONZERO', data: o.tailLeft ? 'M 0 0 L 26 0 L 4 22 Z' : 'M 0 0 L 26 0 L 22 22 Z' }];
  tail.fills = paint(o.fill); put(tail, o.tailLeft ? x + 34 : x + w - 60, y + f.height - 1);
  return f;
}
const b1 = bubble('“카카오뱅크랑 케이뱅크에서 하는 거면\n신뢰되니까 당연히 하지”', '체험 설문에 참여한 사장님', CX - 10, 640, 470,
  { name: '말풍선 사장님 말', fill: 'blue', color: 'white', subColor: 'blue200', tailLeft: true });
bubble('새 앱이 아니라, 믿는 은행이 해 주니까 쓴다', null, CX + 150, 640 + b1.height + 44, 340,
  { name: '말풍선 인사이트', fill: 'yellow', color: 'ink', w: 'Bold', size: 18, lh: 26 });

// ---------- 가운데, 오른쪽: 결과 4개 ----------
const COL = [740, 1300], ROW = [282, 640], QW = 470;
function qa(x, y, q, a, hiWord) {
  const qc = put(rect('Q 원', 28, 28, paint('blue50'), 14), x, y);
  center(put(T('Q', { w: 'Bold', size: 15, color: 'blue', ls: 0, name: 'Q' }), 0, y + 4), x + 14);
  put(T(q, { w: 'Medium', size: 18, color: 'gray600', ls: -0.4, width: QW - 40, name: '질문 ' + q }), x + 40, y + 2);
  put(rect('A 원', 28, 28, paint('blue'), 14), x, y + 46);
  center(put(T('A', { w: 'Bold', size: 15, color: 'white', ls: 0, name: 'A' }), 0, y + 50), x + 14);
  const at = put(T(a, { w: 'Bold', size: 24, lh: 34, color: 'ink', ls: -0.8, width: QW - 40, name: '답 ' + a }), x + 40, y + 42);
  if (hiWord) emph(at, hiWord, 'blue');
  return y + 42 + at.height + 26;
}
function ring(cx, cy, d, keys, mid) {
  const step = 2 * Math.PI / 3, gap = 0.08;
  keys.forEach((k, i) => {
    const e = figma.createEllipse(); e.name = '고리 ' + (i + 1); e.resize(d, d);
    e.arcData = { startingAngle: -Math.PI / 2 + i * step + gap / 2, endingAngle: -Math.PI / 2 + (i + 1) * step - gap / 2, innerRadius: 0.68 };
    e.fills = paint(k); put(e, cx - d / 2, cy - d / 2);
  });
  center(put(T(mid, { paper: true, size: 30, color: 'blue', ls: 0, name: '고리 가운데' }), 0, cy - 20), cx);
  put(T('3곳 중', { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '고리 3곳 중' }), cx - 18, cy - 40);
}
function legend(x, y, rows) {
  rows.forEach(([k, label, n], i) => {
    const yy = y + i * 40;
    put(rect('범례 ' + label, 14, 14, paint(k), 7), x, yy + 5);
    put(T(label, { w: 'Medium', size: 17, color: 'gray600', ls: -0.4, name: '범례 ' + label }), x + 24, yy);
    put(T(n + '곳', { w: 'Bold', size: 17, color: k === 'line' ? 'gray400' : 'ink', ls: 0, name: '범례 수 ' + label }), x + 250, yy);
  });
}
// 1. 도움 정도
let y = qa(COL[0], ROW[0], '지금 방식보다 도움이 되나요?', '3곳 모두 도움이 된다고 했어요', '3곳 모두');
ring(COL[0] + 110, y + 80, 160, ['blue', 'blue', 'blue500'], '3곳');
legend(COL[0] + 230, y + 46, [['blue', '매우 도움이 됨', 2], ['blue500', '도움이 됨', 1]]);
// 2. 지금 은행 앱
y = qa(COL[1], ROW[0], '지금 쓰는 은행 앱에 페이체크가 있다면?', '3곳 모두 쓰겠다고 했어요', '3곳 모두');
ring(COL[1] + 110, y + 80, 160, ['blue', 'blue', 'blue'], '3곳');
legend(COL[1] + 230, y + 66, [['blue', '이용할 의향 있음', 3]]);
// 3. 도움이 되는 기능 (복수)
y = qa(COL[0], ROW[1], '가장 도움이 되는 기능은? (복수 선택)', '이체 전 점검, 이체와 명세서 한 번에', null);
const BARS = [['이체 전 급여와 공제 확인', 2], ['이체와 명세서 발송을 한 번에', 2], ['모국어 명세서와 설명', 1], ['지급, 열람 기록 보관', 1]];
BARS.forEach(([l, n], i) => {
  const by = y + i * 52, w = n * 200, hi = n === 2;
  put(rect('막대 ' + l, w, 42, paint(hi ? 'blue' : 'border'), 10), COL[0], by);
  put(T(l, { w: 'SemiBold', size: 15, color: hi ? 'white' : 'gray600', ls: -0.4, name: '막대 글 ' + l }), COL[0] + 16, by + 11);
  put(T(n + '곳', { w: 'Bold', size: 16, color: hi ? 'blue' : 'gray400', ls: 0, name: '막대 수 ' + l }), COL[0] + w + 12, by + 10);
});
// 4. 다른 은행에만 있다면
y = qa(COL[1], ROW[1], '다른 은행에만 있다면 옮길까요?', '옮기겠다는 곳은 급여 이체만 1곳이었어요', '급여 이체만 1곳');
[['급여 이체만\n그 은행으로', 'blue200', 'blue'], ['옮기면서까지\n쓰지 않음', 'border', 'gray600'], ['판단 어려움', 'border', 'gray600']].forEach(([l, k, c], i) => {
  const d = 140, x = COL[1] + i * 156;
  put(rect('동그라미 ' + l, d, d, paint(k), d / 2), x, y + 6);
  const lt = put(T(l, { w: 'SemiBold', size: 15, lh: 20, color: c, align: 'CENTER', ls: -0.4, name: '동그라미 글 ' + l }), 0, 0);
  center(lt, x + d / 2); lt.y = y + 6 + d / 2 - lt.height / 2 - 12;
  center(put(T('1곳', { w: 'Bold', size: 18, color: c, ls: 0, name: '동그라미 수' }), 0, lt.y + lt.height + 4), x + d / 2);
});
// 가운데 세로선
vline(1270, 300, 640, '결과 가운데 선');

// 아래 출처
const src = put(T('자료: 페이체크 체험 설문 관리 화면 종합 결과(2026.11.30 접수 3곳, 3곳 모두 직접 사용, 서술 의견 없음). 표본이 작아 비율 대신 곳 수로 적었습니다. 의향 응답은 실제 이용, 은행 이동 실적과 다릅니다. 전체 7문항 집계는 부록 A14 이어서.', { size: 14, lh: 20, color: 'gray400', ls: 0, width: 1620, align: 'CENTER', name: '출처' }), 150, 0);
src.y = 1040 - src.height;
finish(G);
out.bubbles = sl.findAll((n) => n.name.startsWith('말풍선') && n.visible).map((n) => [n.name, Math.round(n.height)]);
await new Promise((r) => setTimeout(r, 1500));
await png(sl, 'main_survey2', 0.6);
const flat = figma.getSlideGrid().flat();
out.id = sl.id; out.pos = flat.findIndex((s) => s.id === sl.id) + 1;
out.around = flat.slice(out.pos - 2, out.pos + 1).map((s) => s.id + (s.isSkippedSlide ? '*' : ''));
