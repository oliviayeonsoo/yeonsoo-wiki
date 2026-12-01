// [브리지 작업] IR 덱 '직원이 한 명이라도 있으면…' 장(2159:406, 쪽번호 05)을 레퍼런스처럼 바꾼다
// (2026.12.1, 사용자 레퍼런스: 카드 2개 + 차트 + 아래 캡션 + 카드 뒤에서 내다보는 캐릭터)
// - 제목과 부제는 글, 위치, 형식 모두 그대로 둔다 (사용자 요청).
// - 달력, 타임라인, 말풍선, 지난번 숫자 줄 등 기존 요소는 지우지 않고 숨긴다. 쪽번호는 그대로.
// - 체불 리스크 장(1:355)은 건드리지 않는다 (건너뛰기 상태 유지).
// - 카드 1 (직원 쪽): 체류자격별 한국어 읽기 '잘함' 비율 (2025 이민자체류실태 및 고용조사, 저장소 demand_by_visa.csv)
// - 카드 2 (사장님 쪽): 중기중앙회 2026 외국인력 고용 관련 종합애로 실태조사 (1,204곳, 복수 응답, 2026.11.16 발표)
//   https://www.sidae.com/article/2026111614003314441
// - 캐릭터: 이 장의 직원(04_B1_employee_question)과 사장님(image 24) 그림을 복제해 카드 뒤에서 내다보게 둔다. 원본은 숨김.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const S6 = '2159:406', TITLE = '2165:1020', SUB = '2165:1021', PAGE_NO = '2295:340';
const EMP_IMG = '4028:100', OWNER_IMG = '2159:460';
const GROUP = 'IR 리서치 카드';

const s6 = await figma.getNodeByIdAsync(S6);
const title = await figma.getNodeByIdAsync(TITLE);
const sub = await figma.getNodeByIdAsync(SUB);
if (!s6 || s6.type !== 'SLIDE' || !title || title.parent.id !== S6 || !title.characters.startsWith('직원이 한 명이라도 있으면') || !sub || sub.parent.id !== S6) throw new Error('"직원이 한 명이라도 있으면…" 장의 제목/부제를 찾지 못함');

const F = 'Pretendard';
await Promise.all(['Regular', 'Medium', 'SemiBold', 'Bold'].map((s) => figma.loadFontAsync({ family: F, style: s })));
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow50: ['#FFF7CC', '옐로/yellow-50'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'],
  white: ['#FFFFFF', '뉴트럴/white'],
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
function T(s, o = {}) {
  const t = figma.createText();
  t.fontName = { family: F, style: o.w || 'Regular' };
  t.characters = s;
  t.fontSize = o.size || 15;
  t.fills = paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || s.slice(0, 24);
  return t;
}
function rect(name, w, h, key, opacity) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = paint(key, opacity); return r; }
function colorRange(t, word, key, style) {
  const i = t.characters.indexOf(word);
  if (i < 0) return;
  t.setRangeFills(i, i + word.length, paint(key));
  if (style) t.setRangeFontName(i, i + word.length, { family: F, style });
}
async function setText(node, s) {
  await Promise.all(node.getStyledTextSegments(['fontName']).map((g) => figma.loadFontAsync(g.fontName)));
  const before = node.characters;
  node.characters = s;
  return before;
}

// ---------- 기존 요소 숨기기 (제목, 부제, 쪽번호만 남김) ----------
const keep = new Set([TITLE, SUB, PAGE_NO]);
for (const ch of s6.children) {
  if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; continue; }
  if (!keep.has(ch.id)) ch.visible = false;
}

const nodes = [];
const put = (n, x, y) => { s6.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };

// ---------- 카드 자리 ----------
const CY = 360, CH = 480, CW = 760;
const A = { x: 162 }, B = { x: 998 };

// 캐릭터 먼저 (카드 뒤에서 위로 내다보게)
async function peek(srcId, h, x, y, name) {
  const src = await figma.getNodeByIdAsync(srcId);
  if (!src) return null;
  const c = src.clone();
  const k = h / c.height;
  c.resize(c.width * k, h);
  c.name = name;
  c.visible = true;
  put(c, x, y);
  return c;
}
await peek(EMP_IMG, 200, A.x + CW - 250, CY - 128, '직원 캐릭터 (복제)');
await peek(OWNER_IMG, 214, B.x + CW - 250, CY - 138, '사장님 캐릭터 (복제)');

function card(name, x) {
  const r = rect(name, CW, CH, 'white');
  r.cornerRadius = 32;
  r.strokes = paint('border');
  r.strokeWeight = 1;
  r.effects = [{ type: 'DROP_SHADOW', color: { r: 0.02, g: 0.05, b: 0.3, a: 0.07 }, offset: { x: 0, y: 20 }, radius: 50, spread: 0, visible: true, blendMode: 'NORMAL' }];
  put(r, x, CY);
}
card('카드 직원 쪽', A.x);
card('카드 사장님 쪽', B.x);

