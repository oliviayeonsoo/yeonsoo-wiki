// [브리지 작업] IR 덱 4페이지: 홍대, 명동, 강남 카드를 숨기고 그 자리(오른쪽 열)에 차트 카드 2개를 넣는다.
// 3페이지(체류외국인 그래프)와 따로 만든 'IR 배경 데이터' 장은 지우지 않고 '건너뛰기'로 돌린다.
// 실행: ~/Downloads/hp_plugin/jobs/<번호>_ir_04b.js 로 복사 (브리지 창이 IR 덱에 열려 있어야 함)
// 카드 모양은 원래 말풍선 카드(bezel shell + 흰 안쪽 판)를 그대로 따른다. 색은 '2bank 컬러' 변수에 묶는다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE3 = '2295:198', SLIDE4 = '2162:628', SRC4_GROUP = 'IR 배경 부제와 출처', NEW_SLIDE = 'IR 배경 데이터';
const GROUP = 'IR 배경 차트 카드';
// 홍대, 명동, 강남 카드와 점선, 점
const CARD_IDS = ['2162:631', '2162:632', '2162:635', '2162:636', '2162:637', '2162:638', '2162:639', '2162:640',
  '2162:641', '2162:642', '2162:647', '2162:648', '2162:649', '2162:650', '2162:651', '2162:652',
  '2162:653', '2162:654', '2162:657', '2162:658', '2162:659', '2162:660', '2162:661', '2162:662'];

const F = 'Pretendard';
await Promise.all(['Regular', 'Medium', 'SemiBold', 'Bold'].map((s) => figma.loadFontAsync({ family: F, style: s })));

const C = {
  blue: ['#0114A7', '브랜드/blue-700'], yellow: ['#FFE300', '브랜드/yellow-400'], blue200: ['#C7D0FF', '블루/blue-200'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'], white: ['#FFFFFF', '뉴트럴/white'],
  black: ['#000000', null],
};
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const bank = cols.find((c) => c.name === '2bank 컬러');
const V = {};
if (bank) for (const id of bank.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const rgba = (h, a) => Object.assign(rgb(h), { a });
function paint(key, opacity) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  if (opacity != null) p = Object.assign({}, p, { opacity }); // 묶은 뒤에 투명도를 다시 준다
  return [p];
}
function T(s, o = {}) {
  const t = figma.createText();
  t.fontName = { family: F, style: o.w || 'Regular' };
  t.characters = s;
  t.fontSize = o.size || 14;
  t.fills = paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || s.slice(0, 24);
  return t;
}
function rect(name, w, h, key, opacity) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = paint(key, opacity); return r; }
function ellipse(name, d, key, opacity) { const e = figma.createEllipse(); e.name = name; e.resize(d, d); e.fills = paint(key, opacity); return e; }
function colorRange(t, word, key) { const i = t.characters.indexOf(word); if (i >= 0) t.setRangeFills(i, i + word.length, paint(key)); }

const s4 = await figma.getNodeByIdAsync(SLIDE4);
if (!s4 || s4.type !== 'SLIDE') throw new Error('4페이지를 찾지 못함');
for (const ch of s4.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }
let hidden = 0;
for (const id of CARD_IDS) { const n = await figma.getNodeByIdAsync(id); if (n && n.parent && n.parent.id === SLIDE4) { n.visible = false; hidden++; } }

