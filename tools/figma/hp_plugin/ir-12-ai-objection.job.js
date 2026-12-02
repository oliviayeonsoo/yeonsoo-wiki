// [브리지 작업] 12장 의심 대응: AI ("그냥 챗GPT 쓰면 되지 않나요?") 새 장 (2026.12.2)
// 사용자 레퍼런스 두 장:
//   1) 검은 배경, 왼쪽 위와 오른쪽 위 작은 글, 가운데 큰 문장(핵심 말에 색), 아래쪽 큰 행성 곡선 위에 기울어진 알약 태그와 작은 색 점.
//   2) 남색 배경, 왼쪽 회색 테두리 알약(문제) → 화살표 → 오른쪽 노란 알약(해결), 맨 아래 줄은 알약 없이 글만.
// 사용자 지시: 1번 레퍼의 가운데 문단 두 개 자리에 2번 레퍼의 본문(비교)을 넣는다.
// 내용: 피치 총정리 독스 12장 표와 대본 그대로(챗GPT에 시키면 / 은행 앱 안의 페이체크). 태그 말도 그 표에서 가져온다.
// 두 은행 적용안 장(6054:2231) 뒤, 그 뒤에 붙은 부록 장들 다음에 넣는다. 다시 실행하면 이전 그룹은 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const NAME = 'IR 12 의심 대응: AI', G = 'IR 12 AI 의심 대응 그림';
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], yellow: ['#FFE300', '브랜드/yellow-400'],
  ink: ['#1E1E1E', '뉴트럴/ink'], red: ['#E5484D', '상태/red-500'], white: ['#FFFFFF', null],
  navy: ['#0B1F4F', null], navy900: ['#071433', null], navy300: ['#8C98B8', null],
};
const bank = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
const V = {};
if (bank) for (const id of bank.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(key) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  return [p];
}
const raw = (hex, opacity) => [{ type: 'SOLID', color: rgb(hex), opacity: opacity == null ? 1 : opacity }];
const W = (o) => raw('#FFFFFF', o);
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 18;
  t.fills = o.rawFill || paint(o.color || 'white');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, fills, style) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  if (fills) t.setRangeFills(i, i + word.length, fills);
  if (style) t.setRangeFontName(i, i + word.length, style);
}

