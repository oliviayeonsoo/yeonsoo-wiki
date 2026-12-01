// [브리지 작업] IR 덱 새 장 'IR 수익 모델' (2026.12.1)
// 사용자 결정: 한 장, 시나리오와 '숫자를 믿을 수 있나'는 부록, 송금은 '제안', 보수적 가정은 말로.
// 레퍼런스(AI 고객센터 흐름도): 왼쪽 주체 카드, 가운데 분석 카드, 오른쪽 동그란 얼굴, 그 사이를 잇는 연파랑 띠 고리와 점선 화살표.
// 오른쪽: 본전 세로 계산 (가운데 카드의 번호 배지 ①②③을 그대로 받아 더하고 빼고 나눈다).
// 숫자 출처: docs/contest-2bank-revenue-model.md, tools/market/data/processed/unit_revenue.csv, breakeven.csv
//   대출 17,816원 = 평균 대출 237만 원 × (NIM 2.15% − 떼일 돈 1.40%)
//   예치 9,314원 = 평균 잔액 52만 원 × (조달비용 1.88% − 통장 금리 0.1%)
//   비용 −2,153원 = 직원 4.52명 × 476원 (알림톡, 기계 번역)
//   합 24,976원 (항목 반올림 차이 1, 2원), 유지비 연 최대 2,316만 원 ÷ 24,976원 = 927곳 = 63,422곳의 1.5%
//   케이뱅크 1,130곳(1.8%), 송금 직접 경로(제안) 250곳
// 넣을 자리: 시장 장(6036:388) 바로 뒤. 다시 실행하면 이전 그림 그룹만 숨긴다 (그룹 밖 요소는 건드리지 않음).
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = '6036:388', NAME = 'IR 수익 모델', GROUP = 'IR 수익 모델 그림';
const OWNER_IMG = '4018:58', EMP_IMG = '4018:59'; // 01_A1_owner_transfer, 05_B2_employee_understand (클로징 장)
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);

const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'],
  bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', '뉴트럴/white'], red: ['#E5484D', '상태/red-500'], navy: ['#0B1F4F', null],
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
// 투명도가 필요한 색은 변수에 묶지 않는다 (묶으면 투명도가 무시됨)
const raw = (hex, opacity) => [{ type: 'SOLID', color: rgb(hex), opacity: opacity == null ? 1 : opacity }];
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 16;
  t.fills = o.rawFill || paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || str.slice(0, 24);
  return t;
}
const shadow = [{ type: 'DROP_SHADOW', color: { r: 0.02, g: 0.05, b: 0.3, a: 0.08 }, offset: { x: 0, y: 16 }, radius: 44, spread: 0, visible: true, blendMode: 'NORMAL' }];

