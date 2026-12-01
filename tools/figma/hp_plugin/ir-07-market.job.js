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
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'],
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
// 실패한 실행이 남긴 낱개 조각(그룹 밖 요소)은 숨긴다
for (const ch of s.children) if (ch.type !== 'GROUP' && ch.visible) { ch.visible = false; ch.name = ch.name + ' (실패 잔여)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };

// ---------- 제목, 부제 (다른 장과 같은 자리) ----------
{
  const t = T('핵심은 고용허가제 사업장 63,422곳입니다.', { paper: true, size: 32, lh: 50, color: 'blue', align: 'CENTER', name: '제목' });
  put(t, 0, 116); t.x = Math.round(960 - t.width / 2);
  const st = T('공제 규정까지 걸리는 E-9 사업장에서 시작해, 한국어 명세서가 어려운 외국인 근로자 약 60만 명으로 넓힙니다.', { w: 'Medium', size: 24, lh: 50, color: 'navy', opacity: 0.6, align: 'CENTER', name: '부제' });
  put(st, 0, 166); st.x = Math.round(960 - st.width / 2);
}

// ---------- 레이아웃 (4차): 왼쪽 = 네모를 겹친 TAM/SAM/SOM, 오른쪽 = 단계마다 데이터 분석 차트 한 칸씩 ----------
// 오른쪽 차트는 저장소 tools/market/charts 의 분석 차트 모양을 따른다
//   TAM: 체류자격별 외국인 취업자 (세로 막대, 2025.5, 만 명) / demand_by_visa.csv 취업자 열
//   SAM: 1번 차트 모양, 체류자격별 한국어 읽기 못함/보통/잘함 100% 누적 가로 막대 / demand_by_visa.csv
//   SOM: 2번 차트 모양, E-9 체류자 월별 추이 선 / e9_trend.csv (법무부)
const TAG = { TAM: 'border', SAM: 'blue', SOM: 'yellow' };
function tagPill(txt, key) {
  const f = figma.createFrame();
  s.appendChild(f);
  f.name = '꼬리표 ' + txt;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 10; f.paddingTop = f.paddingBottom = 3; f.cornerRadius = 6;
  f.fills = paint(key);
  f.appendChild(T(txt, { w: 'Bold', size: 14, color: key === 'blue' ? 'white' : 'ink', ls: 0 }));
  return f;
}
// ----- 왼쪽: 겹친 네모 (Klaviyo 레퍼런스: 이름과 숫자를 네모 안에, 흰 테두리, 그라데이션, 맨 안쪽 작은 네모) -----
const BX = 200, BB = 964, S1 = 700;
const lg = (stops, angle) => {
  // angle: 'diag' 왼쪽 위 → 오른쪽 아래
  return [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0.7, 0.7, -0.2], [-0.7, 0.7, 0.5]],
    gradientStops: stops.map(([pos, hex, a]) => ({ position: pos, color: Object.assign(rgb(hex), { a: a == null ? 1 : a }) })) }];
};
const SQ = [
  { k: 'TAM', s: S1, fills: lg([[0, '#F4F6FF'], [1, '#C7D0FF']]), label: 'TAM  전체 시장', sub: '외국인 임금근로자 (2025.5)\n급여만 한 해 20조 원 이상', num: '104.7만 명', labelC: 'gray600', subC: 'gray600', numC: 'blue', numSize: 64 },
  { k: 'SAM', s: Math.round(S1 * Math.sqrt(60 / 104.7)), fills: paint('navy'), label: 'SAM  유효 시장', sub: '한국어 명세서가 어려운 사람\n("못함"만 약 34만 명)', num: '약 60만 명', labelC: 'white', subC: 'white', numC: 'yellow', numSize: 58 },
  { k: 'SOM', s: Math.round(S1 * Math.sqrt(28.7 / 104.7)), fills: lg([[0, '#FFE300'], [1, '#FFB547']]), label: 'SOM  첫 목표 시장', sub: '고용허가제 사업장\nE-9 28.7만 명, 곳당 4.52명', num: '63,422곳', labelC: 'ink', subC: 'ink', numC: 'blue', numSize: 52 },
];
for (const q of SQ) {
  const r = figma.createRectangle();
  r.name = '네모 ' + q.k;
  r.resize(q.s, q.s);
  r.fills = q.fills;
  r.strokes = paint('white'); r.strokeWeight = 4; r.strokeAlign = 'INSIDE';
  put(r, BX, BB - q.s);
}
for (const q of SQ) {
  const top = BB - q.s;
  put(T(q.label, { w: 'Bold', size: 18, color: q.labelC, ls: 0, name: '네모 이름 ' + q.k }), BX + 28, top + 26);
  const n = T(q.num, { w: 'Bold', size: q.numSize, color: q.numC, ls: -3, name: '네모 숫자 ' + q.k });
  const sb = T(q.sub, { size: 14, color: q.subC, opacity: q.k === 'SAM' ? 0.8 : null, lh: 20, ls: -0.5, name: '네모 설명 ' + q.k });
  if (q.k === 'SOM') {
    // 좁은 네모: 이름 아래에 숫자, 그 아래 설명 (왼쪽 정렬)
    put(n, BX + 26, top + 54);
    put(sb, BX + 28, top + 54 + n.height + 4);
  } else {
    // 레퍼런스처럼 숫자는 오른쪽 위, 설명은 숫자 아래 오른쪽 정렬
    put(n, 0, top + 14); n.x = Math.round(BX + q.s - 28 - n.width);
    sb.textAlignHorizontal = 'RIGHT';
    put(sb, 0, top + 14 + n.height + 4); sb.x = Math.round(BX + q.s - 28 - sb.width);
  }
}
{ // 맨 안쪽 작은 네모: 은행 본전 927곳 (다음 수익 장으로 이어짐)
  const ss = 150, top = BB - ss;
  const r = figma.createRectangle(); r.name = '네모 본전'; r.resize(ss, ss); r.fills = paint('navy');
  r.strokes = paint('white'); r.strokeWeight = 4; r.strokeAlign = 'INSIDE';
  put(r, BX, top);
  put(T('927곳', { w: 'Bold', size: 32, color: 'yellow', ls: -2, name: '본전 숫자' }), BX + 18, top + 22);
  put(T('이만큼 쓰면\n카카오뱅크 본전\n(SOM의 1.5%)', { w: 'Medium', size: 13, color: 'white', lh: 18, ls: -0.5, name: '본전 설명' }), BX + 18, top + 66);
}

