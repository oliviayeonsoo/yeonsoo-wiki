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
// ===== A06 =====
{
// A6 확장 시나리오 (카카오뱅크). 출처: docs/contest-2bank-revenue-model.md 6절
const sl = await apxSlide('A6'), G = 'IR 부록 A6 확장 시나리오';
begin(sl, G);
header('확장 시나리오', '공개 점유율과 인터뷰 응답만 곱했을 때 카카오뱅크가 얻는 규모입니다. 발표에서는 본전 숫자를 앞에 둡니다.');

// 위: 곱셈 한 줄
const Y = 250;
const parts = [
  ['고용허가제 사업장', '63,422곳', '고용행정통계 2026년 3분기'],
  ['카카오뱅크 개인사업자 점유율', '19.0%', '170만 ÷ 개인사업자 897만'],
  ['인터뷰 사용 의향', '69.2%', '13곳 중 9곳'],
  ['이용 사업장', '8,322곳', '외국인 직원 3만 7,644명'],
];
const PW = [330, 330, 290, 330], GAPW = 70;
let x = 150;
parts.forEach(([k, v, s], i) => {
  const last = i === parts.length - 1;
  put(T(k, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.5, name: '곱 ' + k }), x, Y);
  put(T(v, { paper: true, size: last ? 52 : 44, color: last ? 'blue' : 'ink', ls: -1, name: '곱 값 ' + k }), x, Y + 32);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '곱 근거 ' + k }), x, Y + (last ? 104 : 96));
  if (i < parts.length - 1) {
    const sym = i === parts.length - 2 ? '=' : '×';
    put(T(sym, { w: 'Medium', size: 40, color: 'gray400', ls: 0, name: '기호' }), x + PW[i] - 10, Y + 34);
  }
  x += PW[i] + GAPW - 20;
});

// 가운데: 단계별 표
const TY = 430;
sectionTitle('8,322곳이 쓰면 (유지관리비 15%를 뺀 영업이익과 구축비 1.5억 회수 기간)', 150, TY);
table(150, TY + 46, [{ w: 520, head: '단계' }, { w: 330, head: '연 수익', align: 'RIGHT' }, { w: 360, head: '연 영업이익', align: 'RIGHT' }, { w: 410, head: '구축비 회수', align: 'RIGHT' }], [
  ['A 급여 계좌 예치', '0.60억 원', '0.36억 원', '4.2년'],
  [{ t: 'B + 새 사장님 대출', w: 'Bold', color: 'blue' }, { t: '2.08억 원', w: 'Bold', color: 'blue' }, { t: '1.85억 원', w: 'Bold', color: 'blue' }, { t: '약 10개월', w: 'Bold', color: 'blue' }],
  ['C + 송금 (제휴, 은행 몫 0.1%)', '3.33억 원', '3.10억 원', '약 6개월'],
  ['C + 송금 (제휴, 은행 몫 0.3%)', '5.07억 원', '4.83억 원', '약 4개월'],
  ['C + 상위 5개국 직접 경로', '7.71억 원', '7.48억 원', '약 2.5개월'],
  ['C + 모든 나라 직접', '10.57억 원', '10.34억 원', '약 2개월'],
  ['C 최대 (직원 전부, 모든 나라 직접)', '19.07억 원', '18.83억 원', '약 1개월'],
], { size: 17, lh: 23, pad: 9, hi: [1] });

// 아래: 주의
const ny = 900;
put(pill('주의', { fill: paint('yellow'), color: 'ink', size: 15, name: '주의 칩' }), 150, ny);
const t = put(T('이 시나리오는 두 가정에 기댑니다. 고용허가제 사업장의 카카오뱅크 이용률이 전체 개인사업자와 같다는 것, 인터뷰 응답(13곳)이 실제 사용으로 이어진다는 것입니다. 말로 한 사용 의향은 실제보다 높게 나오는 경향이 있어서, 본편에서는 손익분기(927곳)를 앞에 둡니다.', { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: 1540, name: '주의 글' }), 230, ny + 1);

