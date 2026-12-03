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
// ===== UP =====
{
// 이 뒤 장 코드들의 글자를 키운다(lib.js T 참고).
SCALE_UP = true;
}
// ===== A01 =====
{
// A1 금리 우대 0.2%p. 숫자와 문장 출처: docs/contest-2bank-loan-preference.md (2, 3, 4, 5절)
const sl = await apxSlide('A1'), G = 'IR 부록 A1 금리 우대';
begin(sl, G);
header('금리 우대 0.2%p', '정부는 임금을 안 준 기록으로 대출을 막습니다. 페이체크는 제때 준 기록으로 금리를 낮춥니다.');

// 왼쪽 위: 지금과 제안 (같은 급여 기록, 반대 방향)
const LX = 150, LW = 760;
sectionTitle('같은 급여 기록, 방향만 반대로', LX, 236);
function flowRow(y, label, labelKey, steps, lastKey, note) {
  put(pill(label, { fill: paint(labelKey === 'blue' ? 'blue' : 'border'), color: labelKey === 'blue' ? 'white' : 'gray600', size: 15, name: '줄 이름 ' + label }), LX, y);
  const SW = 220, GAP = 50, X0 = LX;
  steps.forEach((s, i) => {
    const x = X0 + i * (SW + GAP);
    const t = put(T(s, { w: i === steps.length - 1 ? 'Bold' : 'SemiBold', size: 18, lh: 26, color: i === steps.length - 1 ? lastKey : 'ink', width: SW, name: '단계 ' + s.slice(0, 10) }), x, y + 44);
    if (i < steps.length - 1) arrowR(x + SW + 10, y + 57, x + SW + GAP - 10, 'gray400', '화살표');
  });
  put(T(note, { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, width: LW, name: '줄 근거' }), LX, y + 128);
}
flowRow(286, '지금, 정부', 'gray', ['임금 체불\n(1년간 3개월분 이상 등)', '신용정보기관에\n체불 정보 통보', '대출과 이자율에서\n불이익'], 'red',
  '개정 근로기준법 2025.10.23 시행. 2026년 11월 고용노동부가 상습체불사업주 777명에게 신용제재를 결정');
hline(LX, 456, LW, '줄 사이 선');
flowRow(480, '제안, 페이체크', 'blue', ['페이체크로\n급여를 제때 이체', '은행이 처음부터\n급여로 기록', '사장님 신용대출\n연 0.2%p 우대'], 'blue',
  '페이체크 안에서 급여가 나가 급여 코드와 적요가 붙습니다. 은행이 이미 쓰는 급여이체 판정 방식과 같습니다');

// 왼쪽 아래: 0.2%p는 새로 만든 숫자가 아님
sectionTitle('0.2%p는 두 은행이 이미 주는 폭입니다', LX, 680);
const pre = [
  [KAKAO_SVG, '카카오뱅크', '소상공인 컨설팅 프로그램 수료 후 3년 안에 개인사업자 신용대출을 새로 받으면 최대 연 0.2%p 우대 (2025.11.18)'],
  [KBANK_SVG, '케이뱅크', '사장님 경영컨설팅 프로그램을 하나만 수료해도 사장님 신용대출 0.2%p 우대 (2025.12.2)'],
];
pre.forEach(([svg, nm, txt], i) => {
  const y = 728 + i * 92;
  put(svgIcon(svg, 28, nm + ' 로고'), LX, y);
  const t = put(T(nm + '  ' + txt, { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: LW - 44, name: '선례 ' + nm }), LX + 44, y + 1);
  emph(t, nm, 'ink', 'Bold'); emph(t, '0.2%p', 'blue', 'Bold');
});

// 오른쪽: 우대 설계표
const RX = 1000, RW = 770;
sectionTitle('우대 설계 (제안)', RX, 236);
const TBD = (s) => ({ t: s, w: 'Bold', color: 'amber' });
const yEnd = table(RX, 280, [{ w: 170, head: '항목' }, { w: 300, head: '제안' }, { w: 300, head: '근거' }], [
  ['대상 상품', '사장님(개인사업자) 신용대출', '두 은행의 0.2%p 우대 선례가 이 상품'],
  ['우대 폭', { t: '연 0.2%p', w: 'Bold', color: 'blue' }, '두 은행이 컨설팅 수료에 주는 폭과 같음'],
  ['급여 인정 방식', '페이체크로 이체한 급여 (급여 코드, 적요가 자동으로 붙음)', '하나은행 급여이체 판정 방식 2, 3번'],
  ['판정 주기', '매월', '은행의 급여이체 실적은 매월 판정'],
  ['제외 대상', '상습체불사업주로 신용제재를 받은 사장님', '개정 근로기준법'],
  ['몇 달 연속 제때', TBD('정해야 할 값'), '1개월(은행의 매월 판정) 또는 12개월(법이 체불을 보는 "최근 1년")'],
  ['얼마나 유지', TBD('정해야 할 값'), '참고: 카카오뱅크 컨설팅 우대 "이수일로부터 3년"'],
], { size: 16, lh: 23, pad: 11 });

// 오른쪽 아래: 은행 비용
const CY = Math.max(yEnd + 34, 760);
sectionTitle('모든 사업장에 우대를 줘도 본전 (대출까지)', RX, CY);
[[KAKAO_SVG, '카카오뱅크', '927곳', '1,145곳', '1.8%'], [KBANK_SVG, '케이뱅크', '1,130곳', '1,471곳', '2.3%']].forEach(([svg, nm, a, b, p], i) => {
  const x = RX + i * 390, y = CY + 46;
  put(svgIcon(svg, 22, nm + ' 로고'), x, y + 8);
  put(T(nm, { w: 'SemiBold', size: 16, color: 'gray600', name: nm }), x + 32, y + 9);
  const t1 = put(T(a, { paper: true, size: 22, color: 'gray400', name: '우대 전 ' + nm }), x, y + 44);
  arrowR(x + t1.width + 12, y + 60, x + t1.width + 52, 'gray400');
  const t2 = put(T(b, { paper: true, size: 30, color: 'blue', name: '우대 후 ' + nm }), x + t1.width + 62, y + 36);
  put(T(p, { w: 'Medium', size: 15, color: 'gray400', ls: 0, name: '비율 ' + nm }), x + t1.width + 62 + t2.width + 10, y + 50);
});

source('자료: 카카오 보도자료 2025.11.18, 헤럴드경제 2025.12.2(케이뱅크 컨설팅 우대), 하나은행 가계대출 금리감면 추가약정서, 헤럴드경제 2026.9.21(금감원 급여이체 감면 사례), 헤럴드경제 2025.10.22(개정 근로기준법), SBS Biz 2026.11.3(777명 신용제재). 본전은 고용허가제 사업장 63,422곳 대비, 사업자 1곳 평균 대출 237만 원 × (NIM − 개인사업자 대손비용률 − 우대 0.2%p)로 계산(페이체크 수익 추산).');
finish(G);
await png(sl, 'apx_A1', 0.6);
out.A1 = sl.id;
}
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
  ['송금 수수료', W(20051), W(14322), 'gray400', '직원 1명 20,051원(카카오뱅크), 14,322원(케이뱅크) × 4.52명'],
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
    if (i < 5) { r.strokes = paint('white'); r.strokeWeight = 2; r.strokeAlign = 'INSIDE'; }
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
table(150, ly + 56, [{ w: 470, head: '항목 (사업장 1곳, 1년)' }, { w: 200, head: '카카오뱅크', align: 'RIGHT' }, { w: 200, head: '케이뱅크', align: 'RIGHT' }, { w: 750, head: '계산' }], rows, { size: 17, lh: 24, pad: 10, headSize: 14, hi: [0, 1], hiFill: 'blue50' });
source('자료: 페이체크 수익 모델 계산(입력값 출처는 A2, A19). 직원 수 4.52명 = E-9 근로자 286,884명 ÷ 고용허가제 사업장 63,422곳(고용행정통계 2026년 3분기). 송금 두 칸은 직원 전부가 은행 앱으로 송금을 옮기고 모든 국가에 직접 보낸다는 최대 가정이라 본전 계산에 넣지 않습니다.');
finish(G);
await png(sl, 'apx_A2-2', 0.6);
out['A2-2'] = sl.id;
}
// ===== A03 =====
{
// A3 손익분기 단계표. 숫자 출처: docs/contest-2bank-revenue-model.md 5절(단계별 손익분기, 비용 10배), loan-preference.md 5절(우대 후)
const sl = await apxSlide('A3'), G = 'IR 부록 A3 손익분기';
begin(sl, G);
header('손익분기 단계표', '확실한 수익부터 하나씩 더했습니다. 대출까지만 쳐도 사업장 2% 안쪽이면 본전입니다.');

const X = 150, TOP = 236;
// 범례
[['yellow', '카카오뱅크'], ['blue', '케이뱅크']].reduce((lx, [k, nm]) => {
  put(rect('범례 ' + nm, 16, 16, paint(k), 4), lx, TOP + 6);
  const t = put(T(nm, { w: 'SemiBold', size: 15, color: 'gray600', name: '범례 ' + nm }), lx + 24, TOP + 3);
  return lx + 24 + t.width + 26;
}, X);
put(T('막대 길이는 본전 사업장 수. 짧을수록 적은 곳만 써도 본전입니다', { w: 'Medium', size: 15, color: 'gray400', ls: -0.3, name: '막대 설명' }), X + 330, TOP + 3);

const rows = [
  ['A', '급여 계좌 예치만', '급여가 이 은행 사업자 통장에서 나감', [3234, 2546], ['5.1%', '4.0%'], '32,344곳', false],
  ['B', '+ 새 사장님 대출', '페이체크로 온 사장님이 대출도 받을 때', [927, 1130], ['1.5%', '1.8%'], '9,273곳', true],
  ['B+', '+ 금리 우대 0.2%p', '모든 사업장에 우대를 줄 때 (A1)', [1145, 1471], ['1.8%', '2.3%'], '', false],
  ['C', '+ 송금 (제휴, 은행 몫 0.1%)', '직원 절반이 옮기고 제휴사가 보낼 때', [578, 634], ['0.9%', '1.0%'], '5,783곳', false],
  ['C', '+ 송금 (제휴, 은행 몫 0.3%)', '', [380, 404], ['0.6%', '0.6%'], '3,805곳', false],
  ['C', '+ 상위 5개국 직접 경로', '은행이 네팔 등 5개국 경로를 열 때 (제안)', [250, 287], ['0.4%', '0.5%'], '2,500곳', false],
  ['C', '+ 모든 나라 직접', '', [182, 209], ['0.3%', '0.3%'], '1,823곳', false],
  ['C', '최대 (직원 전부, 모든 나라 직접)', '', [101, 115], ['0.2%', '0.2%'], '1,011곳', false],
];
const HY = TOP + 50;
put(T('단계', { w: 'Bold', size: 15, color: 'gray400', name: '머리 단계' }), X, HY);
put(T('본전 사업장 (고용허가제 사업장 63,422곳 중)', { w: 'Bold', size: 15, color: 'gray400', name: '머리 본전' }), 760, HY);
put(T('비용이 10배면 (카카오뱅크)', { w: 'Bold', size: 15, color: 'gray400', name: '머리 10배' }), 1560, HY);
hline(X, HY + 30, 1620, '머리 선', 'ink', 1.5);
const BX = 760, BMAX = 560, MAX = 3234, RH = 74;
rows.forEach(([k, nm, desc, v, p, x10, main], i) => {
  const y = HY + 44 + i * RH;
  if (main) put(rect('강조 바탕', 1644, RH - 6, paint('blue50'), 10), X - 12, y - 8);
  put(T(k, { w: 'Bold', size: 17, color: main ? 'blue' : 'gray400', ls: 0, name: '단계 ' + k }), X, y + 4);
  put(T(nm, { w: main ? 'Bold' : 'SemiBold', size: 19, color: main ? 'blue' : 'ink', ls: -0.5, name: '단계 이름 ' + nm }), X + 56, y + 2);
  if (desc) put(T(desc, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '단계 설명' }), X + 56, y + 32);
  v.forEach((n, j) => {
    const by = y + j * 28, w = Math.max(4, Math.round(BMAX * n / MAX));
    put(rect('막대 ' + (j ? '케이뱅크' : '카카오뱅크'), w, 20, paint(j ? 'blue' : 'yellow'), 5), BX, by + 2);
    const t = put(T(comma(n) + '곳', { w: main ? 'Bold' : 'SemiBold', size: 17, color: main ? 'blue' : 'ink', ls: -0.3, name: '본전 값' }), BX + w + 10, by);
    put(T(p[j], { w: 'Medium', size: 14, color: 'gray400', ls: 0, name: '본전 비율' }), BX + w + 10 + t.width + 8, by + 2);
  });
  if (x10) put(T(x10, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.3, name: '10배 값' }), 1560, y + 2);
  else put(T('계산 안 함', { w: 'Medium', size: 15, color: 'gray400', name: '10배 값 없음' }), 1560, y + 3);
  if (i < rows.length - 1) hline(X, y + RH - 14, 1620, '행 선');
});

