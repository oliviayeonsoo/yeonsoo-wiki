// [브리지 작업] 클로징과 부록 순서 잡기 (2026.12.2)
// 사용자 요청: "클로징은 지금 20페이지(외국인 근로자가..) 쓰고, 부록 쫙 QnA 다음 순서에 만들어서 순서대로 넣어줘"
// 1) 클로징(4018:41)을 13장 규제 의심 대응(6072:4061) 바로 뒤로
// 2) 그 뒤에 APPENDIX 구분 장과 부록 A1~A19 (피치 총정리 대본 탭 "부록" 표 순서)
//    기존 장으로 되는 건 옮기고(A2, A9, A13, A15~A18), 새로 만들 장은 빈 장을 만들어 둔다(내용은 뒤 작업)
//    A14는 본편 인터뷰 장(2162:698)을 복제해서 쓴다(본편 장은 그대로 둠)
// 3) 부록 장마다 왼쪽 위에 번호표(A1, A2...)를 단다. 부록 장은 기존 부록처럼 건너뛰기 장으로 둔다.
const MAIN_LAST = '6072:4061', CLOSING = '4018:41';
const SEQ = [
  ['DIV', 'new'],
  ['A1', 'new'], ['A2', '6069:3824'], ['A3', 'new'], ['A4', 'new'], ['A5', 'new'], ['A6', 'new'], ['A7', 'new'],
  ['A8', 'new'], ['A9', '2295:198'],
  ['A10', 'new'], ['A10-2', 'new'], ['A11', 'new'], ['A12', 'new'], ['A13', '6056:2410'], ['A13-2', '6069:3904'],
  ['A14', 'clone:2162:698'], ['A15', '2186:2154'], ['A16', '2238:956'], ['A16-2', '2273:659'], ['A17', '2186:1994'],
  ['A18', 'new'], ['A18-2', '2343:384'], ['A19', 'new'], ['A19-2', 'new'],
];
const SECTION = { A1: '수익과 비용', A2: '수익과 비용', A3: '수익과 비용', A4: '수익과 비용', A5: '수익과 비용', A6: '수익과 비용', A7: '수익과 비용', A8: '시장', A9: '시장', A10: '경쟁과 두 은행', A11: '경쟁과 두 은행', A12: '경쟁과 두 은행', A13: '경쟁과 두 은행', A14: '서비스와 현장', A15: '서비스와 현장', A16: '서비스와 현장', A17: '서비스와 현장', A18: '서비스와 현장', A19: '서비스와 현장' };
const INDEX = [
  ['수익과 비용', [['A1', '금리 우대 0.2%p'], ['A2', '은행이 버는 곳'], ['A3', '손익분기 단계표'], ['A4', '불리하게 잡은 가정과 민감도'], ['A5', '구축비와 유지비'], ['A6', '확장 시나리오'], ['A7', '송금 세 경로']]],
  ['시장', [['A8', '시장 계산과 교차검증'], ['A9', '외국인 근로자 추세']]],
  ['경쟁과 두 은행', [['A10', '토스 비교 전체'], ['A11', '규제 11개 표'], ['A12', '개인정보 흐름'], ['A13', '두 은행 적용안 상세']]],
  ['서비스와 현장', [['A14', '현장 검증 원자료'], ['A15', '기존 명세서 서비스와 차이'], ['A16', '기능 상세'], ['A17', '가치사슬'], ['A18', '예상 질문과 답'], ['A19', '출처 목록']]],
];

const out = { made: [], moved: [], tagged: [] };
const all = () => figma.getSlideGrid().flat();
const byKey = (k) => all().find((s) => s.getPluginData('apx') === k);

