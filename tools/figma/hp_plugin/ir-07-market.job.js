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

// ---------- 레이아웃 (2차): 왼쪽 절반 = 바닥을 맞춘 겹친 원 3개, 오른쪽 절반 = 같은 높이의 줄 3개 + 큰 차트 ----------
// 원 숫자와 줄의 가운데 높이를 맞추고, 점과 점선으로 잇는다 (14페이지 콜아웃과 같은 모양)
const BASE = 1000;                       // 원 바닥
const CXL = 500;                         // 원 가운데 x
const RINGS = [
  { d: 720, fill: 'white', label: '전체 시장', num: '104.7만 명', sub: '외국인 임금근로자 (2025.5)', strong: false },
  { d: 500, fill: 'blue50', label: '유효 시장', num: '약 60만 명', sub: '한국어 명세서가 어려운 사람', strong: false },
  { d: 280, fill: 'blue', label: '첫 목표 시장', num: '63,422곳', sub: '고용허가제 사업장 (2026 3분기)', strong: true },
];
const RX = 940, RW = 840, RH = 228, RG = 18, RY0 = 280;
const ROWY = [0, 1, 2].map((i) => RY0 + i * (RH + RG));
const MIDY = ROWY.map((y) => y + RH / 2);  // 줄 가운데 = 원 숫자 가운데

for (const g of RINGS) {
  const e = figma.createEllipse();
  e.name = '원 ' + g.label;
  e.resize(g.d, g.d);
  e.fills = paint(g.fill);
  if (g.fill === 'white') { e.strokes = paint('border'); e.strokeWeight = 1; }
  e.effects = shadow;
  put(e, CXL - g.d / 2, BASE - g.d);
}
RINGS.forEach((g, i) => {
  const cy = MIDY[i];
  const l = T(g.label, { w: 'Bold', size: 17, color: g.strong ? 'yellow' : 'blue', ls: 0, align: 'CENTER', name: '원 단계 ' + g.label });
  const n = T(g.num, { w: 'Bold', size: g.strong ? 46 : 52, color: g.strong ? 'white' : 'ink', ls: -2, align: 'CENTER', name: '원 숫자 ' + g.label });
  const sb = T(g.sub, { w: 'Medium', size: 15, color: g.strong ? 'white' : 'gray600', ls: 0, align: 'CENTER', name: '원 설명 ' + g.label });
  const h = l.height + 4 + n.height + 2 + sb.height;
  const y0 = Math.round(cy - h / 2);
  put(l, 0, y0); l.x = Math.round(CXL - l.width / 2);
  put(n, 0, y0 + l.height + 4); n.x = Math.round(CXL - n.width / 2);
  put(sb, 0, y0 + l.height + 4 + n.height + 2); sb.x = Math.round(CXL - sb.width / 2);
  // 점선: 원 오른쪽 가장자리(그 높이) → 줄 왼쪽
  const r = g.d / 2, ccy = BASE - r;
  const ex = CXL + Math.sqrt(Math.max(0, r * r - (cy - ccy) * (cy - ccy)));
  const dot = figma.createEllipse(); dot.name = '점 ' + g.label; dot.resize(14, 14); dot.fills = paint('blue');
  put(dot, Math.round(ex - 7), Math.round(cy - 7));
  const ln = figma.createLine(); ln.name = '점선 ' + g.label;
  s.appendChild(ln); ln.resize(Math.max(1, RX - 8 - (ex + 7)), 0);
  ln.strokes = paint('blue200'); ln.strokeWeight = 2; ln.dashPattern = [6, 6];
  ln.x = Math.round(ex + 7); ln.y = Math.round(cy); nodes.push(ln);
});