const nodes = [];
const put = (n, x, y) => { s4.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
// 원래 카드와 같은 모양: 바깥 껍데기(검정 3%, 테두리 5%) + 흰 안쪽 판(그림자)
function card(name, x, y, w, h) {
  const shell = rect(name + ' 껍데기', w, h, 'black', 0.03);
  shell.cornerRadius = 30;
  shell.strokes = [{ type: 'SOLID', color: rgb('#000000'), opacity: 0.05 }];
  shell.strokeWeight = 0.84;
  put(shell, x, y);
  const inner = rect(name + ' 판', w - 13.4, h - 13.4, 'white');
  inner.cornerRadius = 23.4;
  inner.effects = [
    { type: 'DROP_SHADOW', color: { r: 0.02, g: 0.05, b: 0.3, a: 0.06 }, offset: { x: 0, y: 20 }, radius: 50, spread: 0, visible: true, blendMode: 'NORMAL' },
    { type: 'INNER_SHADOW', color: { r: 1, g: 1, b: 1, a: 0.9 }, offset: { x: 0, y: 0.84 }, radius: 0.84, spread: 0, visible: true, blendMode: 'NORMAL' },
  ];
  put(inner, x + 6.7, y + 6.7);
}

// ---------- 카드 1: 사업체 종사자 규모별 외국인 취업자 ----------
const CX = 1390, CW = 490, A_Y = 262, A_H = 372;
const x0 = CX + 32, x1 = CX + CW - 32;
card('카드 규모별', CX, A_Y, CW, A_H);
{
  const t = T('30인 미만 사업장에서 일하는 외국인 68%', { w: 'SemiBold', size: 19, name: '카드1 제목' });
  colorRange(t, '68%', 'blue');
  put(t, x0, A_Y + 32);
  put(T('사업체 종사자 규모별 외국인 취업자 (천 명)', { size: 13, color: 'gray600', ls: 0, name: '카드1 설명' }), x0, A_Y + 62);
  const BA = A_Y + A_H - 64;
  const yA = (v) => BA - (v / 300) * 186;
  const firm = [
    { k: '4명 이하', a: 221, b: 264, pct: '+19.5%', small: true },
    { k: '5~9명', a: 164, b: 198, pct: '+20.7%', small: true },
    { k: '10~29명', a: 261, b: 295, pct: '+13.0%', small: true },
    { k: '30~49명', a: 93, b: 119, pct: '+28.0%', small: false },
    { k: '50~299명', a: 244, b: 207, pct: '−15.2%', small: false },
    { k: '300명 이상', a: 28, b: 28, pct: '0.0%', small: false },
  ];
  for (const v of [100, 200, 300]) put(rect('격자', x1 - x0, 1, 'border'), x0, Math.round(yA(v)));
  put(rect('바닥선', x1 - x0, 1.2, 'line'), x0, BA);
  const GW = (x1 - x0) / firm.length, BW = 22, BG = 4;
  firm.forEach((d, i) => {
    const gx = x0 + GW * i + (GW - (BW * 2 + BG)) / 2;
    const ha = BA - yA(d.a), hb = BA - yA(d.b);
    put(rect('2024.5 ' + d.k, BW, ha, d.small ? 'blue200' : 'line'), gx, BA - ha);
    const bb = put(rect('2025.5 ' + d.k, BW, hb, d.small ? 'blue' : 'gray400'), gx + BW + BG, BA - hb);
    const pl = T(d.pct, { w: d.small ? 'Bold' : 'Medium', size: 13, color: d.small ? 'blue' : 'gray600', ls: 0, name: '증감 ' + d.k });
    put(pl, 0, bb.y - 20); pl.x = Math.round(bb.x + BW / 2 - pl.width / 2);
    const kl = T(d.k, { w: d.small ? 'SemiBold' : 'Regular', size: 12, color: d.small ? 'ink' : 'gray600', ls: 0, name: '규모 ' + d.k });
    put(kl, 0, BA + 8); kl.x = Math.round(x0 + GW * i + GW / 2 - kl.width / 2);
  });
  // 범례 (왼쪽에서 2024.5 → 2025.5)
  let lx = x1;
  for (const [label, key] of [['2025.5', 'blue'], ['2024.5', 'blue200']]) {
    const t2 = T(label, { w: 'Medium', size: 12, color: 'gray600', ls: 0, name: '범례 ' + label });
    lx -= t2.width; put(t2, lx, BA + 32);
    lx -= 16; put(rect('범례 칸 ' + label, 10, 10, key), lx, BA + 35);
    lx -= 18;
  }
}

// ---------- 카드 2: E-9 체류자 월별 ----------
const B_Y = A_Y + A_H + 18, B_H = 330;
card('카드 E-9', CX, B_Y, CW, B_H);
{
  const t = T('E-9 근로자 21.8만 → 35.1만 명', { w: 'SemiBold', size: 19, name: '카드2 제목' });
  colorRange(t, '35.1만', 'blue');
  put(t, x0, B_Y + 32);
  put(T('법무부 E-9 체류자, 2022.1~2026.10 월별', { size: 13, color: 'gray600', ls: 0, name: '카드2 설명' }), x0, B_Y + 62);
  const E9 = [218.2, 219.1, 220.8, 221.5, 223.4, 225.5, 229.8, 237.3, 245.5, 253.1, 261.8, 268.4, 266.6, 269.9, 277.5, 278.4, 285.7, 292.8, 297.7, 302.1, 305.9, 306.9, 303.1, 310.8, 317.6, 320.6, 325.5, 326.6, 326.0, 326.9, 329.9, 334.4, 334.8, 334.8, 336.9, 337.3, 336.3, 337.5, 338.5, 337.2, 339.8, 341.5, 341.7, 343.0, 342.2, 343.6, 344.2, 344.4, 348.1, 348.2, 347.9, 347.7, 350.1, 349.0, 350.4, 350.4, 349.7, 350.9];
  const BB = B_Y + B_H - 56;
  const yB = (v) => BB - (v / 400) * 170; // 0부터 시작
  const LX1 = x1 - 36;
  const xB = (i) => x0 + (i / (E9.length - 1)) * (LX1 - x0);
  for (const v of [100, 200, 300, 400]) put(rect('격자', x1 - x0, 1, 'border'), x0, Math.round(yB(v)));
  put(rect('바닥선', x1 - x0, 1.2, 'line'), x0, BB);
  const last = { x: xB(E9.length - 1), y: yB(E9[E9.length - 1]) };
  const first = { x: xB(0), y: yB(E9[0]) };
  for (const [r, a] of [[30, 0.18], [20, 0.32], [11, 0.6]]) put(ellipse('빛 번짐', r * 2, 'yellow', a), last.x - r, last.y - r);
  const ox = x0, oy = Math.min(...E9.map(yB));
  const linePath = 'M ' + E9.map((v, i) => `${(xB(i) - ox).toFixed(1)} ${(yB(v) - oy).toFixed(1)}`).join(' L ');
  const area = figma.createVector();
  area.name = '면 E-9';
  area.vectorPaths = [{ windingRule: 'NONZERO', data: `${linePath} L ${(LX1 - ox).toFixed(1)} ${(BB - oy).toFixed(1)} L 0 ${(BB - oy).toFixed(1)} Z` }];
  area.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [{ position: 0, color: rgba('#0114A7', 0.16) }, { position: 1, color: rgba('#0114A7', 0) }] }];
  area.strokes = [];
  put(area, ox, oy);
  const ln = figma.createVector();
  ln.name = '선 E-9';
  ln.vectorPaths = [{ windingRule: 'NONE', data: linePath }];
  ln.fills = []; ln.strokes = paint('blue'); ln.strokeWeight = 3; ln.strokeCap = 'ROUND'; ln.strokeJoin = 'ROUND';
  put(ln, ox, oy);
  for (const p of [first, last]) { const dot = ellipse('점', 12, 'white'); dot.strokes = paint('blue'); dot.strokeWeight = 3; put(dot, p.x - 6, p.y - 6); }
  put(T('21.8만', { w: 'SemiBold', size: 13, color: 'ink', ls: 0, name: '첫 값' }), first.x, first.y - 24);
  const b = T('35.1만', { w: 'Bold', size: 20, color: 'blue', ls: -1, name: '마지막 값' });
  put(b, 0, last.y - 40); b.x = Math.round(last.x - b.width / 2);
  put(T('2022.1', { w: 'Medium', size: 12, color: 'gray400', ls: 0, name: '시작 시점' }), x0, BB + 8);
  const y2 = T('2026.10', { w: 'Bold', size: 12, color: 'ink', ls: 0, name: '끝 시점' });
  put(y2, 0, BB + 8); y2.x = Math.round(last.x - y2.width / 2);
}