// ----- 오른쪽: 단계마다 한 칸 (흰 카드 + 꼬리표 + 분석 차트) -----
const PX = 1060, PW = 720, PH = 212, PG = 14, PY0 = 296;
const PY = [0, 1, 2].map((i) => PY0 + i * (PH + PG));
{ // 은은한 모눈종이 배경 (오른쪽 영역)
  // 변수에 묶은 색은 투명도가 무시되어 진하게 나온다 → 모눈은 변수 없이 옅은 색을 직접 칠한다
  const GRID = [{ type: 'SOLID', color: rgb('#C7D0FF'), opacity: 0.35 }];
  const GX0 = PX - 20, GX1 = PX + PW + 20, GY0 = PY0 - 16, GY1 = PY[2] + PH + 16, STEP = 24;
  for (let x = GX0; x <= GX1; x += STEP) { const g = figma.createRectangle(); g.name = '모눈 세로'; g.resize(1, GY1 - GY0); g.fills = GRID; put(g, x, GY0); }
  for (let y = GY0; y <= GY1; y += STEP) { const g = figma.createRectangle(); g.name = '모눈 가로'; g.resize(GX1 - GX0, 1); g.fills = GRID; put(g, GX0, y); }
}
function panel(i, key, title) {
  const tg = tagPill(key, TAG[key]); put(tg, PX + 24, PY[i] + 20);
  const t = T(title, { w: 'SemiBold', size: 17, color: 'ink', ls: -1, name: '칸 제목 ' + key });
  put(t, PX + 24 + tg.width + 10, PY[i] + 21);
}
{ // TAM: 체류자격별 외국인 취업자 (만 명, 2025.5)
  panel(0, 'TAM', '체류자격별 외국인 취업자 (만 명, 2025.5)');
  const D = [['E-9', 32.1], ['재외동포', 25.3], ['기타', 14.4], ['영주', 12.3], ['전문인력', 8.2], ['결혼이민', 7.7], ['유학생', 5.6], ['방문취업', 5.4]];
  const x0 = PX + 30, x1 = PX + PW - 30, base = PY[0] + PH - 34, top = PY[0] + 74;
  const slot = (x1 - x0) / D.length, bw = 34, sc = (base - top) / 32.1;
  put((() => { const r = figma.createRectangle(); r.name = '바닥선'; r.resize(x1 - x0, 1); r.fills = paint('line'); return r; })(), x0, base);
  D.forEach(([k, v], j) => {
    const hi = j === 0, h = v * sc, bx = x0 + slot * j + (slot - bw) / 2;
    const b = figma.createRectangle(); b.name = '막대 ' + k; b.resize(bw, h); b.topLeftRadius = b.topRightRadius = 5; b.fills = paint(hi ? 'blue' : 'line');
    put(b, bx, base - h);
    const vl = T(String(v), { w: hi ? 'Bold' : 'Medium', size: 13, color: hi ? 'blue' : 'gray600', ls: 0, name: '값 ' + k });
    put(vl, 0, base - h - 18); vl.x = Math.round(bx + bw / 2 - vl.width / 2);
    const kl = T(k, { w: hi ? 'Bold' : 'Medium', size: 12, color: hi ? 'blue' : 'gray600', ls: -1, name: '자격 ' + k });
    put(kl, 0, base + 6); kl.x = Math.round(bx + bw / 2 - kl.width / 2);
  });
}
{ // SAM: 한국어 읽기 수준 100% 누적 (1번 차트 모양)
  panel(1, 'SAM', '체류자격별 한국어 읽기 수준 (%)');
  const D = [['E-9', 44.8, 34.4, 20.8], ['기타', 59.9, 16.7, 23.4], ['전문인력', 38.1, 31.2, 30.7], ['재외동포', 14.1, 14.2, 71.8]];
  const LW = 70, x0 = PX + 30 + LW, x1 = PX + PW - 120, BH = 22;
  D.forEach(([k, a, b, c], j) => {
    const y = PY[1] + 68 + j * 33, hi = j === 0;
    put(T(k, { w: hi ? 'Bold' : 'Medium', size: 14, color: hi ? 'blue' : 'gray600', ls: 0, name: '읽기 자격 ' + k }), PX + 30, y + 2);
    let x = x0;
    for (const [v, key, nm] of [[a, 'blue', '못함'], [b, 'blue200', '보통'], [c, 'border', '잘함']]) {
      const w = (x1 - x0) * v / 100;
      const r = figma.createRectangle(); r.name = k + ' ' + nm; r.resize(w, BH); r.fills = paint(key);
      put(r, x, y); x += w;
    }
    put(T('잘함 아님 ' + (Math.round((100 - c) * 10) / 10) + '%', { w: hi ? 'Bold' : 'Medium', size: 13, color: hi ? 'blue' : 'gray600', ls: 0, name: '읽기 값 ' + k }), x1 + 10, y + 3);
  });
  let lx = PX + PW - 30;
  for (const [nm, key] of [['잘함', 'border'], ['보통', 'blue200'], ['못함', 'blue']]) {
    const t = T(nm, { size: 12, color: 'gray600', ls: 0, name: '범례 ' + nm });
    lx -= t.width; put(t, lx, PY[1] + 24);
    lx -= 16; const r = figma.createRectangle(); r.name = '범례 칸 ' + nm; r.resize(11, 11); r.fills = paint(key); put(r, lx, PY[1] + 27);
    lx -= 14;
  }
}
{ // SOM: E-9 체류자 월별 추이 (2번 차트 모양)
  panel(2, 'SOM', 'E-9 체류자 (법무부, 월별, 만 명)');
  const E9 = [218.2, 219.1, 220.8, 221.5, 223.4, 225.5, 229.8, 237.3, 245.5, 253.1, 261.8, 268.4, 266.6, 269.9, 277.5, 278.4, 285.7, 292.8, 297.7, 302.1, 305.9, 306.9, 303.1, 310.8, 317.6, 320.6, 325.5, 326.6, 326.0, 326.9, 329.9, 334.4, 334.8, 334.8, 336.9, 337.3, 336.3, 337.5, 338.5, 337.2, 339.8, 341.5, 341.7, 343.0, 342.2, 343.6, 344.2, 344.4, 348.1, 348.2, 347.9, 347.7, 350.1, 349.0, 350.4, 350.4, 349.7, 350.9];
  const x0 = PX + 40, x1 = PX + PW - 110, yTop = PY[2] + 72, yBot = PY[2] + PH - 40;
  const lo = 200, hi = 360;
  const xs = (i) => x0 + (i / (E9.length - 1)) * (x1 - x0);
  const ys = (v) => yBot - ((v - lo) / (hi - lo)) * (yBot - yTop);
  for (const gv of [250, 300, 350]) { const g = figma.createRectangle(); g.name = '격자'; g.resize(x1 - x0, 1); g.fills = paint('border'); put(g, x0, Math.round(ys(gv))); }
  const ox = x0, oy = Math.min(...E9.map(ys));
  const path = 'M ' + E9.map((v, i) => `${(xs(i) - ox).toFixed(1)} ${(ys(v) - oy).toFixed(1)}`).join(' L ');
  const area = figma.createVector(); area.name = 'E-9 면';
  area.vectorPaths = [{ windingRule: 'NONZERO', data: `${path} L ${(x1 - ox).toFixed(1)} ${(yBot - oy).toFixed(1)} L 0 ${(yBot - oy).toFixed(1)} Z` }];
  area.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a: 0.16 } }, { position: 1, color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a: 0 } }] }];
  area.strokes = [];
  put(area, ox, oy);
  const ln = figma.createVector(); ln.name = 'E-9 선';
  ln.vectorPaths = [{ windingRule: 'NONE', data: path }];
  ln.fills = []; ln.strokes = paint('blue'); ln.strokeWeight = 3.5; ln.strokeCap = 'ROUND'; ln.strokeJoin = 'ROUND';
  put(ln, ox, oy);
  const last = { x: xs(E9.length - 1), y: ys(E9[E9.length - 1]) };
  const dot = figma.createEllipse(); dot.name = 'E-9 끝점'; dot.resize(14, 14); dot.fills = paint('yellow'); dot.strokes = paint('blue'); dot.strokeWeight = 3;
  put(dot, last.x - 7, last.y - 7);
  put(T('21.8만', { w: 'SemiBold', size: 14, color: 'ink', ls: 0, name: 'E-9 시작 값' }), x0, ys(E9[0]) - 22);
  put(T('35.1만', { w: 'Bold', size: 22, color: 'blue', ls: -1, name: 'E-9 끝 값' }), last.x + 14, last.y - 14);
  put(T('2022.1', { size: 12, color: 'gray400', ls: 0, name: '시작 시점' }), x0, yBot + 6);
  const e = T('2026.10', { size: 12, color: 'gray400', ls: 0, name: '끝 시점' }); put(e, 0, yBot + 6); e.x = Math.round(x1 - e.width);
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
