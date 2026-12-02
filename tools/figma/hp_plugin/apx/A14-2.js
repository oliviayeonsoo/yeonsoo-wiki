// A14 이어서: 2차 체험 설문 집계. 출처: 페이체크 체험 조사 설문 관리 화면 "종합 결과" (2026.11.30 접수 3건, 2026.12.2 열람만 함)
// 표본이 3곳이라 비율 대신 "3곳 중 몇 곳"으로 적는다. 상호는 쓰지 않는다(공개 활용 미동의 사업장 있음).
let sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === 'A14-2');
if (!sl) {
  const a14 = await apxSlide('A14');
  sl = figma.createSlide(); sl.fills = paint('bg'); sl.setPluginData('apx', 'A14-2');
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === a14.id) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = true;
  // 번호표
  nodes = []; cur = sl;
  const tag = put(pill('A14 이어서', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 A14-2' }), 80, 52);
  put(T('서비스와 현장', { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  figma.group(nodes, sl).name = 'IR 부록 번호표';
}
const G = 'IR 부록 A14 설문 집계';
begin(sl, G);
header('2차 체험 설문 집계', '멘토링 뒤 사장님 3곳이 페이체크를 직접 써 보고 7문항에 답했습니다. 표본이 작아 비율 대신 곳 수로 적습니다.');

// 응답자
const pf = put(T('응답한 곳: 3곳 (2026.11.30 접수, 3곳 모두 직접 사용, 사업연차 모두 5년 이상). 외국인 고용 상태(복수 선택): 지금 고용 중 1곳, 과거 고용 경험 2곳, 채용 가능 또는 계획 2곳', { w: 'Medium', size: 16, color: 'gray600', ls: -0.4, align: 'CENTER', name: '응답자' }), 0, 214);
center(pf, 960);

const N = 3;
function question(x, y, w, title, multi, opts) {
  const t = put(T(title, { w: 'Bold', size: 20, color: 'ink', ls: -0.8, width: w, name: '문항 ' + title }), x, y);
  if (multi) put(pill('복수 선택', { fill: paint('border'), color: 'gray600', size: 12, padX: 8, padY: 2, name: '복수 칩' }), x + w - 78, y + 3);
  hline(x, y + t.height + 10, w, '문항 선', 'ink', 1.5);
  let yy = y + t.height + 24;
  for (const [label, n, hi] of opts) {
    put(T(label, { w: 'SemiBold', size: 16, color: 'ink', ls: -0.4, width: w - 150, name: '보기 ' + label }), x, yy);
    for (let k = 0; k < N; k++) dot(x + w - 140 + k * 22, yy + 3, 16, k < n ? (hi ? 'blue' : 'blue500') : 'line', '점');
    put(T(n + '곳', { w: 'Bold', size: 16, color: n ? (hi ? 'blue' : 'ink') : 'gray400', ls: 0, name: '곳 수' }), x + w - 66 + 22, yy);
    yy += 34;
  }
  return yy + 26;
}
const CW = 500, CX = [150, 710, 1270], TOP = 270;
let y1 = question(CX[0], TOP, CW, '1. 지금 방식보다 도움이 되나요?', false, [['매우 도움이 됨', 2, true], ['도움이 됨', 1, true]]);
question(CX[0], y1, CW, '2. 가장 도움이 되는 기능', true, [['이체 전 급여와 공제 확인', 2, true], ['이체와 명세서 발송을 한 번에', 2, true], ['모국어 명세서와 공제 설명', 1], ['지급, 발송, 열람 기록 보관', 1]]);
let y2 = question(CX[1], TOP, CW, '3. 번거롭거나 걱정되는 점', true, [['급여 계산과 번역의 정확성', 2, true], ['개인정보와 급여정보 관리', 2, true], ['기존 방식과 함께 관리하는 번거로움', 1], ['특별히 없음', 1]]);
question(CX[1], y2, CW, '4. 직원 정보를 직접 입력해도 쓸까요?', false, [['이용하겠음', 1], ['조건에 따라 이용', 2]]);
let y3 = question(CX[2], TOP, CW, '5. 지금 쓰는 은행 앱에 있으면?', false, [['이용할 의향 있음', 3, true]]);
y3 = question(CX[2], y3, CW, '6. 다른 은행에만 있으면?', false, [['급여 이체만 그 은행으로', 1], ['은행을 옮기면서까지 쓰지 않음', 1], ['판단 어려움', 1]]);
question(CX[2], y3, CW, '7. 시험 사용에 참여할까요?', false, [['있음', 1], ['설명을 더 듣고 결정', 2]]);

// 읽는 법
const RY = 880;
hline(150, RY, 1620, '아래 선');
const r = put(T('지금 쓰는 은행 앱에 있으면 3곳 모두 쓰겠다고 했지만, 다른 은행에만 있을 때 옮기겠다는 곳은 급여 이체만 옮기겠다는 1곳뿐이었습니다. 그래서 새 앱이 아니라 두 은행이 이미 가진 사장님 고객에게 붙입니다. 가장 많이 나온 걱정인 정확성과 개인정보는 A11(규제)과 A18(예상 질문)에서 답합니다.', { w: 'Medium', size: 17, lh: 27, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, RY + 20);
emph(r, '3곳 모두 쓰겠다', 'blue', 'Bold'); emph(r, '급여 이체만 옮기겠다는 1곳뿐', 'ink', 'Bold');

source('자료: 페이체크 체험 조사 설문 관리 화면 종합 결과(2026.11.30 접수 3건, 3건 모두 집계 포함, 서술 의견 없음). 의향 응답은 실제 이용과 은행 이동 실적과 다릅니다. 응답 사업장 상호는 공개 활용 동의를 다시 확인하기 전까지 적지 않습니다.');
finish(G);
await png(sl, 'apx_A14-2', 0.6);
const flat = figma.getSlideGrid().flat();
out['A14-2'] = sl.id; out.pos = flat.findIndex((s) => s.id === sl.id) + 1;
out.around = flat.slice(out.pos - 2, out.pos + 1).map((s) => (s.getPluginData('apx') || s.id) + (s.isSkippedSlide ? '*' : ''));
