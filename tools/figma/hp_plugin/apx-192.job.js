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
// ===== A02-2 =====
{
// A2 이어서: 사업장 1곳 연 수익 최대치. 출처: tools/market/data/processed/unit_revenue.csv (revenue_model.py), 직원 수 = E-9 286,884 ÷ 63,422곳
const sl = await apxAfter('A2-2', 'A2', '수익과 비용'), G = 'IR 부록 A2 수익 최대치';
begin(sl, G);
header('사업장 1곳 연 수익 최대치', '직원 전부가 급여 통장과 송금을 옮기고 모든 국가에 직접 보낼 때의 위쪽 끝입니다. 본전 계산(A2)에는 진한 두 칸만 씁니다.');
const PS = 286884 / 63422;
const W = (v) => Math.round(v * PS);
// [항목, 카카오뱅크, 케이뱅크, 색, 계산]
const ITEMS = [
  ['사업자 대출 이익 (떼일 돈 뺀 값)', 17816, 11396, 'blue', '사업장 단위'],
  ['사업자 급여 계좌 예치 이익', 9314, 11250, 'blue500', '사업장 단위'],
  ['직원 급여 통장 예치 이익', W(2059), W(2487), 'blue200', '직원 1명 2,059원(카카오뱅크), 2,487원(케이뱅크) × 4.52명'],
  ['송금 수수료', W(20051), W(14322), 'blue50', '직원 1명 20,051원(카카오뱅크), 14,322원(케이뱅크) × 4.52명'],
  ['송금 환전 스프레드', W(23018), W(23018), 'line', '직원 1명 23,018원 × 4.52명'],
];
const BANKS = ['카카오뱅크', '케이뱅크'];
const tot = [0, 1].map((b) => ITEMS.reduce((s, it) => s + it[1 + b], 0));
const X0 = 360, SC = 1180 / 240000, TOP = 262, BH = 52;
[0, 1].forEach((b) => {
  const y = TOP + b * 92;
  put(T(BANKS[b], { w: 'Bold', size: 20, color: 'ink', ls: -0.5, name: '은행 ' + BANKS[b] }), 160, y + BH / 2 - 13);
  let x = X0;
  ITEMS.forEach((it, i) => {
    const w = it[1 + b] * SC;
    const r = put(rect('막대 ' + BANKS[b] + ' ' + it[0], w, BH, paint(it[3])), x, y);
    if (i < 4) { r.strokes = paint('white'); r.strokeWeight = 2; r.strokeAlign = 'INSIDE'; }
    if (b === 0 && i === 1) { // 본전 계산에 쓰는 두 칸 표시
      const bw = x + w - X0;
      put(rect('본전 칸 선', bw, 2, paint('blue')), X0, y - 14);
      put(rect('본전 칸 선 왼', 2, 10, paint('blue')), X0, y - 14);
      put(rect('본전 칸 선 오른', 2, 10, paint('blue')), X0 + bw - 2, y - 14);
      put(T('본전 계산에 쓰는 부분', { w: 'Bold', size: 14, color: 'blue', ls: -0.3, name: '본전 칸 글' }), X0, y - 40);
    }
    x += w;
  });
  put(T((tot[b] / 10000).toFixed(1) + '만 원', { w: 'Bold', size: 22, color: 'ink', ls: -0.3, name: '합계 ' + BANKS[b] }), x + 16, y + BH / 2 - 15);
});
// 범례
let lx = X0, ly = TOP + 92 + BH + 26;
ITEMS.forEach((it) => { const t = swatch(lx, ly, it[3], it[0]); lx += 24 + t.width + 30; });
// 표
const rows = ITEMS.map((it) => [it[0], comma(it[1]) + '원', comma(it[2]) + '원', it[4]]);
rows.push([{ t: '합계 (비용 빼기 전)', w: 'Bold', color: 'ink' }, { t: comma(tot[0]) + '원', w: 'Bold', color: 'ink' }, { t: comma(tot[1]) + '원', w: 'Bold', color: 'ink' }, '비용(알림톡, 기계 번역)은 사업장 1곳 연 2,153원(직원 476원 × 4.52명)']);
table(150, ly + 56, [{ w: 470, head: '항목 (사업장 1곳, 1년)' }, { w: 200, head: '카카오뱅크', align: 'RIGHT' }, { w: 200, head: '케이뱅크', align: 'RIGHT' }, { w: 750, head: '계산' }], rows, { size: 17, lh: 24, pad: 10, headSize: 14, hi: [0, 1] });
source('자료: 페이체크 수익 모델 계산(입력값 출처는 A2, A19). 직원 수 4.52명 = E-9 근로자 286,884명 ÷ 고용허가제 사업장 63,422곳(고용행정통계 2026년 3분기). 송금 두 칸은 직원 전부가 은행 앱으로 송금을 옮기고 모든 국가에 직접 보낸다는 최대 가정이라 본전 계산에 넣지 않습니다.');
finish(G);
await png(sl, 'apx_A2-2', 0.6);
out['A2-2'] = sl.id;
}
// ===== A08-2 =====
{
// A8 이어서: 체류자격별 수요. 출처: tools/market/data/processed/demand_by_visa.csv (2025 이민자체류실태및고용조사에서 옮김)
const sl = await apxAfter('A8-2', 'A8', '시장'), G = 'IR 부록 A8 체류자격별 수요';
begin(sl, G);
header('체류자격별 수요', '한국어 명세서를 잘 읽지 못하는 외국인 임금근로자는 약 60만 명이고, 가장 큰 층이 E-9입니다.');
// [체류자격, 임금근로자(천 명), 잘함%, 보통%, 못함%, 잘함 아닌 사람(천 명)]
const D = [
  ['비전문취업(E-9)', 321.0, 20.8, 34.4, 44.8, 254.2],
  ['기타', 135.9, 23.4, 16.7, 59.9, 104.1],
  ['재외동포(F-4)', 238.9, 71.8, 14.2, 14.1, 67.4],
  ['전문인력(E-1~7)', 77.4, 30.7, 31.2, 38.1, 53.6],
  ['결혼이민(F-6)', 72.7, 43.6, 30.5, 25.9, 41.0],
  ['유학생(D-2, D-4-1, D-4-7)', 52.9, 35.8, 41.3, 22.9, 33.9],
  ['영주(F-5)', 116.1, 77.5, 14.7, 7.8, 26.1],
  ['방문취업(H-2)', 51.0, 60.7, 15.6, 23.7, 20.0],
];
const X0 = 470, SC = 1000 / 350, TOP = 262, RH = 70, BH = 34;
// 범례
let lx = 1220;
put(T('한국어 읽기', { w: 'Bold', size: 15, color: 'ink', ls: -0.3, name: '범례 제목' }), lx - 100, 214);
for (const [k, l] of [['blue', '못함'], ['blue200', '보통'], ['line', '잘함']]) { const t = swatch(lx, 214, k, l); lx += 24 + t.width + 26; }
D.forEach(([v, wage, good, mid, bad, need], i) => {
  const y = TOP + i * RH;
  if (i === 0) put(rect('E-9 강조 바탕', 1640, RH - 8, paint('blue50'), 10), 140, y - 4);
  put(T(v, { w: i === 0 ? 'Bold' : 'SemiBold', size: 18, color: i === 0 ? 'blue' : 'ink', ls: -0.5, width: 300, name: '자격 ' + v }), 160, y + (RH - 8) / 2 - 16);
  let x = X0;
  for (const [pct, k] of [[bad, 'blue'], [mid, 'blue200'], [good, 'line']]) {
    const w = Math.max(1, wage * pct / 100 * SC);
    put(rect('막대 ' + v + ' ' + k, w, BH, paint(k)), x, y + (RH - 8) / 2 - BH / 2 - 4);
    x += w;
  }
  const lab = put(T((need / 10).toFixed(1) + '만 명 (' + Math.round(100 - good) + '%)', { w: 'Bold', size: 18, color: i === 0 ? 'blue' : 'ink', ls: -0.3, name: '값 ' + v }), x + 14, y + (RH - 8) / 2 - 16);
});
const ay = TOP + D.length * RH + 6;
hline(X0, ay, 1000, '축');
for (const t of [0, 100, 200, 300]) put(T(t ? (t / 10) + '만' : '0', { size: 13, color: 'gray400', ls: 0, name: '눈금 ' + t }), X0 + t * SC - 6, ay + 8);
put(T('막대 길이 = 임금근로자 수(2025.5), 오른쪽 숫자 = 한국어 읽기 "잘함"이 아닌 사람(보통 + 못함)과 그 비율', { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '읽는 법 막대' }), X0, ay + 32);
const r = put(T('모두 더하면 약 60만 명, "못함"만 세면 약 34만 명입니다. 페이체크는 그중 가장 크고, 일하는 사업장이 정해져 있는 E-9(고용허가제 사업장 63,422곳)부터 시작합니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, 900);
emph(r, '약 60만 명', 'blue', 'Bold'); emph(r, 'E-9(고용허가제 사업장 63,422곳)부터', 'ink', 'Bold');
source('자료: 2025 이민자체류실태및고용조사(국가데이터처, 법무부), 체류자격별 취업자와 한국어 읽기 수준. 체류자격별 임금근로자 수는 공표되지 않아 전체 임금근로자 비율(94.4%)을 곱해 추정했고, E-9는 전원 임금근로자로 봤습니다. 고용허가제 사업장: 고용행정통계(고용24) 2026년 3분기.');
finish(G);
await png(sl, 'apx_A8-2', 0.6);
out['A8-2'] = sl.id;
}
// ===== A08-3 =====
{
// A8 이어서(2): 업종별 고용허가 사업장. 출처: tools/market/data/processed/eps_sites_by_industry_2026Q3.csv (고용행정통계 외국인고용 사업장현황)
const sl = await apxAfter('A8-3', 'A8-2', '시장'), G = 'IR 부록 A8 업종별 사업장';
begin(sl, G);
header('업종별 고용허가 사업장', '고용허가제(E-9, H-2) 사업장 63,422곳 가운데 3곳 중 2곳이 제조업입니다.');
const TOTAL = 63422;
const D = [['제조업', 42040], ['농축산업', 10963], ['어업', 6955], ['서비스업', 2885], ['건설업', 535], ['임업', 31], ['광업', 13]];
const X0 = 380, SC = 1150 / 45000, TOP = 250, RH = 78, BH = 40;
D.forEach(([k, n], i) => {
  const y = TOP + i * RH, hi = i === 0;
  put(T(k, { w: hi ? 'Bold' : 'SemiBold', size: 20, color: hi ? 'blue' : 'ink', ls: -0.5, name: '업종 ' + k }), 160, y + BH / 2 - 13);
  const w = Math.max(2, n * SC);
  put(rect('막대 ' + k, w, BH, paint(hi ? 'blue' : 'blue200'), 0), X0, y);
  const p = n / TOTAL * 100;
  put(T(comma(n) + '곳 (' + (p < 0.5 ? '0.1% 미만' : Math.round(p) + '%') + ')', { w: 'Bold', size: 19, color: hi ? 'blue' : 'ink', ls: -0.3, name: '값 ' + k }), X0 + w + 14, y + BH / 2 - 13);
});
const ay = TOP + D.length * RH - 20;
hline(X0, ay, 1150, '축');
for (const t of [0, 10000, 20000, 30000, 40000]) put(T(comma(t), { size: 13, color: 'gray400', ls: 0, name: '눈금 ' + t }), X0 + t * SC - 10, ay + 8);
const r = put(T('제조업 42,040곳 가운데 40,786곳이 E-9 근로자를 받는 일반고용허가 사업장입니다. 나머지는 농축산업, 어업, 서비스업 순입니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, 900);
emph(r, '제조업 42,040곳', 'blue', 'Bold');
source('자료: 고용행정통계(고용24) 외국인고용 사업장현황, 2026년 3분기. 업종별 사업장 전체(일반고용허가, 특례고용허가, 일반과 특례 함께 포함). 비율은 63,422곳 대비.');
finish(G);
await png(sl, 'apx_A8-3', 0.6);
out['A8-3'] = sl.id;
}
return out;
