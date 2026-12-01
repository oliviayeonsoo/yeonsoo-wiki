// [브리지 작업] IR 덱 새 장 'IR 시장' (2026.12.1)
// 레퍼런스: 왼쪽에 시장 단계 줄 3개(첫 목표 시장만 강조색), 오른쪽 아래로 화면 밖까지 이어지는 겹친 원 3개에 큰 숫자.
// 제목과 부제는 덱의 다른 장과 같은 위치와 형식(가운데, Paperlogy 32 파랑 / Pretendard Medium 24 네이비 60%).
// 숫자 출처 (저장소 docs/contest-2bank-market-sizing.md, 피치 총정리 '시장' 절)
//   외국인 임금근로자 104.7만 명(2025.5), 한국어 읽기 '잘함'이 아닌 약 60만 명(보수적으로 '못함'만 약 34만 명): 2025 이민자체류실태 및 고용조사
//   고용허가제 사업장 63,422곳, E-9 286,884명(곳당 4.52명): 고용행정통계 2026년 3분기
//   급여 연 20조 원 이상(국세청 신고 기준 하한), E-9 고향 송금 연 약 5.4조 원(월급 280만 × 12 × 송금 비중 56.5% × 28.7만 명)
// 넣을 자리: 현장 반응 장(2380:164) 바로 뒤. 다시 실행해도 새 장을 또 만들지 않는다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = '2380:164', NAME = 'IR 시장', GROUP = 'IR 시장 그림';
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);

const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'],
  white: ['#FFFFFF', '뉴트럴/white'], navy: ['#0B1F4F', null],
};
const bank = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
const V = {};
if (bank) for (const id of bank.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(key, opacity) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  if (opacity != null) p = Object.assign({}, p, { opacity });
  return [p];
}
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 16;
  t.fills = paint(o.color || 'ink', o.opacity);
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1.5 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || str.slice(0, 24);
  return t;
}
const shadow = [{ type: 'DROP_SHADOW', color: { r: 0.02, g: 0.05, b: 0.3, a: 0.07 }, offset: { x: 0, y: 16 }, radius: 48, spread: 0, visible: true, blendMode: 'NORMAL' }];

// ---------- 장 찾기 또는 만들기 ----------
let s = figma.getSlideGrid().flat().find((x) => x.name === NAME || x.children.some((c) => c.name === GROUP || c.name === GROUP + ' (이전)'));
if (!s) { s = figma.createSlide(); s.name = NAME; }
s.fills = paint('bg');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== s.id));
  const ri = grid.findIndex((row) => row.some((x) => x.id === AFTER));
  if (ri < 0) throw new Error('현장 반응 장(2380:164)을 찾지 못함');
  const ci = grid[ri].findIndex((x) => x.id === AFTER);
  grid[ri].splice(ci + 1, 0, s);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };

// ---------- 제목, 부제 (다른 장과 같은 자리) ----------
{
  const t = T('핵심은 고용허가제 사업장 63,422곳입니다.', { paper: true, size: 32, lh: 50, color: 'blue', align: 'CENTER', name: '제목' });
  put(t, 0, 116); t.x = Math.round(960 - t.width / 2);
  const st = T('공제 규정까지 걸리는 E-9 사업장에서 시작해, 한국어 명세서가 어려운 외국인 근로자 약 60만 명으로 넓힙니다.', { w: 'Medium', size: 24, lh: 50, color: 'navy', opacity: 0.6, align: 'CENTER', name: '부제' });
  put(st, 0, 166); st.x = Math.round(960 - st.width / 2);
}