// ---------- 카드 1: 체류자격별 한국어 읽기 '잘함' ----------
{
  const x0 = A.x + 44, x1 = A.x + CW - 44;
  put(T('체류자격별 한국어 읽기 "잘함" 비율', { w: 'SemiBold', size: 22, name: '카드1 제목' }), x0, CY + 38);
  put(T('2025 이민자체류실태 및 고용조사 | 단위: %', { size: 14, color: 'gray400', ls: 0, name: '카드1 출처' }), x0, CY + 74);
  const data = [['E-9', 20.8], ['기타', 23.4], ['전문인력', 30.7], ['유학생', 35.8], ['결혼이민', 43.6], ['방문취업', 60.7], ['재외동포', 71.8], ['영주', 77.5]];
  const base = CY + CH - 62, scale = 3.5; // 1%p = 3.5px
  put(rect('바닥선', x1 - x0, 1.2, 'line'), x0, base);
  const slot = (x1 - x0) / data.length, bw = 40;
  data.forEach(([k, v], i) => {
    const hi = i === 0;
    const h = v * scale;
    const bx = x0 + slot * i + (slot - bw) / 2;
    const bar = rect('막대 ' + k, bw, h, hi ? 'blue' : 'line');
    bar.topLeftRadius = bar.topRightRadius = 6;
    put(bar, bx, base - h);
    const vl = T(String(v), { w: hi ? 'Bold' : 'Medium', size: hi ? 18 : 15, color: hi ? 'blue' : 'gray600', ls: 0, name: '값 ' + k });
    put(vl, 0, base - h - (hi ? 28 : 24)); vl.x = Math.round(bx + bw / 2 - vl.width / 2);
    const kl = T(k, { w: hi ? 'Bold' : 'Medium', size: 14, color: hi ? 'blue' : 'gray600', ls: 0, name: '자격 ' + k });
    put(kl, 0, base + 12); kl.x = Math.round(bx + bw / 2 - kl.width / 2);
  });
}

// ---------- 카드 2: 외국인 고용 중소기업의 가장 큰 어려움 ----------
{
  const x0 = B.x + 44, x1 = B.x + CW - 44;
  put(T('외국인 근로자를 고용하며 겪는 가장 큰 어려움', { w: 'SemiBold', size: 22, name: '카드2 제목' }), x0, CY + 38);
  put(T('중소기업중앙회 2026 실태조사 (1,204곳, 복수 응답) | 단위: %', { size: 14, color: 'gray400', ls: 0, name: '카드2 출처' }), x0, CY + 74);
  const rows = [['의사소통', 60.2], ['인건비 부담', 28.2], ['잦은 사업장 변경 요구', 26.1]];
  const LW = 190, trackX = x0 + LW, trackW = x1 - 70 - trackX;
  rows.forEach(([k, v], i) => {
    const hi = i === 0;
    const y = CY + 138 + i * 72;
    const kl = T(k, { w: hi ? 'Bold' : 'Medium', size: 17, color: hi ? 'blue' : 'gray600', ls: 0, name: '항목 ' + k });
    put(kl, x0, y + 8);
    put(rect('바탕 ' + k, trackW, 36, 'blue50'), trackX, y).cornerRadius = 8;
    put(rect('막대 ' + k, trackW * v / 100, 36, hi ? 'blue' : 'line'), trackX, y).cornerRadius = 8;
    const vl = T(String(v), { w: hi ? 'Bold' : 'Medium', size: hi ? 22 : 17, color: hi ? 'blue' : 'gray600', ls: 0, name: '값 ' + k });
    put(vl, trackX + trackW * v / 100 + 12, y + (hi ? 3 : 7));
  });
  // 보조 숫자: 작업 지시 오해
  const chip = figma.createFrame();
  s6.appendChild(chip);
  chip.name = '보조 숫자';
  chip.layoutMode = 'HORIZONTAL';
  chip.primaryAxisSizingMode = 'AUTO';
  chip.counterAxisSizingMode = 'AUTO';
  chip.itemSpacing = 10;
  chip.counterAxisAlignItems = 'CENTER';
  chip.paddingLeft = chip.paddingRight = 18;
  chip.paddingTop = chip.paddingBottom = 12;
  chip.cornerRadius = 14;
  chip.fills = paint('yellow50');
  chip.appendChild(T('작업 지시를 잘못 이해해 생산에 차질이 생긴다', { w: 'Medium', size: 16, color: 'ink', ls: 0 }));
  chip.appendChild(T('70.6%', { w: 'Bold', size: 20, color: 'blue', ls: 0 }));
  chip.appendChild(T('(지난해 63.9%)', { size: 14, color: 'gray600', ls: 0 }));
  put(chip, x0, CY + CH - 100);
}

// ---------- 카드 아래 캡션 (레퍼런스처럼 짧은 선 + 강조 문장) ----------
function caption(cardX, s, key) {
  const cx = cardX + CW / 2;
  put(rect('캡션 선', 1.5, 22, 'blue200'), cx - 0.75, CY + CH + 10);
  const t = T(s, { w: 'SemiBold', size: 22, color: 'ink', name: '캡션' });
  colorRange(t, key, 'blue', 'Bold');
  put(t, 0, CY + CH + 42); t.x = Math.round(cx - t.width / 2);
}
caption(A.x, 'E-9 근로자 5명 중 4명은 한국어 명세서를 잘 읽지 못해요', '5명 중 4명');
caption(B.x, '외국인을 고용한 중소기업 10곳 중 6곳이 의사소통을 가장 어려워해요', '10곳 중 6곳');

put(T('자료: 국가데이터처, 법무부 2025 이민자체류실태 및 고용조사(체류자격별 한국어 읽기), 중소기업중앙회 2026년 외국인력 고용 관련 종합애로 실태조사(외국인 고용 중소기업 1,204곳, 2026.11.16 발표, 복수 응답)', {
  size: 12, color: 'gray400', ls: 0, name: '출처',
}), 162, 1040);

const g = figma.group(nodes, s6);
g.name = GROUP;

const sb = s6.absoluteBoundingBox;
const bounds = nodes.filter((n) => n.type === 'TEXT' || /캐릭터|카드 |보조/.test(n.name)).map((n) => { const b = n.absoluteBoundingBox; return [n.name, Math.round(b.x - sb.x), Math.round(b.y - sb.y), Math.round(b.width), Math.round(b.height)]; });
return { group: g.id, bounds };
