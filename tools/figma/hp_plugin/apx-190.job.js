// [부록 공통] IR 덱 부록 장(A1~A19) 작업이 같이 쓰는 함수. build.sh가 각 장 코드 앞에 붙여 브리지 작업 파일을 만든다.
// 스타일은 기존 부록 장(6056:2410, 6069:3824)과 같게: 회색 배경, 파랑 제목, 회색 부제목, 선으로 나눈 표, 아래 출처.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  red: ['#E5484D', '상태/red-500'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', null],
};
const bankCol = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
const V = {};
if (bankCol) for (const id of bankCol.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(key) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  return [p];
}
const raw = (hex, opacity) => [{ type: 'SOLID', color: rgb(hex), opacity: opacity == null ? 1 : opacity }];
const NAVY60 = () => raw('#0B1F4F', 0.6);
const comma = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 18;
  t.fills = o.rawFill || paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  let from = 0, hit = false;
  while (true) {
    const i = t.characters.indexOf(word, from);
    if (i < 0) break;
    hit = true;
    if (key) t.setRangeFills(i, i + word.length, paint(key));
    if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
    from = i + word.length;
  }
  if (!hit) throw new Error('강조할 말이 없음: ' + word);
  return t;
}
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }

let nodes = [], cur = null;
const put = (n, x, y) => { cur.appendChild(n); n.x = Math.round(x); n.y = Math.round(y); nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(1, w), Math.max(1, h)); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function pill(txt, o = {}) {
  const f = figma.createFrame(); f.name = o.name || ('칩 ' + txt);
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = o.padX == null ? 12 : o.padX; f.paddingTop = f.paddingBottom = o.padY == null ? 5 : o.padY;
  f.cornerRadius = 999; f.fills = o.fill || paint('blue50');
  if (o.stroke) { f.strokes = o.stroke; f.strokeWeight = 1.5; }
  f.appendChild(T(txt, { w: o.w || 'Bold', size: o.size || 14, color: o.color || 'blue', rawFill: o.textFill, ls: -0.5 }));
  return f;
}
function hline(x, y, w, name, key, weight) { return put(rect(name || '구분선', w, weight || 1, paint(key || 'line')), x, y); }
function vline(x, y, h, name) { return put(rect(name || '세로선', 1, h, paint('line')), x, y); }
function arrowR(x0, y, x1, key, name) {
  const len = Math.round(x1 - x0);
  const v = figma.createVector(); v.name = name || '화살표';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 7 L ${len} 7 M ${len - 9} 1 L ${len} 7 L ${len - 9} 13` }];
  v.strokes = paint(key || 'gray400'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  return put(v, x0, y - 7);
}
function arrowD(x, y0, y1, key, name) {
  const len = Math.round(y1 - y0);
  const v = figma.createVector(); v.name = name || '화살표';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 7 0 L 7 ${len} M 1 ${len - 9} L 7 ${len} L 13 ${len - 9}` }];
  v.strokes = paint(key || 'gray400'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  return put(v, x - 7, y0);
}
function dot(x, y, d, key, name) { const c = figma.createEllipse(); c.name = name || '점'; c.resize(d, d); c.fills = paint(key); return put(c, x, y); }

// 셀 값: 문자열 또는 {t, w, color, size, paper, emph:[[word,key,w]]}
function cellText(v, o) {
  const c = typeof v === 'string' ? { t: v } : v;
  const t = T(c.t, { w: c.w || o.w || 'Medium', size: c.size || o.size, lh: c.lh || o.lh, color: c.color || o.color || 'gray600', paper: c.paper, ls: -0.5, width: o.width, align: o.align, name: o.name });
  if (c.emph) for (const [word, key, w] of c.emph) emph(t, word, key, w);
  return t;
}
// 표: 선으로만 나눈다. cols = [{w, head, align}], rows = [[cell...]], hi = 강조할 행 번호들
function table(x, y, cols, rows, o = {}) {
  const size = o.size || 17, lh = o.lh || Math.round(size * 1.45), pad = o.pad == null ? 12 : o.pad, gap = o.gap == null ? 20 : o.gap;
  const W = cols.reduce((s, c) => s + c.w, 0);
  let yy = y;
  if (cols.some((c) => c.head)) {
    let xx = x, hh = 0;
    for (const c of cols) {
      if (c.head) { const h = put(T(c.head, { w: 'Bold', size: o.headSize || 15, color: 'gray400', ls: -0.3, width: c.w - gap, align: c.align, name: '표 머리 ' + c.head }), xx, yy); hh = Math.max(hh, h.height); }
      xx += c.w;
    }
    yy += hh + 10;
    hline(x, yy, W, '표 머리 선', 'ink', 1.5);
  }
  rows.forEach((row, ri) => {
    const cells = [];
    let xx = x, rh = 0;
    row.forEach((v, ci) => {
      const col = cols[ci];
      const first = ci === 0 && o.firstBold !== false;
      const t = cellText(v, { w: first ? 'SemiBold' : 'Medium', size, lh, color: first ? 'ink' : 'gray600', width: col.w - gap, align: col.align, name: '표 ' + ri + '-' + ci });
      cells.push([t, xx]); rh = Math.max(rh, t.height); xx += col.w;
    });
    const top = yy;
    if (o.hi && o.hi.includes(ri)) put(rect('표 강조 바탕', W + 24, rh + pad * 2, paint(o.hiFill || 'blue50'), 10), x - 12, top + 1);
    for (const [t, cx] of cells) put(t, cx, top + pad);
    yy = top + rh + pad * 2;
    if (ri < rows.length - 1) hline(x, yy, W, '표 행 선');
  });
  return yy;
}

// ------- 부록 장 찾기, 머리 그리기 -------
async function apxSlide(key) {
  const sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === key);
  if (!sl) throw new Error('부록 장을 찾지 못함: ' + key + ' (183 작업을 먼저)');
  return sl;
}
function begin(sl, G) {
  for (const ch of sl.children) if (ch.visible && ch.name === G) { ch.visible = false; ch.name = G + ' (이전)'; }
  nodes = []; cur = sl;
}
function header(title, sub) {
  center(put(T(title, { paper: true, size: 32, color: 'blue', align: 'CENTER', name: '제목' }), 0, 100), 960);
  if (sub) center(put(T(sub, { w: 'Medium', size: 22, lh: 44, rawFill: NAVY60(), align: 'CENTER', name: '부제목' }), 0, 148), 960);
}
function sectionTitle(txt, x, y, o = {}) { return put(T(txt, { w: 'Bold', size: o.size || 21, color: o.color || 'ink', ls: -1, name: '소제목 ' + txt }), x, y); }
function source(txt) { const t = put(T(txt, { size: 13, lh: 19, color: 'gray400', ls: 0, width: 1620, name: '출처' }), 150, 0); t.y = 1048 - Math.round(t.height); return t; }
function finish(G) { const g = figma.group(nodes, cur); g.name = G; return g; }
const out = {};
// ===== A14-2 =====
{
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
}
return out;