// ---------- 장 찾기 또는 만들기, 시장 장 뒤로 ----------
let s = figma.getSlideGrid().flat().find((x) => x.name === NAME || x.children.some((c) => c.name === GROUP || c.name === GROUP + ' (이전)'));
if (!s) { s = figma.createSlide(); s.name = NAME; }
s.fills = paint('bg');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== s.id));
  const ri = grid.findIndex((row) => row.some((x) => x.id === AFTER));
  if (ri < 0) throw new Error('시장 장(6036:388)을 찾지 못함');
  grid[ri].splice(grid[ri].findIndex((x) => x.id === AFTER) + 1, 0, s);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function badge(label, key, size = 26) {
  const f = figma.createFrame();
  s.appendChild(f);
  f.name = '배지 ' + label;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'FIXED';
  f.primaryAxisAlignItems = 'CENTER'; f.counterAxisAlignItems = 'CENTER';
  f.resize(size, size); f.paddingLeft = f.paddingRight = label.length > 1 ? 8 : 0;
  if (label.length === 1) { f.primaryAxisSizingMode = 'FIXED'; f.resize(size, size); }
  f.cornerRadius = 999; f.fills = paint(key);
  f.appendChild(T(label, { w: 'Bold', size: size * 0.52, color: key === 'blue200' || key === 'border' ? 'ink' : 'white', ls: 0 }));
  return f;
}
async function cloneImg(id, h, name) {
  const src = await figma.getNodeByIdAsync(id);
  if (!src) throw new Error('그림을 찾지 못함: ' + id);
  const c = src.clone();
  c.visible = true;
  c.resize(c.width * h / c.height, h);
  c.name = name;
  return c;
}
// 점선 화살표 (가로)
function dashArrow(x0, x1, y) {
  const dir = x1 > x0 ? 1 : -1;
  const v = figma.createVector(); v.name = '점선 화살표';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 0 L ${Math.abs(x1 - x0) - 10} 0` }];
  v.fills = []; v.strokes = paint('blue500'); v.strokeWeight = 2.5; v.dashPattern = [8, 7];
  put(v, Math.min(x0, x1) + (dir > 0 ? 0 : 10), y);
  const h = figma.createVector(); h.name = '화살촉';
  h.vectorPaths = [{ windingRule: 'NONZERO', data: dir > 0 ? 'M 0 0 L 14 7 L 0 14 Z' : 'M 14 0 L 0 7 L 14 14 Z' }];
  h.fills = paint('blue500'); h.strokes = [];
  put(h, dir > 0 ? x1 - 14 : x1, y - 7);
}

// ---------- 제목, 부제 (다른 장과 같은 자리) ----------
{
  const t = T('사업장 한 곳이 1년에 2.5만 원을 남기고, 927곳이면 본전입니다.', { paper: true, size: 32, lh: 50, color: 'blue', align: 'CENTER', ls: -1.5, name: '제목' });
  put(t, 0, 116); t.x = Math.round(960 - t.width / 2);
  const st = T('명세서는 무료입니다. 은행은 이 기능으로 들어온 사장님과 외국인 직원에게서 법니다.', { w: 'Medium', size: 24, lh: 50, rawFill: raw('#0B1F4F', 0.6), align: 'CENTER', ls: -1.5, name: '부제' });
  put(st, 0, 166); st.x = Math.round(960 - st.width / 2);
}

// ---------- 띠 고리 (레퍼런스의 연파랑 트랙) ----------
const BAND = { x: 200, y: 430, w: 950, h: 260, r: 130, wt: 72 };
{
  const b = figma.createRectangle(); b.name = '띠 고리';
  b.resize(BAND.w, BAND.h); b.cornerRadius = BAND.r; b.fills = [];
  b.strokes = raw('#DFE5FF'); b.strokeWeight = BAND.wt; b.strokeAlign = 'CENTER';
  put(b, BAND.x, BAND.y);
}
const TOPY = BAND.y, BOTY = BAND.y + BAND.h;
// 띠 위 글자 (보이는 구간: 왼쪽 330~440, 오른쪽 860~1015)
put(T('급여 이체', { w: 'SemiBold', size: 17, color: 'navy', ls: -1, name: '띠 급여 이체' }), 340, TOPY - 11);
put(T('사장님 대출', { w: 'SemiBold', size: 17, color: 'navy', ls: -1, name: '띠 사장님 대출' }), 336, BOTY - 11);
put(T('월급과\n모국어 명세서', { w: 'SemiBold', size: 15, color: 'navy', ls: -1, lh: 19, name: '띠 월급 명세서' }), 880, TOPY - 19);
put(T('월급 통장,\n고향 송금(제안)', { w: 'SemiBold', size: 15, color: 'navy', ls: -1, lh: 19, name: '띠 통장 송금' }), 880, BOTY - 19);
// 점선 화살표: 위는 오른쪽으로, 아래는 왼쪽으로
dashArrow(318, 436, TOPY - 58);
dashArrow(868, 1004, TOPY - 58);
dashArrow(1004, 868, BOTY + 58);
dashArrow(436, 318, BOTY + 58);

// ---------- 왼쪽: 사장님 카드 ----------
{
  const card = rect('사장님 카드', 220, 440, paint('white'), 32);
  card.strokes = paint('border'); card.strokeWeight = 1; card.effects = shadow;
  put(card, 90, 340);
  const img = await cloneImg(OWNER_IMG, 210, '사장님 그림 (복제)');
  put(img, Math.round(90 + 110 - img.width / 2), 372);
  put(T('사장님', { w: 'Bold', size: 22, color: 'ink', align: 'CENTER', name: '사장님 이름' }), 0, 600);
  nodes[nodes.length - 1].x = Math.round(200 - nodes[nodes.length - 1].width / 2);
  const d = T('외국인 직원을 둔\n개인사업자', { size: 15, color: 'gray600', lh: 21, align: 'CENTER', ls: -0.5, name: '사장님 설명' });
  put(d, 0, 636); d.x = Math.round(200 - d.width / 2);
  const down = T('↓', { w: 'Bold', size: 22, color: 'blue', name: '사장님 화살표' }); put(down, 0, 690); down.x = Math.round(200 - down.width / 2);
  const d2 = T('급여 통장과 대출을\n이 은행으로', { w: 'SemiBold', size: 14, color: 'blue', lh: 19, align: 'CENTER', ls: -0.5, name: '사장님 결과' });
  put(d2, 0, 722); d2.x = Math.round(200 - d2.width / 2);
}

// ---------- 오른쪽: 직원 동그란 얼굴 ----------
{
  const D = 176, cx = 1100, cy = TOPY;
  const ring = figma.createEllipse(); ring.name = '직원 동그라미'; ring.resize(D, D); ring.fills = paint('white');
  ring.strokes = raw('#DFE5FF'); ring.strokeWeight = 6; ring.effects = shadow;
  put(ring, cx - D / 2, cy - D / 2);
  const holder = figma.createFrame(); s.appendChild(holder); holder.name = '직원 얼굴 틀';
  holder.resize(D - 12, D - 12); holder.cornerRadius = 999; holder.clipsContent = true; holder.fills = [];
  holder.x = cx - (D - 12) / 2; holder.y = cy - (D - 12) / 2; nodes.push(holder);
  const img = await cloneImg(EMP_IMG, D + 30, '직원 그림 (복제)');
  holder.appendChild(img); img.x = Math.round((D - 12) / 2 - img.width / 2); img.y = 6;
  const n = T('외국인 직원', { w: 'Bold', size: 18, color: 'ink', name: '직원 이름' });
  put(n, 0, cy + D / 2 + 64); n.x = Math.round(cx - n.width / 2);
  const d = T('사업장 한 곳에 평균 4.52명', { size: 14, color: 'gray600', ls: -0.5, name: '직원 설명' });
  put(d, 0, cy + D / 2 + 90); d.x = Math.round(cx - d.width / 2);
}

// ---------- 가운데: 은행 카드 "은행이 버는 곳" ----------
const CX0 = 440, CW = 420, CY0 = 268, CH = 600;
{
  const card = rect('은행 카드', CW, CH, paint('white'), 24);
  card.strokes = paint('border'); card.strokeWeight = 1; card.effects = shadow;
  put(card, CX0, CY0);
  const lab = T('카카오뱅크, 케이뱅크 앱 안의 페이체크', { w: 'Bold', size: 16, color: 'blue', ls: -0.5, name: '은행 카드 머리' });
  put(lab, CX0 + 24, CY0 + 22);
  put(T('은행이 버는 곳', { w: 'Bold', size: 24, color: 'ink', name: '은행 카드 제목' }), CX0 + 24, CY0 + 46);
  put(T('사업장 1곳, 1년 (카카오뱅크 기준)', { size: 13, color: 'gray600', ls: 0, name: '은행 카드 기준' }), CX0 + 24, CY0 + 80);
  const rows = [
    { b: '1', key: 'blue', name: '사장님 대출', f: '평균 대출 237만 원 × (NIM 2.15% − 떼일 돈 1.40%)', amt: '+17,816원', amtC: 'blue' },
    { b: '2', key: 'blue500', name: '월급 통장 예치', f: '평균 잔액 52만 원 × (조달 1.88% − 통장 0.1%)', amt: '+9,314원', amtC: 'blue' },
    { b: '3', key: 'red', name: '알림톡과 기계 번역', f: '직원 4.52명 × 1명당 476원', amt: '−2,153원', amtC: 'red' },
    { b: '제안', key: 'border', name: '외국인 직원 송금', f: '제휴 몫 0.1%부터 상위 5개국 직접 경로까지', amt: '1.5만~10만 원', amtC: 'gray600', note: '본전 계산에서 뺌' },
    { b: '+', key: 'border', name: '외국인 직원이라는 새 고객', f: '나중의 예금, 카드, 대출', amt: '계산 안 함', amtC: 'gray400' },
  ];
  rows.forEach((r, i) => {
    const y = CY0 + 118 + i * 94;
    if (i > 0) put(rect('구분선', CW - 48, 1, paint('border')), CX0 + 24, y - 10);
    const bd = badge(r.b, r.key, 24); put(bd, CX0 + 24, y + 2);
    put(T(r.name, { w: 'SemiBold', size: 17, color: i >= 3 ? 'gray600' : 'ink', ls: -1, name: '갈래 ' + r.name }), CX0 + 24 + bd.width + 8, y + 2);
    const a = T(r.amt, { w: 'Bold', size: i >= 3 ? 15 : 20, color: r.amtC, ls: -1, name: '금액 ' + r.name });
    put(a, 0, y + (i >= 3 ? 4 : 0)); a.x = Math.round(CX0 + CW - 24 - a.width);
    put(T(r.f, { size: 12, color: 'gray600', ls: -0.5, name: '식 ' + r.name }), CX0 + 24, y + 34);
    if (r.note) {
      const nt = T(r.note, { w: 'SemiBold', size: 12, color: 'gray400', ls: 0, name: '갈래 메모' });
      put(nt, 0, y + 56); nt.x = Math.round(CX0 + CW - 24 - nt.width);
    }
  });
}

// ---------- 오른쪽: 본전 세로 계산 ----------
{
  const X0 = 1270, X1 = 1790;
  put(T('얼마나 들어오면 본전인가', { w: 'Bold', size: 24, color: 'ink', name: '계산 제목' }), X0, 268);
  put(T('사업장 1곳이 1년에 남기는 돈 (카카오뱅크)', { size: 14, color: 'gray600', ls: 0, name: '계산 기준' }), X0, 302);
  const lines = [
    ['1', 'blue', '사장님 대출', '+17,816원', 'blue'],
    ['2', 'blue500', '월급 통장 예치', '+9,314원', 'blue'],
    ['3', 'red', '알림톡과 번역', '−2,153원', 'red'],
  ];
  lines.forEach(([b, key, name, amt, ac], i) => {
    const y = 344 + i * 52;
    const bd = badge(b, key, 26); put(bd, X0, y + 4);
    put(T(name, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '계산 ' + name }), X0 + 38, y + 6);
    const a = T(amt, { w: 'Bold', size: 30, color: ac, ls: -1.5, name: '계산 금액 ' + name });
    put(a, 0, y - 2); a.x = Math.round(X1 - a.width);
  });
  put(rect('합계 선', X1 - X0, 2.5, paint('ink')), X0, 506);
  const sum = T('24,976원', { w: 'Bold', size: 46, color: 'ink', ls: -2, name: '계산 합계' });
  put(sum, 0, 516); sum.x = Math.round(X1 - sum.width);
  put(T('=', { w: 'Bold', size: 40, color: 'gray400', name: '계산 같음 1' }), X0, 520);
  put(T('사업장 1곳, 1년', { size: 14, color: 'gray600', ls: 0, name: '합계 설명' }), X0 + 38, 540);
  // 흐름 화살표
  const arr = T('↓  유지비를 이 금액으로 나누면', { w: 'SemiBold', size: 16, color: 'blue500', ls: -0.5, name: '계산 흐름' });
  put(arr, X0, 596);
  const div = T('연 유지비 2,316만 원  ÷  24,976원', { w: 'Medium', size: 20, color: 'ink', ls: -1, name: '나눗셈' });
  put(div, X0, 636);
  const res = T('927곳', { w: 'Bold', size: 96, color: 'blue', ls: -3, name: '본전 곳 수' });
  put(res, 0, 668); res.x = Math.round(X1 - res.width);
  put(T('=', { w: 'Bold', size: 56, color: 'gray400', name: '계산 같음 2' }), X0, 700);
  const pct = T('고용허가제 사업장 63,422곳의 1.5%면\n카카오뱅크는 본전', { w: 'SemiBold', size: 18, color: 'ink', lh: 26, align: 'RIGHT', ls: -1, name: '본전 의미' });
  put(pct, 0, 790); pct.x = Math.round(X1 - pct.width);
  // 케이뱅크, 송금(제안)
  const chip = figma.createFrame(); s.appendChild(chip); chip.name = '케이뱅크 칩';
  chip.layoutMode = 'HORIZONTAL'; chip.primaryAxisSizingMode = 'AUTO'; chip.counterAxisSizingMode = 'AUTO'; chip.counterAxisAlignItems = 'CENTER';
  chip.itemSpacing = 8; chip.paddingLeft = chip.paddingRight = 16; chip.paddingTop = chip.paddingBottom = 9; chip.cornerRadius = 999; chip.fills = paint('blue50');
  chip.appendChild(T('케이뱅크는', { w: 'Medium', size: 15, color: 'gray600', ls: 0 }));
  chip.appendChild(T('1,130곳 (1.8%)', { w: 'Bold', size: 17, color: 'blue', ls: 0 }));
  put(chip, 0, 858); chip.x = Math.round(X1 - chip.width);
  const sug = T('송금 직접 경로를 열면 250곳이면 본전 (저희 제안)', { w: 'Medium', size: 14, color: 'gray600', ls: -0.5, name: '송금 제안' });
  put(sug, 0, 910); sug.x = Math.round(X1 - sug.width);
}

// ---------- 출처 ----------
put(T('계산과 입력값 출처: 부록 A2~A5 (카카오뱅크와 케이뱅크 공시, 고용행정통계 2026년 3분기, 정부 SW사업 대가 기준). 항목은 반올림해 더하면 1~2원 차이가 납니다.', { size: 12, color: 'gray400', ls: 0, name: '출처' }), 162, 1040);

const grp = figma.group(nodes, s);
grp.name = GROUP;
const sbb = s.absoluteBoundingBox;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
return { slide: s.id, pos, group: grp.id, count: nodes.length };