// ---------- 장 만들기 (있으면 다시 쓰기) ----------
// 장 이름은 Slides가 쪽번호로 바꿔 버리므로, 이 그림 그룹이 든 장을 찾는다. 첫 실행이 중간에 멈춰 남은 빈 장(6071:3985)이 있으면 그것을 쓴다.
// 두 은행 적용안 장은 사용자가 복제해 id가 바뀌었다(6054:2231 → 6069:3512 등). 그래서 '폰 두 대' 그림 그룹(사용자가 그룹을 풀었으면 카카오뱅크 폰)이 든 장을 찾는다.
const flat0 = figma.getSlideGrid().flat();
let sl = flat0.find((x) => x.children.some((ch) => ch.name.startsWith(G)));
if (!sl) { const e = flat0.find((x) => x.id === '6071:3985'); if (e && e.children.length === 0) sl = e; }
if (!sl) sl = figma.createSlide();
sl.name = NAME;
const twoBank = flat0.find((x) => x.id !== sl.id && x.children.some((ch) => ch.visible && (ch.name === 'IR 두 은행 적용안 그림 (폰 두 대)' || ch.name === '카카오뱅크 폰 (카카오톡 알림톡)')));
if (!twoBank) throw new Error('두 은행 적용안 장(폰 두 대 그림)을 찾지 못함');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((x, c) => { if (x.id === twoBank.id) { ri = r; ci = c; } }));
  if (ri < 0) throw new Error('두 은행 적용안 장을 찾지 못함');
  while (ci + 1 < grid[ri].length && grid[ri][ci + 1].isSkippedSlide) ci++;
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
sl.fills = paint('navy');
for (const ch of sl.children) if (ch.visible && ch.name.startsWith(G)) { ch.visible = false; ch.name = G + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { sl.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function pill(txt, o) {
  const f = figma.createFrame(); f.name = o.name || '알약 ' + txt;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.counterAxisAlignItems = 'CENTER';
  f.paddingLeft = f.paddingRight = o.padX || 24; f.paddingTop = f.paddingBottom = o.padY || 12;
  f.cornerRadius = 999; f.fills = o.fill || [];
  if (o.stroke) { f.strokes = o.stroke; f.strokeWeight = o.strokeW || 1.5; f.strokeAlign = 'INSIDE'; }
  f.clipsContent = false;
  f.appendChild(T(txt, { w: o.w || 'Medium', size: o.size || 20, rawFill: o.textFill, ls: o.ls == null ? -0.5 : o.ls }));
  sl.appendChild(f); nodes.push(f);
  return f;
}
// 가운데를 기준으로 기울여 놓기 (rotation은 왼쪽 위를 축으로 돌기 때문에 행렬로 놓는다)
function placeRotated(n, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), w = n.width, h = n.height;
  n.relativeTransform = [[c, s, cx - (c * w / 2 + s * h / 2)], [-s, c, cy - (-s * w / 2 + c * h / 2)]];
}

// ---------- 위 모서리 작은 글 (레퍼 1) ----------
put(T('의심 대응 01', { w: 'SemiBold', size: 16, rawFill: W(0.7), ls: 12, name: '왼쪽 위 글' }), 120, 64);
{ const t = T('PAYCHECK', { w: 'SemiBold', size: 16, rawFill: W(0.7), ls: 12, name: '오른쪽 위 글' }); put(t, 0, 64); t.x = 1800 - t.width; }

// ---------- 가운데 큰 문장 (레퍼 1) ----------
center(put(T('“그냥 챗GPT 쓰면 되지 않나요?”', { w: 'Medium', size: 22, rawFill: raw('#FFE300', 0.9), ls: -0.5, name: '질문' }), 0, 128), 960);
{
  const h = T('AI는 돈이 나간 자리에 붙어야 합니다', { paper: true, size: 48, rawFill: W(1), ls: -1.5, name: '큰 문장' });
  emph(h, '돈이 나간 자리', paint('yellow'));
  center(put(h, 0, 166), 960);
}
{
  const t = T('번역은 저희도 기계 번역을 씁니다. 차이는 어디에 붙어 있느냐입니다.', { w: 'Regular', size: 26, rawFill: W(0.88), ls: -1, name: '둘째 문장' });
  emph(t, '어디에 붙어 있느냐', null, { family: F, style: 'Bold' });
  center(put(t, 0, 240), 960);
}

// ---------- 비교 (레퍼 2) ----------
const LX = 360, RX = 1060, Y0 = 392, STEP = 68;
{
  const tag = (txt, x) => { const p = pill(txt, { fill: W(0.1), textFill: W(0.78), w: 'SemiBold', size: 16, padX: 16, padY: 8, name: '열 이름 ' + txt }); p.x = x; p.y = 322; };
  tag('챗GPT에 시키면', LX); tag('은행 앱 안의 페이체크', RX);
}
const rows = [
  ['사장님이 적어 준 숫자만 안다', '실제 이체 기록으로 명세서를 채운다'],
  ['매달 복사, 번역 요청, 직원마다 따로 전송', '원래 하던 이체 한 번, 더하는 단계 없음'],
  ['계산과 번역을 사장님이 다시 확인', '보내기 전에 최저임금과 숙식비 한도를 점검'],
  ['이름과 급여를 외부 AI에 붙여 넣음', '은행 안에서 처리 (개인정보 보호법 제26조 위탁)'],
  ['대화 기록은 교부 증빙이 안 됨', '지급, 발송, 열람 기록이 증빙으로 남음'],
];
rows.forEach(([l, r], i) => {
  const y = Y0 + i * STEP;
  const lp = pill(l, { fill: W(0.05), stroke: W(0.35), textFill: W(0.82), w: 'Medium', size: 20, name: '왼쪽 알약 ' + (i + 1) });
  lp.x = LX; lp.y = y;
  const dot = figma.createEllipse(); dot.name = '빨간 점'; dot.resize(9, 9); dot.fills = paint('red'); put(dot, lp.x + lp.width - 10, y + 2);
  const rp = pill(r, { fill: paint('yellow'), textFill: paint('ink'), w: 'SemiBold', size: 20, name: '오른쪽 알약 ' + (i + 1) });
  rp.x = RX; rp.y = y;
  const ay = y + lp.height / 2, x0 = lp.x + lp.width + 18, x1 = RX - 18;
  const v = figma.createVector(); v.name = '화살표 ' + (i + 1);
  const len = x1 - x0;
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 6 L ${len} 6 M ${len - 9} 0 L ${len} 6 L ${len - 9} 12` }];
  v.strokes = W(0.4); v.strokeWeight = 1.5; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  put(v, x0, ay - 6);
});
{
  const y = Y0 + rows.length * STEP + 8;
  const l = T('은행에 남는 것: 없음', { w: 'Medium', size: 22, rawFill: W(0.6), ls: -0.5, name: '왼쪽 마지막 줄' }); put(l, LX + 4, y);
  const r = T('은행에 남는 것: 급여 통장과 사장님 대출 심사 자료', { w: 'Bold', size: 22, rawFill: paint('yellow'), ls: -0.5, name: '오른쪽 마지막 줄' }); put(r, RX + 4, y);
}

// ---------- 아래 행성 곡선 + 떠 있는 태그 (레퍼 1) ----------
{
  const arc = figma.createEllipse(); arc.name = '행성 곡선'; arc.resize(2700, 1500); arc.fills = paint('navy300');
  put(arc, 960 - 1350, 868);
}
const tags = [
  // [말, 가운데 x, 가운데 y, 기울기(도, 시계 반대 +), 모양]
  ['모국어 명세서', 300, 920, -12, 'glass'],
  ['개인정보 보호', 340, 996, -14, 'glassOn'],
  ['이체 기록', 250, 1070, -10, 'dark'],
  ['교부 증빙', 980, 900, -10, 'glass'],
  ['최저임금 점검', 900, 980, 8, 'dark'],
  ['고용노동부 번역본', 1010, 1060, -6, 'glassOn'],
  ['대출 심사 자료', 1560, 900, 10, 'glass'],
  ['급여 통장', 1450, 1000, -8, 'dark'],
];
for (const [txt, cx, cy, deg, kind] of tags) {
  const o = { size: 26, w: 'Medium', ls: 2, padX: 34, padY: 14, name: '태그 ' + txt };
  if (kind === 'dark') { o.fill = paint('navy900'); o.textFill = W(1); }
  else if (kind === 'glass') { o.fill = W(0.08); o.stroke = W(0.9); o.strokeW = 2; o.textFill = W(0.95); }
  else { o.fill = W(0.35); o.stroke = W(0.95); o.strokeW = 2; o.textFill = W(1); }
  placeRotated(pill(txt, o), cx, cy, deg);
}
for (const [cx, cy, d, key] of [[438, 958, 26, 'blue500'], [1652, 942, 32, 'yellow']]) {
  const e = figma.createEllipse(); e.name = '색 점'; e.resize(d, d); e.fills = paint(key); put(e, cx - d / 2, cy - d / 2);
}

const grp = figma.group(nodes, sl);
grp.name = G;
await png(sl, 'ir12_ai', 0.8);
const flat = figma.getSlideGrid().flat();
return { after: twoBank.id, slide: sl.id, group: grp.id, pos: flat.findIndex((x) => x.id === sl.id) + 1, of: flat.length };
