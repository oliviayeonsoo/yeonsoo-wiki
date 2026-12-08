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

// 부록 글자 키우기(2026.12.3 사용자 요청): SCALE_UP을 켜면 24 미만 글자를 키운다(20~23은 +2, 19 이하는 +3). 줄 높이도 같은 비율로.
let SCALE_UP = false;
const upSize = (s) => (!SCALE_UP || s >= 24 ? s : s + (s >= 20 ? 2 : 3));
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  const s0 = o.size || 18, s1 = upSize(s0);
  t.fontSize = s1;
  if (o.lh) o = { ...o, lh: Math.round(o.lh * s1 / s0) };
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

// ------- 이어서 장 만들기: afterKey 장 바로 뒤에 새 장(건너뛰기)과 번호표를 만든다. 이미 있으면 그대로 돌려준다 -------
async function apxAfter(key, afterKey, section) {
  let sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === key);
  if (sl) return sl;
  const prev = await apxSlide(afterKey);
  sl = figma.createSlide(); sl.fills = paint('bg'); sl.setPluginData('apx', key);
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === prev.id) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = true;
  nodes = []; cur = sl;
  const tag = put(pill(key.split('-')[0] + ' 이어서', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 ' + key }), 80, 52);
  put(T(section, { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  figma.group(nodes, sl).name = 'IR 부록 번호표';
  return sl;
}
function swatch(x, y, key, label) {
  put(rect('범례 ' + label, 16, 16, paint(key), 4), x, y + 2);
  return put(T(label, { w: 'Medium', size: 15, color: 'gray600', ls: -0.3, name: '범례 글 ' + label }), x + 24, y);
}
const out = {};
// ===== MENTOR7 =====
{
// 멘토링 1장 기대 효과 큰 수정 (2026.12.8). 수치를 빼고 As is → To be 전후 비교로. 기획 배경(x<600)은 건드리지 않는다.
// 직전 그룹과 출처는 지우지 않고 숨긴다. 단 설명 두 문장은 직전 슬라이드에서 그대로 읽는다.
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님');
const NEW = '멘토링 1장 기대 효과 (전후)';
if (s1.findOne((n) => n.name === NEW)) throw new Error('이미 있음');
const OLD = s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (다시)');
if (!OLD) throw new Error('직전 그룹 없음');
const d1 = OLD.findOne((n) => n.name === '단 설명 고객 관점').characters;
const d2 = OLD.findOne((n) => n.name === '단 설명 은행 관점').characters;
const scale = s1.findOne((n) => n.name === '결론 확장성').characters;
OLD.visible = false;
const src = s1.findOne((n) => n.name === '출처' && n.parent === s1); if (src) src.visible = false;
nodes = []; cur = s1;
const wrap = (str, o, maxW) => {
  const lines = []; let line = '';
  for (const w of str.split(' ')) {
    const test = line ? line + ' ' + w : w;
    const t = T(test, o); const tw = t.width; t.remove();
    if (tw > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines.join('\n');
};
const X1 = 690, W1 = 450, X2 = 1190, W2 = 650;
const colHead = (x0, n, title, desc) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, name: '단 설명 ' + title }), x0, 250);
};
// 전후 한 줄: 흰 상자(As is) → 파란 상자(To be)
const RY = 416, RH = 84, RG = 20;
const row = (tag, i, x, wa, wb, a, b) => {
  const y = RY + i * (RH + RG);
  const A = put(rect('As is 상자 ' + tag, wa, RH, paint('white'), 12), x, y); A.strokes = paint('border'); A.strokeWeight = 1.5;
  const oa = { w: 'Medium', size: 15, lh: 23, color: 'gray600', ls: -0.5 };
  const ta = put(T(wrap(a, oa, wa - 40), { ...oa, name: 'As is 글 ' + tag }), x + 20, 0); ta.y = Math.round(y + RH / 2 - ta.height / 2);
  arrowR(x + wa + 12, y + RH / 2, x + wa + 48, 'blue', '전후 화살표 ' + tag);
  const bx = x + wa + 60;
  put(rect('To be 상자 ' + tag, wb, RH, paint('blue'), 12), bx, y);
  const ob = { w: 'SemiBold', size: 16, lh: 24, color: 'white', ls: -0.5 };
  const tb = put(T(wrap(b, ob, wb - 36), { ...ob, align: 'CENTER', name: 'To be 글 ' + tag }), 0, 0); center(tb, bx + wb / 2); tb.y = Math.round(y + RH / 2 - tb.height / 2);
  return bx;
};
const heads = (x, bx) => {
  put(T('As is', { w: 'Bold', size: 16, color: 'gray400', ls: 0, name: 'As is 머리 ' + x }), x, RY - 34);
  put(T('To be', { w: 'Bold', size: 16, color: 'blue', ls: 0, name: 'To be 머리 ' + x }), bx, RY - 34);
};
// ---- 1 고객 ----
colHead(X1, 1, '고객 관점', d1);
const cust = [
  ['엑셀로 만들어 출력하고 서명받는다', '이체하면 모국어 명세서가 함께 나간다'],
  ['공제 실수를 송금한 뒤에 안다', '보내기 전에 실수를 잡는다'],
  ['직원이 금액 차이를 묻는다', '직원이 공제 이유를 모국어로 확인한다'],
];
let bx1; cust.forEach(([a, b], i) => { bx1 = row('고객 ' + (i + 1), i, X1, 190, W1 - 190 - 60, a, b); });
heads(X1, bx1);
// ---- 2 은행 ----
colHead(X2, 2, '은행 관점', d2);
const bank = [
  ['포지셔닝', '외국인 고객 유치를 광고에 기댄다', '외국인이 월급을 받는 자리를 먼저 차지한다'],
  ['생애 가치', '외국인 직원은 사장님 거래와 따로 있다', '사장님 한 명을 통해 직원들까지 매달 만난다'],
  ['락인', '명세서가 엑셀과 종이에 흩어진다', '쌓인 급여 기록이 분쟁 증빙과 소득 이력이 된다'],
];
const KW = 96;
let bx2; bank.forEach(([k, a, b], i) => {
  const y = RY + i * (RH + RG);
  const kt = put(T(k, { w: 'Bold', size: 18, color: 'blue', ls: -0.5, name: '가치 ' + k }), X2, 0); kt.y = Math.round(y + RH / 2 - kt.height / 2);
  bx2 = row('은행 ' + k, i, X2 + KW, 214, W2 - KW - 214 - 60, a, b);
});
heads(X2 + KW, bx2);
// 어떻게 가능한가: 이미 쓰는 이체 화면 + 모국어 명세서 → 광고비 없는 고객 접점
{
  const cy = 860;
  const circ = (x, d, fill, stroke, label, color, w, name) => {
    const c = put(figma.createEllipse(), x, cy - d / 2); c.resize(d, d); c.name = name; c.fills = fill; if (stroke) { c.strokes = stroke; c.strokeWeight = 1.5; }
    const t = put(T(label, { w, size: 16, lh: 23, color, ls: -0.5, align: 'CENTER', name: name + ' 글' }), 0, 0); center(t, x + d / 2); t.y = Math.round(cy - t.height / 2);
  };
  let x = X2;
  circ(x, 130, paint('white'), paint('border'), '이미 쓰는\n이체 화면', 'gray600', 'Medium', '원 이체 화면'); x += 130;
  const plus = put(T('+', { w: 'Medium', size: 28, color: 'gray400', ls: 0, name: '더하기' }), 0, 0); center(plus, x + 22); plus.y = Math.round(cy - plus.height / 2); x += 44;
  circ(x, 130, paint('blue50'), paint('blue200'), '모국어\n명세서', 'blue', 'SemiBold', '원 모국어 명세서'); x += 130;
  arrowR(x + 14, cy, x + 58, 'blue', '원 화살표'); x += 72;
  circ(x, 150, paint('blue'), null, '광고비 없는\n고객 접점', 'white', 'Bold', '원 고객 접점'); x += 150;
  const sx = x + 28;
  const pk = put(T('확장성', { w: 'Bold', size: 18, color: 'blue', ls: -0.5, name: '확장성 키' }), sx, cy - 40);
  put(T(wrap(scale, { w: 'Medium', size: 15, lh: 23, ls: -0.5 }, X2 + W2 - sx), { w: 'Medium', size: 15, lh: 23, color: 'gray600', ls: -0.5, name: '확장성 글' }), sx, pk.y + pk.height + 8);
}
finish(NEW);
const g = s1.findOne((n) => n.name === NEW);
out.box = [Math.round(g.x), Math.round(g.y), Math.round(g.x + g.width), Math.round(g.y + g.height)];
out.fit = g.findAll((n) => n.name.startsWith('As is 글') || n.name.startsWith('To be 글')).map((t) => [t.name, t.characters.split('\n').length]);
await png(s1, 'mentor_s1f', 1);
}
return out;