source('자료: 고용행정통계 2026년 3분기(고용허가제 사업장 63,422곳), 이코노미스트 2026.11.2(카카오뱅크 개인사업자 170만), 파이낸셜뉴스(2025년 가동사업자 1,032만)와 세정신문(개인 비중 86.9%)으로 개인사업자 약 897만, 팀 사장님 인터뷰(2026.10.9, 13곳 중 9곳). 페이체크 수익 추산(2026.11.29) 6절.');
finish(G);
await png(sl, 'apx_A6', 0.6);
out.A6 = sl.id;
}
// ===== A07 =====
{
// A7 송금 세 경로. 출처: docs/contest-2bank-revenue-model.md 3-1절
const sl = await apxSlide('A7'), G = 'IR 부록 A7 송금 세 경로';
begin(sl, G);
header('송금 세 경로', 'E-9 근로자가 가장 많이 보내는 다섯 나라로 두 은행은 아직 직접 보내지 못합니다. 그래서 세 경우로 나눠 계산했습니다.');

// 왼쪽: 어느 나라로
const LX = 150, LW = 560;
sectionTitle('E-9 근로자는 어느 나라 사람인가 (2026년 3분기)', LX, 236);
const nat = [['네팔', 48250, 16.8], ['캄보디아', 40020, 13.9], ['베트남', 34609, 12.1], ['인도네시아', 33607, 11.7], ['미얀마', 29139, 10.2]];
nat.forEach(([n, v, p], i) => {
  const y = 286 + i * 44;
  put(T(n, { w: 'SemiBold', size: 17, color: 'ink', ls: -0.5, name: '국가 ' + n }), LX, y);
  const w = Math.round(300 * p / 16.8);
  put(rect('막대 ' + n, w, 22, paint('blue'), 5), LX + 110, y + 1);
  put(T(p + '%  ' + comma(v) + '명', { w: 'Medium', size: 15, color: 'gray600', ls: -0.3, name: '값 ' + n }), LX + 110 + w + 10, y + 1);
});
const ty = 286 + 5 * 44 + 6;
hline(LX, ty, LW, '합계 선', 'ink', 1.5);
const tt = put(T('상위 5개국 합계 64.7%', { w: 'Bold', size: 19, color: 'blue', ls: -0.5, name: '상위 5개국' }), LX, ty + 14);
put(T('필리핀, 태국, 스리랑카, 방글라데시, 우즈베키스탄 30.0%, 나머지 7개국 5.3%', { w: 'Medium', size: 15, lh: 21, color: 'gray400', ls: -0.3, width: LW, name: '나머지 나라' }), LX, ty + 48);

// 왼쪽 아래: 은행이 보낼 수 있나
sectionTitle('두 은행 모두 지금은 제휴사를 거칩니다', LX, 650);
[[KAKAO_SVG, '카카오뱅크', '해외계좌송금(4,900원)은 주로 선진국. 2026년 10월 외국인 통장을 내면서 한패스와 제휴해 약 200개국'],
 [KBANK_SVG, '케이뱅크', '해외계좌송금(3,500원, 환율 50% 우대)은 19개국, E-9 상위 10개국은 없음. 나머지는 머니그램(4달러)']].forEach(([svg, nm, txt], i) => {
  const y = 698 + i * 96;
  put(svgIcon(svg, 26, nm + ' 로고'), LX, y);
  const t = put(T(nm + '  ' + txt, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: LW - 40, name: '송금 ' + nm }), LX + 40, y + 1);
  emph(t, nm, 'ink', 'Bold');
});

