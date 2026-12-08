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
// ===== MENTOR5 =====
{
// 멘토링 1장 기대 효과 다시 배치 (2026.12.8). 기획 배경(x<600)은 건드리지 않는다.
// 슬라이드는 사용자가 그룹을 풀고 손봤다. 글자는 모두 지금 슬라이드에서 읽어 그대로 쓴다(줄바꿈만 새 폭에 맞춤).
// 이전 오른쪽 요소는 지우지 않고 숨긴다.
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님: ' + figma.root.name);
if (s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (다시)')) throw new Error('이미 있음');
const get = (name) => { const n = s1.findOne((m) => m.name === name && m.type === 'TEXT'); if (!n) throw new Error('없음: ' + name); return n.characters; };
const txt = {
  d1: get('단 설명 고객 관점'), d2: get('단 설명 은행 관점'),
  c1: get('도표 제목 급여일 전후 비교'), c1s: get('도표 출처 급여일 전후 비교'),
  c2: get('도표 제목 고객을 만나는 데 드는 비용'), c2s: get('도표 출처 고객을 만나는 데 드는 비용'),
  r: ['급여 처리', '공제 실수 확인'].map((k) => [get('전후 항목 ' + k), get('전 값 ' + k), get('후 값 ' + k)]),
  u: get('전후 항목 공제 이유를 이해한 외국인 직원 (38명 중)'),
  uA: get('전 값 공제 이유를 이해한 외국인 직원 (38명 중)'), uB: get('후 값 공제 이유를 이해한 외국인 직원 (38명 중)'),
  k: [0, 1].map((i) => [get('비용 항목 ' + i), get('비용 값 ' + i)]),
  n: get('직원 수'), nd: get('직원 수 설명'),
  v: ['포지셔닝', '생애 가치', '락인', '비용', '확장성'].map((k) => [get('결론 키 ' + k), get('결론 ' + k)]),
};
// 고객 설명: 좁은 폭에 맞게 줄만 바꾼다. 글자가 달라지면 원래 것을 쓴다.
const flat = (s) => s.replace(/\s*\n\s*/g, ' ');
const d1b = '사장님은 이체 한 번으로\n모국어 명세서 발송까지 끝내고,\n직원은 공제 이유를 모국어로 바로 확인합니다.';
const d1 = flat(d1b) === flat(txt.d1) ? d1b : txt.d1;
out.d1same = d1 === d1b;
const keep = new Set(['기대 효과 바탕', '머리 기대 효과', '머리 선 기대 효과', '출처']);
let hid = 0;
for (const n of s1.children) if (n.x >= 600 && n.visible && !keep.has(n.name)) { n.visible = false; hid++; }
out.hid = hid;
nodes = []; cur = s1;
const X1 = 690, W1 = 420, X2 = 1170, W2 = 670;
const colHead = (x0, n, title, desc, w) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  return put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, name: '단 설명 ' + title }), x0, 250);
};
const subTitle = (x0, title, src, y) => {
  put(T(title, { w: 'Bold', size: 20, ls: -0.5, name: '도표 제목 ' + title }), x0, y);
  put(T(src, { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '도표 출처 ' + title }), x0, y + 30);
};
// ---- 1 고객 (좁게) ----
colHead(X1, 1, '고객 관점', d1);
subTitle(X1, txt.c1, txt.c1s, 400);
txt.r.forEach(([lab, a, b], i) => {
  const y = 474 + i * 106;
  put(T(lab, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '전후 항목 ' + lab }), X1, y);
  const bx = put(rect('전 ' + lab, 140, 52, paint('white'), 12), X1, y + 30); bx.strokes = paint('border'); bx.strokeWeight = 1.5;
  const ta = put(T(a, { w: 'Bold', size: 22, color: 'gray400', ls: -1, name: '전 값 ' + lab }), 0, 0); center(ta, X1 + 70); ta.y = Math.round(y + 56 - ta.height / 2);
  arrowR(X1 + 156, y + 56, X1 + 206, 'blue', '전후 화살표 ' + lab);
  put(rect('후 ' + lab, 198, 52, paint('blue'), 12), X1 + 222, y + 30);
  const tb = put(T(b, { w: 'Bold', size: 22, color: 'white', ls: -1, name: '후 값 ' + lab }), 0, 0); center(tb, X1 + 222 + 99); tb.y = Math.round(y + 56 - tb.height / 2);
});
{ // 38명 점 그림
  const y = 690;
  put(T(txt.u, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '이해 항목' }), X1, y);
  const grid = (yy, filled, key, label, val, valKey) => {
    put(T(label, { w: 'SemiBold', size: 14, color: 'gray600', ls: -0.3, name: '점 이름 ' + label }), X1, yy);
    const v = put(T(val, { w: 'Bold', size: 22, color: valKey, ls: -1, name: '점 값 ' + label }), 0, 0); v.x = X1 + W1 - v.width; v.y = yy - 6;
    for (let i = 0; i < 38; i++) dot(X1 + (i % 19) * 21.5, yy + 26 + Math.floor(i / 19) * 21, 15, i < filled ? key : 'line', '점 ' + label + ' ' + (i + 1));
  };
  grid(y + 36, parseInt(txt.uA, 10), 'gray400', '한국어 명세서', txt.uA, 'gray400');
  grid(y + 126, parseInt(txt.uB, 10), 'blue', '모국어 명세서', txt.uB, 'blue');
}
// ---- 2 은행 (넓게) ----
colHead(X2, 2, '은행 관점', txt.d2);
subTitle(X2, txt.c2, txt.c2s, 400);
const costs = [17253, 2153];
txt.k.forEach(([lab, val], i) => {
  const y = 474 + i * 62;
  put(T(lab, { w: 'Medium', size: 14, color: 'gray600', ls: -0.5, name: '비용 항목 ' + i }), X2, y);
  const w = Math.max(24, Math.round(270 * costs[i] / costs[0]));
  put(rect('비용 막대 ' + i, w, 24, paint(i ? 'blue' : 'gray400'), 6), X2, y + 24);
  const tv = put(T(val, { w: 'Bold', size: 18, color: i ? 'blue' : 'ink', ls: -0.5, name: '비용 값 ' + i }), X2 + w + 12, 0); tv.y = y + 36 - Math.round(tv.height / 2);
});
{ // 사장님 1명 → 직원 약 4.5명 (오른쪽)
  const x = X2 + 410, y = 478;
  dot(x, y, 44, 'blue', '사장님 점');
  const bt = put(T('사장님', { w: 'Bold', size: 11, color: 'white', ls: -0.5, name: '사장님 글' }), 0, 0); center(bt, x + 22); bt.y = y + 22 - Math.round(bt.height / 2);
  arrowR(x + 52, y + 22, x + 82, 'blue', '사장님 직원 화살표');
  for (let i = 0; i < 5; i++) { const d = dot(x + 92 + i * 30, y + 8, 28, 'blue500', '직원 점 ' + (i + 1)); if (i === 4) d.opacity = 0.45; }
  const nn = put(T(txt.n, { w: 'Bold', size: 32, color: 'blue', ls: -2, name: '직원 수' }), x, y + 58);
  put(T(txt.nd, { w: 'Medium', size: 13, lh: 20, color: 'gray600', ls: -0.5, name: '직원 수 설명' }), x, nn.y + nn.height + 4);
}
// 은행이 얻는 것: 다섯 가치. 앞 셋(포지셔닝, 생애 가치, 락인)을 크게.
put(T('은행이 얻는 것', { w: 'Bold', size: 22, ls: -0.5, name: '핵심 가치 제목' }), X2, 668);
const card = (i, x, y, w, h, strong) => {
  const [k, v] = txt.v[i];
  const bg = put(rect('핵심 가치 바탕 ' + k, w, h, paint('white'), 18), x, y);
  bg.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.078, b: 0.655, a: strong ? 0.10 : 0.06 }, offset: { x: 0, y: 6 }, radius: 18, spread: 0, visible: true, blendMode: 'NORMAL' }];
  if (strong) { bg.strokes = paint('blue200'); bg.strokeWeight = 1.5; }
  dot(x + 20, y + 20, 34, strong ? 'blue' : 'blue50', '핵심 가치 배지 ' + k);
  const bn = put(T(String(i + 1), { w: 'Bold', size: 16, color: strong ? 'white' : 'blue', ls: 0, name: '핵심 가치 번호 ' + k }), 0, 0); center(bn, x + 37); bn.y = y + 37 - Math.round(bn.height / 2);
  const kt = put(T(k, { w: 'Bold', size: strong ? 24 : 20, color: strong ? 'blue' : 'ink', ls: -1, name: '핵심 가치 ' + k }), x + 66, 0); kt.y = y + 37 - Math.round(kt.height / 2);
  put(T(v, { w: 'Medium', size: 15, lh: 23, color: strong ? 'ink' : 'gray600', ls: -0.5, width: w - 40, name: '핵심 가치 설명 ' + k }), x + 20, y + 68);
};
const cw3 = Math.floor((W2 - 2 * 14) / 3), cw2 = Math.floor((W2 - 14) / 2);
for (let i = 0; i < 3; i++) card(i, X2 + i * (cw3 + 14), 706, cw3, 152, true);
for (let i = 0; i < 2; i++) card(3 + i, X2 + i * (cw2 + 14), 872, cw2, 118, false);
finish('멘토링 1장 기대 효과 (다시)');
out.over = s1.findAll((n) => n.name.startsWith('핵심 가치 설명 ')).map((t) => { const k = t.name.slice(9); const bg = s1.findOne((m) => m.name === '핵심 가치 바탕 ' + k); return [k, Math.round(bg.y + bg.height - (t.y + t.height))]; });
const right = (nm) => { const n = s1.findOne((m) => m.name === nm && m.visible); return n ? Math.round(n.x + n.width) : null; };
out.rightEdges = { d1: right('단 설명 고객 관점'), d2: right('단 설명 은행 관점'), nd: right('직원 수 설명'), k1: right('비용 값 0'), p: right('직원 점 5'), u: right('이해 항목') };
await png(s1, 'mentor_s1d', 1);
}
return out;