// ---------- 오른쪽: 줄 3개 (설명 + 큰 차트) ----------
const rows = [
  { tag: '전체 시장', head: '국내 외국인 임금근로자', body: '급여만 한 해 20조 원 이상,\nE-9 고향 송금만 연 약 5.4조 원이에요.', fill: 'white', strong: false },
  { tag: '유효 시장', head: '한국어 명세서가 어려운 사람', body: '모국어 명세서가 꼭 필요한 사람들이에요.\n"못함"만 세어도 약 34만 명이에요.', fill: 'blue50', strong: false },
  { tag: '첫 목표 시장', head: '고용허가제(E-9) 사업장', body: '숙식비 공제 규정까지 걸리는 곳이에요.\nE-9 28.7만 명, 곳당 평균 4.52명이에요.', fill: 'blue', strong: true },
];
rows.forEach((r, i) => {
  const y = ROWY[i];
  const card = figma.createRectangle();
  card.name = '줄 ' + r.tag;
  card.resize(RW, RH);
  card.cornerRadius = 24;
  card.fills = paint(r.fill);
  if (!r.strong) { card.strokes = paint('border'); card.strokeWeight = 1; }
  card.effects = shadow;
  put(card, RX, y);
  put(T(r.tag, { w: 'Bold', size: 16, color: r.strong ? 'yellow' : 'blue', ls: 0, name: '단계 ' + r.tag }), RX + 36, y + 40);
  put(T(r.head, { w: 'SemiBold', size: 26, color: r.strong ? 'white' : 'ink', name: '줄 제목 ' + r.tag }), RX + 36, y + 68);
  put(T(r.body, { size: 16, color: r.strong ? 'white' : 'gray600', lh: 25, ls: -1, name: '줄 설명 ' + r.tag }), RX + 36, y + 118);
});
// 큰 차트 자리: 각 줄 오른쪽 (x 1350~1744)
const MX0 = RX + 440, MX1 = RX + RW - 36;
function cap(i, str, light) {
  put(T(str, { w: 'Medium', size: 14, color: light ? 'white' : 'gray600', opacity: light ? 0.85 : null, ls: 0, name: '차트 설명' }), MX0, ROWY[i] + 40);
}
{ // 줄 1: 급여와 송금 (연간)
  cap(0, '외국인 근로자 사이로 오가는 돈 (연간)', false);
  const items = [['급여', 20, '20조 원 이상', 'blue200', 'ink'], ['E-9 송금', 5.4, '약 5.4조 원', 'blue', 'blue']];
  const LW = 78, TW = 180;
  items.forEach(([k, v, label, key, tc], j) => {
    const y = ROWY[0] + 84 + j * 54;
    put(T(k, { w: 'Medium', size: 16, color: 'gray600', ls: 0, name: '돈 ' + k }), MX0, y + 7);
    const bar = figma.createRectangle(); bar.name = '돈 막대 ' + k; bar.resize(TW * v / 20, 34); bar.cornerRadius = 8; bar.fills = paint(key);
    put(bar, MX0 + LW, y);
    put(T(label, { w: 'Bold', size: 18, color: tc, ls: 0, name: '돈 값 ' + k }), MX0 + LW + TW * v / 20 + 10, y + 6);
  });
}
{ // 줄 2: 한국어 '잘함'이 아닌 임금근로자, 체류자격별 상위 4 (만 명)
  cap(1, '한국어 "잘함"이 아닌 임금근로자 (만 명)', false);
  const items = [['E-9', 25.4], ['기타', 10.4], ['재외동포', 6.7], ['전문인력', 5.4]];
  const LW = 72, TW = 230;
  items.forEach(([k, v], j) => {
    const y = ROWY[1] + 76 + j * 35;
    const hi = j === 0;
    put(T(k, { w: hi ? 'Bold' : 'Medium', size: 15, color: hi ? 'blue' : 'gray600', ls: 0, name: '자격 ' + k }), MX0, y + 3);
    const bar = figma.createRectangle(); bar.name = '자격 막대 ' + k; bar.resize(TW * v / 25.4, 24); bar.cornerRadius = 6; bar.fills = paint(hi ? 'blue' : 'blue200');
    put(bar, MX0 + LW, y);
    put(T(String(v), { w: hi ? 'Bold' : 'Medium', size: 15, color: hi ? 'blue' : 'gray600', ls: 0, name: '자격 값 ' + k }), MX0 + LW + TW * v / 25.4 + 8, y + 3);
  });
}
{ // 줄 3: E-9 체류자 월별 추이 (법무부)
  cap(2, 'E-9 체류자 (법무부, 월별)', true);
  const E9 = [218.2, 219.1, 220.8, 221.5, 223.4, 225.5, 229.8, 237.3, 245.5, 253.1, 261.8, 268.4, 266.6, 269.9, 277.5, 278.4, 285.7, 292.8, 297.7, 302.1, 305.9, 306.9, 303.1, 310.8, 317.6, 320.6, 325.5, 326.6, 326.0, 326.9, 329.9, 334.4, 334.8, 334.8, 336.9, 337.3, 336.3, 337.5, 338.5, 337.2, 339.8, 341.5, 341.7, 343.0, 342.2, 343.6, 344.2, 344.4, 348.1, 348.2, 347.9, 347.7, 350.1, 349.0, 350.4, 350.4, 349.7, 350.9];
  const x0 = MX0 + 4, x1 = MX1 - 86, yTop = ROWY[2] + 86, yBot = ROWY[2] + 176;
  const lo = 200, hi = 360;
  const xs = (i) => x0 + (i / (E9.length - 1)) * (x1 - x0);
  const ys = (v) => yBot - ((v - lo) / (hi - lo)) * (yBot - yTop);
  const ox = x0, oy = Math.min(...E9.map(ys));
  const path = 'M ' + E9.map((v, i) => `${(xs(i) - ox).toFixed(1)} ${(ys(v) - oy).toFixed(1)}`).join(' L ');
  const ln = figma.createVector();
  ln.name = 'E-9 선';
  ln.vectorPaths = [{ windingRule: 'NONE', data: path }];
  ln.fills = []; ln.strokes = paint('white'); ln.strokeWeight = 4; ln.strokeCap = 'ROUND'; ln.strokeJoin = 'ROUND';
  put(ln, ox, oy);
  const last = { x: xs(E9.length - 1), y: ys(E9[E9.length - 1]) };
  const dot = figma.createEllipse(); dot.name = 'E-9 끝점'; dot.resize(14, 14); dot.fills = paint('yellow');
  put(dot, last.x - 7, last.y - 7);
  put(T('21.8만 (2022.1)', { w: 'Medium', size: 14, color: 'white', ls: 0, name: 'E-9 시작 값' }), x0, ys(E9[0]) + 10);
  put(T('35.1만', { w: 'Bold', size: 24, color: 'yellow', ls: -1, name: 'E-9 끝 값' }), last.x + 14, last.y - 16);
}

// ---------- 출처 (맨 아래 한 줄) ----------
{
  const src = T('자료: 고용행정통계 2026년 3분기(고용허가제 사업장, E-9), 2025 이민자체류실태 및 고용조사(외국인 임금근로자, 한국어 읽기), 법무부 단순기능인력 체류외국인 현황(E-9 추이), 국세청 근로소득 신고(급여 하한), E-9 송금액은 월급 280만 원 × 12 × 송금 비중 56.5% × 28.7만 명으로 계산', { size: 12, color: 'gray400', ls: 0, name: '출처' });
  put(src, 162, 1032);
}

const grp = figma.group(nodes, s);
grp.name = GROUP;

const sbb = s.absoluteBoundingBox;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
const texts = nodes.filter((n) => n.type === 'TEXT').map((n) => { const b = n.absoluteBoundingBox; return [n.name.slice(0, 14), Math.round(b.x - sbb.x), Math.round(b.y - sbb.y), Math.round(b.width), Math.round(b.height)]; });
return { slide: s.id, pos, group: grp.id, texts };