// 오른쪽 위: 누가 버나
const RX = 820, RW = 950;
sectionTitle('지금 이 돈은 누가 가져가나', RX, 236);
const MK = [['송금 회사 시장', '약 18조 원', '한패스 송금액 2조 9,490억 ÷ 점유율 16.3%'], ['은행 경유 외국인 근로자 송금', '4.82조 원', '한국은행, 2025']];
MK.forEach(([k, v, s], i) => {
  const x = RX + i * 470;
  put(T(k, { w: 'SemiBold', size: 16, color: 'gray600', ls: -0.5, name: '시장 ' + k }), x, 284);
  put(T(v, { paper: true, size: 36, color: i ? 'ink' : 'blue', ls: -1, name: '시장 값 ' + k }), x, 312);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '시장 근거 ' + k }), x, 364);
});
const m = put(T('한패스는 송금액의 1.79%를 법니다(송금 매출 529억 ÷ 2조 9,490억). 은행이 직접 보내면 카카오뱅크 0.94%, 케이뱅크 0.81%라 직원에게는 은행이 더 쌉니다. 다만 한패스는 2026년 상반기에 영업적자로 돌아섰습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '마진' }), RX, 402);
emph(m, '1.79%', 'ink', 'Bold');

// 오른쪽 아래: 세 경로 표
sectionTitle('세 경로의 수익과 본전 (직원 절반이 옮길 때)', RX, 520);
const end = table(RX, 564, [{ w: 300, head: '경로' }, { w: 210, head: '직원 1명 연 송금 수익 (카카오뱅크)', align: 'RIGHT' }, { w: 110, head: '송금액 대비', align: 'RIGHT' }, { w: 160, head: '본전 카카오뱅크', align: 'RIGHT' }, { w: 170, head: '본전 케이뱅크', align: 'RIGHT' }], [
  ['제휴, 은행 몫 0.1% (기본)', '4,604원', '0.10%', '578곳', '634곳'],
  ['제휴, 은행 몫 0.3%', '13,811원', '0.30%', '380곳', '404곳'],
  [{ t: '상위 5개국 직접 (제안)', w: 'Bold', color: 'blue' }, { t: '27,866원', w: 'Bold', color: 'blue' }, { t: '0.61%', w: 'Bold', color: 'blue' }, { t: '250곳', w: 'Bold', color: 'blue' }, { t: '287곳', w: 'Bold', color: 'blue' }],
  ['모든 나라 직접 (최대)', '43,069원', '0.94%', '182곳', '209곳'],
], { size: 16, lh: 22, pad: 10, hi: [2], headSize: 13 });
const q = put(T('은행 몫이 얼마면 되나: 대출까지만으로 927곳이 본전이라, 1,000곳 넘게 쓰면 송금 몫이 0이어도 됩니다. 500곳이면 송금액의 0.16%(케이뱅크 0.19%), 200곳이면 0.83%(0.86%)가 필요합니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '필요한 몫' }), RX, end + 24);
emph(q, '은행 몫이 얼마면 되나:', 'ink', 'Bold');

source('자료: 고용행정통계 2026년 3분기(E-9 국적별 인원), 케이뱅크 해외송금 안내(2026.4.21), SBS Biz 2026.4.27(두 은행 해외송금 수수료), 시대일보 2026.10.12(카카오뱅크와 한패스 제휴), 팝콘뉴스(한패스 송금액, 점유율 16.3%), 한패스 2025 실적(송금 매출 529억), 딜사이트(한패스 2026년 상반기 영업적자), 한국은행 국회 제출자료(2025 은행 경유 해외송금). 제휴 송금의 은행 몫은 공개되지 않아 0.1%, 0.3%로 나눠 계산했습니다.');
finish(G);
await png(sl, 'apx_A7', 0.6);
out.A7 = sl.id;
}
// ===== A08 =====
{
// A8 시장 계산과 교차검증. 출처: docs/contest-2bank-market-sizing.md 1, 2, 3, 7절
const sl = await apxSlide('A8'), G = 'IR 부록 A8 시장 계산';
begin(sl, G);
header('시장 계산과 교차검증', '행정 자료를 하한, 조사 값을 상한으로 두고 같은 숫자를 다른 기관 자료로 맞춰 봤습니다.');

// 왼쪽: 층별 규모 (안쪽으로 좁혀 가기)
const LX = 150, LW = 600;
sectionTitle('누가 한국어 명세서를 읽기 어려운가', LX, 236);
const layers = [
  ['외국인 임금근로자', '104.7만 명', '2025년 5월, 1년 새 +9.6%', 600],
  ['한국어 읽기 "잘함"이 아닌 사람', '약 60만 명', '체류자격별 취업자 × 읽기 실력', 470],
  ['읽기 "못함"만 세면', '약 34만 명', '보수적으로 쓰는 값', 350],
  ['핵심: 고용허가제 사업장', '63,422곳', 'E-9 28.7만 명 근무 (2026년 3분기)', 240],
];
layers.forEach(([k, v, s, w], i) => {
  const y = 284 + i * 116, core = i === layers.length - 1;
  put(rect('층 막대 ' + i, w, 8, paint(core ? 'blue' : i === 1 ? 'blue500' : 'blue200'), 4), LX, y);
  put(T(k, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.5, name: '층 ' + k }), LX, y + 20);
  put(T(v, { paper: true, size: 32, color: core || i === 1 ? 'blue' : 'ink', ls: -1, name: '층 값 ' + k }), LX, y + 46);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '층 근거 ' + k }), LX + 260, y + 58);
});
const money = put(T('이 사람들의 급여는 연 20조~34조 원(국세청 신고 기준 하한 ~ 조사 기준), 1인 평균 월급은 271만 원(조사)과 273만 원(국세청)으로 맞습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: LW, name: '급여 규모' }), LX, 760);
emph(money, '연 20조~34조 원', 'ink', 'Bold');

// 오른쪽: 교차검증 표
const RX = 830;
sectionTitle('같은 숫자를 다른 기관 자료로', RX, 236);
const end = table(RX, 280, [{ w: 180, head: '지표' }, { w: 220, head: '우리 계산 (조사)' }, { w: 290, head: '독립 출처 (행정 자료)' }, { w: 250, head: '판단' }], [
  ['외국인 임금근로자', '104.7만 명 (2025.5)', '국세청 연말정산 61.1만 (2023 귀속), 고용보험 45.9만 (2025.12)', '행정 자료는 일용, 미신고가 빠져 작음. 61만~105만 범위'],
  ['외국인 급여 총액', '34.1조 원/년', '20.0조 원/년 (61.1만 × 평균 총급여 3,278만)', { t: '보수적으로 20조', w: 'Bold', color: 'ink' }],
  ['1인 평균 월급', '271만 원', '273만 원 (국세청 ÷ 12)', { t: '일치', w: 'Bold', color: 'blue' }],
  ['외국인 해외송금', '8.7조 원/년 (모든 경로)', '4.82조 원 (한국은행 2025, 은행 경유)', { t: '은행 경유 4.82조를 씀', w: 'Bold', color: 'ink' }],
  ['E-9 근로자', '32.1만 명', '법무부 체류 34.0만, 고용노동부 근무 28.3만', { t: '두 값 사이, 일치', w: 'Bold', color: 'blue' }],
  ['한국어 명세서 이해', 'E-9 읽기 "잘함" 20.8%', '팀 스티커 설문 24% (38명 중 9명)', '방향 일치 (표본 작음)'],
], { size: 15, lh: 21, pad: 9, headSize: 13 });

// 오른쪽 아래: 솔직한 점
sectionTitle('솔직하게 짚을 점', RX, end + 30);
const h = put(T('E-9는 2022년 초 21.8만에서 2026년 10월 35.1만 명으로 늘었지만 최근 1년은 +2.1%로 둔화됐고, 2026년 도입 쿼터도 8만 명으로 줄었습니다. 고용허가제 사업장의 66%는 제조업, 서비스업은 5%(2,885곳)입니다. 그래서 식당과 카페는 확장층으로 만납니다: 유학생 아르바이트 취업자 1년 새 +71.8%, 유학 D-2 체류 +22.5%, 특정활동 E-7 +22.1%, 계절근로 E-8 +26.6% (2026.10).', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: 940, name: '솔직한 점' }), RX, end + 70);
emph(h, '+2.1%로 둔화', 'red', 'Bold'); emph(h, '확장층', 'blue', 'Bold');

source('자료: 국가데이터처·법무부 2025 이민자체류실태및고용조사(2025.5 기준, 2025.12 공표), 고용행정통계 2026년 3분기(고용허가제 사업장, E-9 근무), 국세청 국세통계(2023 귀속 외국인 연말정산), 고용노동부 제출자료(2025년 말 외국인 고용보험 가입자), 한국은행 제출자료(2025 외국인 근로자 해외송금), 법무부 월별 체류외국인 현황(2026.10). 1인 월급과 급여 총액은 임금 구간 대표값으로 계산. 페이체크 시장 규모 분석(2026.11.29).');
finish(G);
await png(sl, 'apx_A8', 0.6);
out.A8 = sl.id;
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
const r = put(T('제조업 42,040곳 가운데 40,786곳이 E-9 근로자를 받는 일반고용허가 사업장입니다. 나머지는 농축산업, 어업, 서비스업 순입니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, ay + 80);
emph(r, '제조업 42,040곳', 'blue', 'Bold');
source('자료: 고용행정통계(고용24) 외국인고용 사업장현황, 2026년 3분기. 업종별 사업장 전체(일반고용허가, 특례고용허가, 일반과 특례 함께 포함). 비율은 63,422곳 대비.');
finish(G);
await png(sl, 'apx_A8-3', 0.6);
out['A8-3'] = sl.id;
}
return out;