source('본전 = 연 유지관리비 2,316만 원(구축비 1억 5,440만 원의 15%) ÷ 사업장 1곳 연수익. 괄호 비율은 고용허가제 사업장 63,422곳(고용행정통계 2026년 3분기) 대비. 유지관리 요율을 10%로 잡으면 본전은 3분의 2로 줄어듭니다(카카오뱅크 A 2,156곳, B 618곳). 두 은행이 받는 개인사업자가 사업장의 절반이면 곳 수는 그대로, 비율은 두 배(카카오뱅크 B 2.9%). 자료: 페이체크 수익 추산(2026.11.29), 대출 우대 기준(2026.11.30).');
finish(G);
await png(sl, 'apx_A3', 0.6);
out.A3 = sl.id;
}
// ===== A04 =====
{
// A4 일부러 불리하게 잡은 가정과 민감도. 출처: docs/contest-2bank-revenue-model.md 1절, 2절, 7절(민감도), 9절(작게 잡은 것)
const sl = await apxSlide('A4'), G = 'IR 부록 A4 가정과 민감도';
begin(sl, G);
header('일부러 불리하게 잡은 가정과 민감도', '공개 숫자가 없는 값은 은행에 불리한 쪽으로 잡았고, 하나씩 바꿔 본전이 얼마나 움직이는지 봤습니다.');

// 왼쪽: 불리하게 잡은 것
const LX = 150, LW = 520;
sectionTitle('은행에 불리하게 잡은 것', LX, 236);
const tough = [
  ['떼일 돈', '공개값 0.54% 대신, 사장님 연체율이 전체보다 높은 배수(1.27% ÷ 0.49%)를 곱해 1.40%로 키움'],
  ['케이뱅크 떼일 돈', '사장님 연체율(0.55%)이 전체(0.62%)보다 낮지만 전체 값 1.12%를 그대로 씀'],
  ['유지관리비', '구축비의 10~15% 중 비싼 쪽 15% (연 2,316만 원)'],
  ['구축비', '이윤 상한 25%까지 더함'],
  ['예치 이익', '요구불예금 회전율을 10년 만의 최고치(23.6회)로 잡아 잔액을 작게'],
  ['송금액', '은행 경유분 4.82조만 씀. 조사 기준 전체 8.7조는 넣지 않음'],
  ['번역 비용', 'Google의 월 50만 자 무료분을 빼지 않음'],
];
let y = 284;
tough.forEach(([k, v], i) => {
  put(T(k, { w: 'Bold', size: 17, color: 'ink', ls: -0.5, name: '불리 ' + k }), LX, y);
  const t = put(T(v, { w: 'Medium', size: 16, lh: 23, color: 'gray600', ls: -0.5, width: LW, name: '불리 설명 ' + k }), LX, y + 28);
  y += 28 + t.height + 16;
  if (i < tough.length - 1) { hline(LX, y - 8, LW, '불리 선'); y += 8; }
});

// 오른쪽: 민감도표
const RX = 760;
sectionTitle('하나씩 바꾸면 본전은 (카카오뱅크, 유지관리 15%)', RX, 236);
const B = (s) => ({ t: s, w: 'Bold', color: 'ink' });
const R = (s) => ({ t: s, w: 'Bold', color: 'red' });
const tEnd = table(RX, 280, [{ w: 250, head: '바꾼 값' }, { w: 90, head: '종류' }, { w: 330, head: '기본값 → 바꾼 값' }, { w: 70, head: '단계' }, { w: 270, head: '본전 사업장' }], [
  ['사업자 통장 금리', '빌려씀', '0.1% → 0.5%', 'A', B('3,234 → 4,570곳')],
  ['예금 가치 기준', '가정', '자체 조달비용률 → 시장금리 (CD 91일물 3.34%)', 'A', B('3,234 → 1,565곳')],
  ['요구불예금 회전율', '출처', '23.6회 → 23.1회 (2026.4 최신)', 'A', B('3,234 → 3,146곳')],
  ['알림톡 건수', '가정', '월 1건 → 2건', 'A', B('3,234 → 3,588곳')],
  ['알림톡 단가', '가정', '13원 → 6.5원', 'A', B('3,234 → 3,082곳')],
  ['기계 번역 글자 수', '가정', '월 1,000자 → 10,000자', 'A', R('3,234곳 → 적자')],
  ['사장님 대손비용률', '가정', '1.40% → 0.54% (공개된 전체 값)', 'B', B('927 → 510곳')],
  ['신규 사업자 대출', '가정', '평균의 100% → 50%', 'B', B('927 → 1,441곳')],
  ['비용', '가정', '1배 → 2배', 'B', B('927 → 1,855곳')],
  ['사장님 금리 우대', '출처', '0%p → 0.2%p (모든 사업장, A1)', 'B', B('927 → 1,145곳')],
  ['송금 환율 우대', '빌려씀', '50% → 80%', 'C5', B('250 → 320곳')],
  ['송금 횟수 대표값', '가정', '12회 / 6회 → 12회 / 1회', 'C5', B('250 → 260곳')],
], { size: 15, lh: 21, pad: 8, headSize: 14 });

// 아래 해석
const ny = tEnd + 30;
const n1 = put(T('A(예치만)는 이익이 얇아 번역이 월 1만 자로 늘면 적자입니다. 그래서 사업성은 B(대출) 이후로 말합니다. 비용이 2배여도 대출까지 1,855곳(2.9%), 송금 쪽 가정은 바꿔도 몇십 곳 움직이는 데 그칩니다.', { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: 1010, name: '해석' }), RX, ny);
emph(n1, '그래서 사업성은 B(대출) 이후로 말합니다.', 'ink', 'Bold');

source('종류: 출처 = 그 대상의 공개 숫자, 빌려씀 = 다른 대상의 공개 숫자를 대신 씀, 가정 = 공개 숫자가 없어 팀이 정한 값. C5 = 상위 5개국 직접 경로. 비율은 고용허가제 사업장 63,422곳 대비. 자료: 페이체크 수익 추산(2026.11.29) 민감도 표, 두 은행 2026년 3분기 실적(NIM, 대손비용률, 연체율), 한국은행(요구불예금 회전율).');
finish(G);
await png(sl, 'apx_A4', 0.6);
out.A4 = sl.id;
}
// ===== A05 =====
{
// A5 구축비와 유지비. 출처: docs/contest-2bank-revenue-model.md 3절(쓰는 만큼 드는 비용), 4절(기능점수), 2절(순이익)
const sl = await apxSlide('A5'), G = 'IR 부록 A5 구축비와 유지비';
begin(sl, G);
header('구축비와 유지비', '기능 40개를 정부 SW 사업 대가 기준(기능점수 간이법)으로 셌습니다. 비싼 쪽으로 잡았습니다.');

// 왼쪽: 기능점수 표
const LX = 150;
sectionTitle('기능 40개, 기능점수 203.9점', LX, 236);
const end = table(LX, 280, [{ w: 150, head: '유형' }, { w: 560, head: '세어 넣은 기능' }, { w: 70, head: '개수', align: 'RIGHT' }, { w: 90, head: '가중치', align: 'RIGHT' }, { w: 110, head: '기능점수', align: 'RIGHT' }], [
  ['내부 데이터', '직원 정보, 공제 템플릿, 서면 동의서, 이체 묶음, 명세서, 교부 기록, 문의, 표준 문장', '8', '7.5', '60.0'],
  ['외부 연계', '계좌이체, 근태(사장이지), 최저임금 기준, 알림톡 결과, 본인인증', '5', '5.4', '27.0'],
  ['입력', '직원 등록, 수정, 삭제, 템플릿 등록과 수정, 동의서, 이체 확정, 점검 후 수정, 동의, 문의, 언어, 대조', '12', '4.0', '48.0'],
  ['출력', '이체 전 점검, 명세서 생성, 모국어 화면, 알림톡, 증빙 PDF, 6개월 묶음, 잔액 부족 안내, 문의 기계 번역', '8', '5.2', '41.6'],
  ['조회', '직원 목록, 명세서(사장님, 직원), 교부 기록, 열람 이력, 급여 기록, 문의', '7', '3.9', '27.3'],
  [{ t: '합계', w: 'Bold', color: 'blue' }, '', { t: '40', w: 'Bold', color: 'blue' }, '', { t: '203.9', w: 'Bold', color: 'blue' }],
], { size: 15, lh: 21, pad: 10, hi: [5] });

// 오른쪽: 계산 사다리
const RX = 1210, RW = 560;
sectionTitle('그래서 얼마인가', RX, 236);
const steps = [
  ['개발원가', '203.9점 × 기능점수 단가 60만 5,784원', '1억 2,352만 원', 'ink'],
  ['구축비', '개발원가 + 이윤 상한 25%', '1억 5,440만 원', 'blue'],
  ['연 유지관리비', '구축비의 10~15%', '1,544만~2,316만 원', 'blue'],
  ['쓰는 만큼 드는 비용', '알림톡 156원 + 기계 번역 320원 (직원 1명, 1년)', '476원', 'ink'],
];
let y = 284;
steps.forEach(([k, how, v, key], i) => {
  put(T(k, { w: 'Bold', size: 17, color: 'gray600', ls: -0.5, name: '비용 ' + k }), RX, y);
  put(T(how, { w: 'Medium', size: 15, lh: 21, color: 'gray400', ls: -0.3, width: RW, name: '비용 계산 ' + k }), RX, y + 26);
  put(T(v, { paper: true, size: key === 'blue' ? 34 : 28, color: key, ls: -1, name: '비용 값 ' + k }), RX, y + 54);
  y += 118;
  if (i < steps.length - 1) hline(RX, y - 14, RW, '비용 선');
});

// 아래: 크기 비교
const by = Math.max(end, y) + 24;
hline(LX, by, 1620, '아래 선', 'line');
const t = put(T('구축비 1억 5,440만 원은 카카오뱅크 2025년 순이익 4,803억 원의 0.03%입니다. 유지관리비는 본전 계산(A3)에 쓴 고정비이고, 알림톡과 번역은 직원 수만큼 늘어 수익(A2)에서 뺐습니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '크기 비교' }), LX, by + 24);
emph(t, '카카오뱅크 2025년 순이익 4,803억 원의 0.03%', 'blue', 'Bold');

source('넣지 않은 비용: 마케팅, 상담 인력, 보안 심의 외부 비용, 기능점수 보정계수(공개 값 없음, 1.0). 대신 비용 2배, 10배일 때 본전을 A3, A4에 냈습니다. 자료: SW사업 대가산정 가이드 2024 개정판(기능점수 단가, 간이법 가중치, 이윤 상한, 유지관리 요율), 알림톡 공개 요금(알리고 6.5원, 솔라피 13원 중 13원), Google Cloud Translation 가격표(100만 자당 20달러), 원·달러 1,333.6원(2026.11.11), 더팩트(카카오뱅크 2025년 순이익).');
finish(G);
await png(sl, 'apx_A5', 0.6);
out.A5 = sl.id;
}
return out;