const g = figma.group(nodes, s4);
g.name = GROUP;

// ---------- 출처 줄 고치기 (상권, 의료관광 출처는 빠지고 법무부 출처가 들어감) ----------
const srcGroup = s4.children.find((c) => c.name === SRC4_GROUP);
const src = srcGroup && srcGroup.findOne((n) => n.type === 'TEXT' && n.name === '출처');
if (src) src.characters = '자료: 국가데이터처 2025 이민자체류실태 및 고용조사(사업체 종사자 규모별 외국인 취업자), 법무부 단순기능인력 체류외국인 현황(공공데이터포털 15100031), 정책브리핑(2024.7 음식점업 E-9 확대), 경향신문(2025.5 홀서빙 허용)';

// ---------- 3페이지와 'IR 배경 데이터' 장은 건너뛰기 (지우지 않음) ----------
const grid = figma.getSlideGrid().flat();
const s3 = await figma.getNodeByIdAsync(SLIDE3);
if (s3) s3.isSkippedSlide = true;
// 장 이름은 Figma가 순서 번호로 바꿔 버릴 수 있어, 이름 대신 차트 그룹이 들어 있는 장을 찾는다
const s5 = grid.find((s) => s.name.startsWith(NEW_SLIDE) || s.children.some((c) => c.name === 'IR 배경 데이터 차트'));
if (s5) s5.isSkippedSlide = true;

return { group: g.id, nodes: nodes.length, hiddenCards: hidden, srcUpdated: !!src, skipped: [s3 && s3.id, s5 && s5.id] };