// 1) 장 모으기 (없으면 만들기)
const seqSlides = [];
for (const [key, src] of SEQ) {
  let sl = byKey(key);
  if (!sl) {
    if (src === 'new') {
      sl = figma.createSlide(); sl.fills = paint('bg'); out.made.push(key);
    } else if (src.startsWith('clone:')) {
      const orig = await figma.getNodeByIdAsync(src.slice(6));
      if (!orig) throw new Error('복제할 장 없음: ' + src);
      sl = orig.clone(); out.made.push(key + ' (복제 ' + orig.id + ')');
    } else {
      sl = await figma.getNodeByIdAsync(src);
      if (!sl) throw new Error('기존 장 없음: ' + key + ' ' + src);
      out.moved.push(key + ' ' + src);
    }
    sl.setPluginData('apx', key);
  }
  seqSlides.push([key, sl]);
}
const closing = await figma.getNodeByIdAsync(CLOSING);
if (!closing) throw new Error('클로징 장 없음');

// 2) 순서: 본편 13장 뒤에 클로징, 그 뒤 부록
const moveIds = new Set([CLOSING, ...seqSlides.map(([, s]) => s.id)]);
const grid = figma.getSlideGrid().map((row) => row.filter((s) => !moveIds.has(s.id)));
let ri = -1, ci = -1;
grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === MAIN_LAST) { ri = r; ci = c; } }));
if (ri < 0) throw new Error('13장(규제)을 찾지 못함');
grid[ri].splice(ci + 1, 0, closing, ...seqSlides.map(([, s]) => s));
figma.setSlideGrid(grid.filter((row) => row.length));
closing.isSkippedSlide = false;
for (const [, s] of seqSlides) s.isSkippedSlide = true;

// 3) 번호표
for (const [key, s] of seqSlides) {
  if (key === 'DIV') continue;
  const G = 'IR 부록 번호표';
  const old = s.children.find((c) => c.name === G && c.visible);
  if (old) { old.visible = false; old.name = G + ' (이전)'; }
  nodes = []; cur = s;
  const base = key.split('-')[0];
  const tag = put(pill(key.includes('-') ? base + ' 이어서' : key, { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 ' + key }), 80, 52);
  const dark = s.fills && s.fills[0] && s.fills[0].type === 'SOLID' && (s.fills[0].color.r + s.fills[0].color.g + s.fills[0].color.b) < 1.2;
  put(T(SECTION[base], { w: 'SemiBold', size: 16, color: dark ? 'blue200' : 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  const g = figma.group(nodes, s); g.name = G;
  out.tagged.push(key);
}

// 4) APPENDIX 구분 장
{
  const [, sl] = seqSlides[0];
  const G = 'IR 부록 구분 장';
  for (const ch of sl.children) if (ch.visible && ch.name === G) { ch.visible = false; ch.name = G + ' (이전)'; }
  sl.fills = paint('bg');
  nodes = []; cur = sl;
  put(T('APPENDIX', { paper: true, size: 96, color: 'blue', ls: -2, name: 'APPENDIX' }), 150, 150);
  put(T('부록', { w: 'Bold', size: 26, color: 'blue500', ls: 0, name: '부록' }), 156, 290);
  put(T('발표에 다 넣지 못한 계산과 근거입니다. 질문이 나오면 번호로 바로 엽니다.', { w: 'Medium', size: 24, rawFill: NAVY60(), name: '설명' }), 222, 291);
  const COLX = [150, 570, 990, 1410], COLW = 360, TOP = 430;
  INDEX.forEach(([sec, items], i) => {
    const x = COLX[i];
    put(T(sec, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '분류 ' + sec }), x, TOP);
    hline(x, TOP + 44, COLW, '분류 선', 'ink', 1.5);
    items.forEach(([k, t], j) => {
      const y = TOP + 64 + j * 52;
      put(T(k, { w: 'Bold', size: 19, color: 'blue', ls: 0, name: '목차 ' + k }), x, y);
      put(T(t, { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, width: COLW - 64, name: '목차 제목 ' + k }), x + 64, y);
      if (j < items.length - 1) hline(x, y + 38, COLW, '목차 선');
    });
  });
  const g = figma.group(nodes, sl); g.name = G;
  await png(sl, 'apx_div', 0.6);
}

const flat = all();
out.order = flat.map((s, i) => (i + 1) + (s.isSkippedSlide ? '*' : '') + ' ' + (s.getPluginData('apx') || s.id)).slice(-34);
return out;