// ---------- 레이아웃 (3차, FactSet 레퍼런스) ----------
// 왼쪽: 왼쪽 아래를 맞춘 겹친 네모 3개 (넓이 ∝ 사람 수: 104.7만, 60만, E-9 28.7만) + 네모 윗선 높이의 숫자 라벨 + 대각선 점선 화살표
// 오른쪽: 거품 차트 (가로 = 취업자 1년 새 증감 %, 세로 = 한국어 '잘함'이 아닌 비율 %, 연한 원 = 임금근로자, 진한 원 = '잘함'이 아닌 사람)
//   데이터: tools/market/data/processed/demand_by_visa.csv (2025 이민자체류실태 및 고용조사), 유학생 증감은 공식 발표 +71.8%
{
  // 소제목 두 개 (레퍼런스처럼 각 칸 위에)
  const h1 = T('시장 크기', { w: 'SemiBold', size: 22, color: 'blue', ls: -1, name: '왼쪽 소제목' });
  put(h1, 162, 262);
  const h2 = T('체류자격별 기회: 성장과 명세서 필요도', { w: 'SemiBold', size: 22, color: 'blue', ls: -1, name: '오른쪽 소제목' });
  put(h2, 1010, 262);
}
// ----- 왼쪽: 겹친 네모 -----
const BX = 470, BB = 980, S1 = 480;
const SQ = [
  { s: S1, fill: 'border', label: '전체 시장', num: '104.7만 명', sub: '외국인 임금근로자 (2025.5)\n급여만 한 해 20조 원 이상', numColor: 'gray600' },
  { s: Math.round(S1 * Math.sqrt(60 / 104.7)), fill: 'blue', label: '유효 시장', num: '약 60만 명', sub: '한국어 명세서가 어려운 사람\n("못함"만 약 34만 명)', numColor: 'blue' },
  { s: Math.round(S1 * Math.sqrt(28.7 / 104.7)), fill: 'yellow', label: '첫 목표 시장', num: '63,422곳', sub: '고용허가제 사업장\nE-9 28.7만 명, 곳당 4.52명', numColor: 'blue' },
];
for (const q of SQ) {
  const r = figma.createRectangle();
  r.name = '네모 ' + q.label;
  r.resize(q.s, q.s);
  r.fills = paint(q.fill);
  put(r, BX, BB - q.s);
}
SQ.forEach((q, i) => {
  const topY = BB - q.s;
  // 네모 윗선에서 왼쪽으로 짧은 눈금선
  const tick = figma.createRectangle(); tick.name = '눈금 ' + q.label; tick.resize(22, 1.5); tick.fills = paint('gray400');
  put(tick, BX - 30, topY);
  const n = T(q.num, { w: 'Bold', size: i === 2 ? 44 : 40, color: q.numColor, ls: -2, align: 'RIGHT', name: '숫자 ' + q.label });
  put(n, 0, topY - 28); n.x = Math.round(BX - 40 - n.width);
  const l = T(q.label, { w: 'Bold', size: 16, color: i === 2 ? 'blue' : 'gray600', ls: 0, align: 'RIGHT', name: '단계 ' + q.label });
  put(l, 0, topY - 28 + n.height + 2); l.x = Math.round(BX - 40 - l.width);
  const sb = T(q.sub, { w: 'Regular', size: 14, color: 'gray600', ls: -0.5, lh: 20, align: 'RIGHT', name: '설명 ' + q.label });
  put(sb, 0, topY - 28 + n.height + 2 + l.height + 2); sb.x = Math.round(BX - 40 - sb.width);
});
{
  // 대각선 점선 화살표: 첫 목표 → 유효 → 전체 모서리를 지나 위로
  const s3 = SQ[2].s, x0 = BX + s3 * 0.55, y0 = BB - s3 * 0.55, x1 = BX + S1 + 70, y1 = BB - S1 - 70;
  const v = figma.createVector();
  v.name = '넓혀 가는 방향';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 ${(y0 - y1).toFixed(1)} L ${(x1 - x0).toFixed(1)} 0` }];
  v.fills = []; v.strokes = paint('navy'); v.strokeWeight = 3; v.dashPattern = [10, 10]; v.strokeCap = 'ROUND';
  put(v, x0, y1);
  const head = figma.createVector();
  head.name = '화살촉';
  head.vectorPaths = [{ windingRule: 'NONZERO', data: 'M 0 0 L 20 0 L 20 20 Z' }];
  head.fills = paint('navy'); head.strokes = [];
  put(head, x1 - 18, y1 - 2);
}
// ----- 오른쪽: 거품 차트 -----
{
  const PX0 = 1090, PX1 = 1760, PY0 = 330, PY1 = 900;
  const XMIN = -20, XMAX = 80, YMIN = 15, YMAX = 90;
  const X = (v) => PX0 + (v - XMIN) / (XMAX - XMIN) * (PX1 - PX0);
  const Y = (v) => PY1 - (v - YMIN) / (YMAX - YMIN) * (PY1 - PY0);
  // 격자
  for (const gx of [-20, 0, 20, 40, 60, 80]) {
    const g = figma.createRectangle(); g.name = '세로 격자'; g.resize(1, PY1 - PY0); g.fills = paint(gx === 0 ? 'gray400' : 'border');
    put(g, Math.round(X(gx)), PY0);
    const t = T((gx > 0 ? '+' : '') + gx + '%', { size: 12, color: 'gray400', ls: 0, name: '가로 눈금' });
    put(t, 0, PY1 + 8); t.x = Math.round(X(gx) - t.width / 2);
  }
  for (const gy of [20, 40, 60, 80]) {
    const g = figma.createRectangle(); g.name = '가로 격자'; g.resize(PX1 - PX0, 1); g.fills = paint('border');
    put(g, PX0, Math.round(Y(gy)));
    const t = T(gy + '%', { size: 12, color: 'gray400', ls: 0, name: '세로 눈금' });
    put(t, 0, Math.round(Y(gy) - 8)); t.x = Math.round(PX0 - 10 - t.width);
  }
  put(T('취업자 1년 새 증감 (2024.5 → 2025.5)', { w: 'Medium', size: 14, color: 'gray600', ls: 0, name: '가로축 이름' }), PX1 - 250, PY1 + 30);
  const yl = T('한국어 "잘함"이 아닌 비율', { w: 'Medium', size: 14, color: 'gray600', ls: 0, name: '세로축 이름' });
  put(yl, PX0 - 70, PY0 - 34); // E-9 라벨과 겹치지 않게 왼쪽으로
  // [이름, 증감 %, '잘함' 아닌 %, 임금근로자(천 명), '잘함' 아닌 사람(천 명), 이름 위치]
  const D = [
    ['재외동포', -1.9, 28.2, 238.9, 67.4, 'r'],
    ['영주', 17.1, 22.5, 116.1, 26.1, 'r'],
    ['방문취업', -12.9, 39.3, 51.0, 20.0, 'r'],
    ['결혼이민', 6.9, 56.4, 72.7, 41.0, 'r'],
    ['전문인력', 26.2, 69.3, 77.4, 53.6, 'b'],
    ['기타', 26.3, 76.6, 135.9, 104.1, 'r'],
    ['유학생', 71.8, 64.2, 52.9, 33.9, 'l'],
    ['E-9', 6.3, 79.2, 321.0, 254.2, 't'],
  ];
  const K = 4; // 반지름 = 4 × √(천 명)
  for (const [k, gx, gy, all, need, pos] of D) {
    const cx = X(gx), cy = Y(gy), ro = K * Math.sqrt(all), ri = K * Math.sqrt(need);
    const hi = k === 'E-9';
    const o = figma.createEllipse(); o.name = '거품 ' + k + ' 임금근로자'; o.resize(ro * 2, ro * 2); o.fills = paint('blue200', 0.55);
    put(o, cx - ro, cy - ro);
    const n = figma.createEllipse(); n.name = '거품 ' + k + ' 잘함 아님'; n.resize(ri * 2, ri * 2); n.fills = paint(hi ? 'blue' : 'navy', hi ? null : 0.75);
    put(n, cx - ri, cy - ri);
    const t = T(hi ? 'E-9 (핵심)' : k, { w: hi ? 'Bold' : 'SemiBold', size: hi ? 18 : 15, color: hi ? 'blue' : 'ink', ls: 0, name: '거품 이름 ' + k });
    if (pos === 'r') put(t, Math.round(cx + ro + 6), Math.round(cy - t.height / 2));
    if (pos === 'l') put(t, Math.round(cx - ro - 6 - t.width), Math.round(cy - t.height / 2));
    if (pos === 't') put(t, Math.round(cx - t.width / 2), Math.round(cy - ro - t.height - 4));
    if (pos === 'b') put(t, Math.round(cx - t.width / 2), Math.round(cy + ro + 4));
  }
  // 범례
  const ly = PY1 + 62;
  const l1 = figma.createEllipse(); l1.name = '범례 임금근로자'; l1.resize(16, 16); l1.fills = paint('blue200', 0.55); put(l1, PX0, ly);
  put(T('임금근로자 수', { size: 14, color: 'gray600', ls: 0, name: '범례 글 1' }), PX0 + 22, ly - 1);
  const l2 = figma.createEllipse(); l2.name = '범례 잘함 아님'; l2.resize(16, 16); l2.fills = paint('navy', 0.75); put(l2, PX0 + 140, ly);
  put(T('한국어 "잘함"이 아닌 사람 수 (원 넓이 ∝ 사람 수)', { size: 14, color: 'gray600', ls: 0, name: '범례 글 2' }), PX0 + 162, ly - 1);
}

// ---------- 출처 (맨 아래 한 줄) ----------
{
  const src = T('자료: 고용행정통계 2026년 3분기(고용허가제 사업장, E-9), 2025 이민자체류실태 및 고용조사(외국인 임금근로자, 한국어 읽기), 법무부 단순기능인력 체류외국인 현황(E-9 추이), 국세청 근로소득 신고(급여 하한), E-9 송금액은 월급 280만 원 × 12 × 송금 비중 56.5% × 28.7만 명으로 계산', { size: 12, color: 'gray400', ls: 0, name: '출처' });
  put(src, 162, 1040);
}

const grp = figma.group(nodes, s);
grp.name = GROUP;

const sbb = s.absoluteBoundingBox;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
const texts = nodes.filter((n) => n.type === 'TEXT').map((n) => { const b = n.absoluteBoundingBox; return [n.name.slice(0, 14), Math.round(b.x - sbb.x), Math.round(b.y - sbb.y), Math.round(b.width), Math.round(b.height)]; });
return { slide: s.id, pos, group: grp.id, texts };
