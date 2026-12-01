// [브리지 작업] IR 경쟁 우위 장(6049:1298) 카드 안 내용만 다시 그리기 (2026.12.1)
// 사용자가 제목, 배경, 아래 문장, 카드 위치를 직접 손봤다. 그건 건드리지 않는다.
// 카드(흰 사각형 3개)와 스티커 꼬리표도 그대로 둔다. 카드 안 내용만 숨기고(지우지 않음) 새 그룹으로 다시 그린다.
// 바꾸는 것: 글씨를 키우고(본문 17~21, 숫자 32), 카드마다 그림 하나로 읽히게.
//   카드1: 원 대신 막대 + '토스 수준' 점선 (2.4배가 눈에 보이게)
//   카드2: 토스 줄(한 명씩) vs 두 은행 줄(사장님 1명 → 직원 4명) 비교, 아래 큰 문장
//   카드3: 빈자리 4개를 연회색 줄 상자에 담고 빨간 ✕ 배지
// 숫자는 이전 작업(ir-09-competition.job.js)과 같다. 새 숫자 없음.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6049:1298', GROUP = 'IR 경쟁 우위 카드 내용';
const OWNER_IMG = '4018:58', EMP_IMG = '4018:59', ASK_IMG = '4028:100';
const OLD = ['6049:1458', '6049:1459', '6049:1460', '6049:1461', '6049:1462', '6049:1463', '6049:1464', '6049:1465', '6049:1466', '6049:1467', '6049:1468', '6049:1470',
  '6049:1473', '6049:1474', '6049:1475', '6049:1476', '6049:1477', '6049:1478', '6049:1479', '6049:1480', '6049:1481', '6049:1482', '6049:1483', '6049:1484', '6049:1485', '6049:1486',
  '6049:1489', '6049:1490', '6049:1491', '6049:1492', '6049:1493', '6049:1494', '6049:1495', '6049:1496', '6049:1497', '6049:1498', '6049:1499', '6049:1500', '6049:1501', '6049:1502', '6049:1503', '6049:1504', '6049:1505'];

const s = await figma.getNodeByIdAsync(SLIDE);
if (!s || s.type !== 'SLIDE') throw new Error('경쟁 우위 장을 찾지 못함');
const cards = ['카드 1', '카드 2', '카드 3'].map((n) => s.children.find((c) => c.name === n && c.type === 'RECTANGLE'));
if (cards.some((c) => !c)) throw new Error('카드 사각형을 찾지 못함');

const F = 'Pretendard';
await Promise.all(['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })));
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'],
  white: ['#FFFFFF', null], red: ['#E5484D', '상태/red-500'],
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
const raw = (hex, opacity) => [{ type: 'SOLID', color: rgb(hex), opacity: opacity == null ? 1 : opacity }];
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 18;
  t.fills = o.rawFill || paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || str.slice(0, 24);
  return t;
}
function colorRange(t, word, key) { const i = t.characters.indexOf(word); if (i >= 0) t.setRangeFills(i, i + word.length, paint(key)); }

// 다시 실행하면 이전 결과는 숨긴다
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }
// 기존 카드 안 내용은 지우지 않고 숨긴다
let hidden = 0;
for (const id of OLD) { const n = await figma.getNodeByIdAsync(id); if (n && n.parent && n.parent.id === SLIDE && n.visible) { n.visible = false; hidden++; } }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function chip(txt, bg, fg, size, x, y, name) {
  const f = figma.createFrame(); s.appendChild(f); f.name = name || '칩 ' + txt;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 14; f.paddingTop = f.paddingBottom = 7; f.cornerRadius = 999; f.fills = paint(bg);
  f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  f.x = x; f.y = y; nodes.push(f); return f;
}
async function cloneImg(id, h, name) {
  const src = await figma.getNodeByIdAsync(id);
  if (!src) throw new Error('그림을 찾지 못함: ' + id);
  const c = src.clone(); c.visible = true; c.resize(c.width * h / c.height, h); c.name = name; return c;
}

// 카드 범위 (사용자가 옮긴 현재 위치를 읽어서 쓴다)
const K = cards.map((c) => ({ x: c.x, y: c.y, w: c.width, h: c.height, cx: c.x + c.width / 2 }));
const PAD = 36;

// ---------- 카드 1: 사장님 쪽 힘 (막대 + 토스 수준 점선) ----------
{
  const k = K[0];
  center(put(T('개인사업자 대출 잔액', { w: 'Bold', size: 22, name: '카드1 제목' }), 0, k.y + 40), k.cx);
  center(put(T('2026년 6월 말', { w: 'Medium', size: 17, color: 'gray600', ls: 0, name: '카드1 기준' }), 0, k.y + 72), k.cx);
  const items = [['토스뱅크', 1.34, false], ['케이뱅크', 3.30, true], ['카카오뱅크', 3.69, true]];
  const BW = 116, GAP = 44, HMAX = 210, base = k.y + 370;
  const x0 = k.cx - (BW * 3 + GAP * 2) / 2;
  items.forEach(([name, v, ours], j) => {
    const h = HMAX * v / 3.69, x = x0 + j * (BW + GAP), cx = x + BW / 2;
    put(rect('막대 ' + name, BW, h, ours ? paint('blue') : raw('#D9DEEA'), 0), x, base - h).topLeftRadius = 12;
    nodes[nodes.length - 1].topRightRadius = 12;
    const n = T(v.toFixed(2).replace(/0$/, '') + '조', { w: 'Bold', size: 32, color: ours ? 'blue' : 'gray400', ls: -1.5, name: '잔액 ' + name });
    put(n, 0, base - h - 46); center(n, cx);
    const l = T(name, { w: ours ? 'Bold' : 'Medium', size: 19, color: ours ? 'ink' : 'gray600', ls: -0.5, name: '은행 ' + name });
    put(l, 0, base + 12); center(l, cx);
  });
  // 바닥선
  put(rect('카드1 바닥선', BW * 3 + GAP * 2 + 24, 2, paint('line')), x0 - 12, base);
  // 토스 수준 점선 (케이, 카카오 막대를 가로지름)
  const tossY = base - HMAX * 1.34 / 3.69;
  const ln = figma.createLine(); ln.name = '토스 수준 점선';
  ln.resize(BW * 2 + GAP + 24, 0); ln.strokes = paint('yellow'); ln.strokeWeight = 3; ln.dashPattern = [8, 6];
  put(ln, x0 + BW + GAP - 12, tossY);
  const tl = T('토스 수준', { w: 'Bold', size: 15, color: 'ink', ls: 0, name: '토스 수준 글' });
  const tlb = figma.createFrame(); s.appendChild(tlb); tlb.name = '토스 수준 꼬리표';
  tlb.layoutMode = 'HORIZONTAL'; tlb.primaryAxisSizingMode = 'AUTO'; tlb.counterAxisSizingMode = 'AUTO';
  tlb.paddingLeft = tlb.paddingRight = 8; tlb.paddingTop = tlb.paddingBottom = 3; tlb.cornerRadius = 6; tlb.fills = paint('yellow');
  tlb.appendChild(tl); tlb.x = x0 + BW * 3 + GAP * 2 - 70; tlb.y = tossY - 34; nodes.push(tlb);
  // 아래: 강조 한 줄 + 보조
  const big = T('두 은행 모두 토스의 2.4배가 넘어요', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '카드1 강조' });
  colorRange(big, '2.4배', 'blue');
  center(put(big, 0, k.y + 418), k.cx);
  center(put(T('토스는 2년 전 1위(1.63조)에서 지금 3위', { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '카드1 보조' }), 0, k.y + 454), k.cx);
}

// ---------- 카드 2: 데려오는 방식 ----------
{
  const k = K[1], L = k.x + PAD, R = k.x + k.w - PAD;
  // 토스 줄
  chip('토스', 'border', 'gray600', 17, L, k.y + 60, '칩 토스');
  const ask = await cloneImg(ASK_IMG, 92, '토스 줄 그림 (복제)'); put(ask, L + 92, k.y + 38);
  put(T('외국인을 한 명씩', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '토스 줄 큰 글' }), L + 200, k.y + 42);
  put(T('광고, 송금 이벤트, 라운지로 모음', { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '토스 줄 설명' }), L + 200, k.y + 74);
  put(T('외국인 가입자 46만 (2025 상반기)', { size: 15, color: 'gray400', ls: 0, name: '토스 줄 숫자' }), L + 200, k.y + 100);
  put(rect('카드2 구분선', R - L, 1, paint('border')), L, k.y + 152);
  // 두 은행 줄: 연한 파랑 바탕에 사장님 → 직원 4명
  put(rect('두 은행 줄 바탕', R - L, 196, paint('blue50'), 20), L, k.y + 172);
  chip('두 은행 + 페이체크', 'blue', 'white', 17, L + 18, k.y + 188, '칩 두 은행');
  const owner = await cloneImg(OWNER_IMG, 108, '사장님 그림 (복제)'); put(owner, L + 34, k.y + 230);
  const owX = L + 34 + owner.width;
  put(T('사장님 1명', { w: 'Bold', size: 16, color: 'blue', ls: 0, name: '사장님 글' }), L + 34, k.y + 342);
  center(put(T('→', { w: 'Bold', size: 40, color: 'blue', name: '두 은행 줄 화살표' }), 0, k.y + 258), owX + 34);
  const EX = owX + 70;
  for (let j = 0; j < 4; j++) {
    const e = await cloneImg(EMP_IMG, 56, '직원 그림 (복제) ' + (j + 1));
    put(e, EX + (j % 2) * 72, k.y + 226 + Math.floor(j / 2) * 58);
  }
  put(T('외국인 직원 평균 4.52명', { w: 'Bold', size: 16, color: 'blue', ls: 0, name: '직원 글' }), EX, k.y + 342);
  // 아래 큰 문장
  const big = T('사장님 1명이 직원 4.52명을', { w: 'Bold', size: 26, color: 'ink', ls: -1, name: '카드2 큰 글' });
  colorRange(big, '4.52명', 'blue');
  center(put(big, 0, k.y + 392), k.cx);
  center(put(T('매달 월급날마다 함께 데려와요', { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, name: '카드2 작은 글' }), 0, k.y + 430), k.cx);
  center(put(T('고용허가제 사업장 한 곳당 E-9 평균 (고용행정통계 2026년 3분기)', { size: 13, color: 'gray400', ls: 0, name: '카드2 출처' }), 0, k.y + 470), k.cx);
}

// ---------- 카드 3: 토스의 빈자리 ----------
{
  const k = K[2], L = k.x + PAD, W = k.w - PAD * 2;
  center(put(T('월급이 시작되는 곳은 비어 있어요', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '카드3 제목' }), 0, k.y + 40), k.cx);
  const rows = [
    ['사장님 급여명세서 (2021)', '직접 입력 방식, 이체 연동과 다국어 소식 없음'],
    ['외국인 무담보 대출', '하지 않음 (2022 발표)'],
    ['네팔, 캄보디아, 미얀마 송금', '공개 자료에서 확인 안 됨 (E-9 상위 국가)'],
    ['개인사업자 통장', '2026년 1월에야 출시'],
  ];
  const RH = 86, RG = 12, Y0 = k.y + 90;
  rows.forEach(([title, desc], j) => {
    const y = Y0 + j * (RH + RG);
    put(rect('빈자리 줄 ' + (j + 1), W, RH, raw('#F3F5FA'), 16), L, y);
    const b = figma.createEllipse(); b.name = '✕ 배지'; b.resize(36, 36); b.fills = paint('red');
    put(b, L + 20, y + (RH - 36) / 2);
    const x = T('✕', { w: 'Bold', size: 18, color: 'white', ls: 0, name: '✕' });
    put(x, 0, y + (RH - x.height) / 2); center(x, L + 38);
    put(T(title, { w: 'Bold', size: 21, color: 'ink', ls: -1, name: '빈자리 ' + title }), L + 72, y + 14);
    put(T(desc, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '빈자리 설명 ' + title }), L + 72, y + 47);
  });
}

const grp = figma.group(nodes, s);
grp.name = GROUP;
// 글이 카드 밖으로 나갔는지 확인
const out = [];
for (const n of nodes) {
  const ci = K.findIndex((k) => n.x >= k.x - 1 && n.x < k.x + k.w);
  const k = K[ci];
  if (!k || n.x + n.width > k.x + k.w - 12 || n.y + n.height > k.y + k.h - 8) out.push([n.name, Math.round(n.x), Math.round(n.y), Math.round(n.width), Math.round(n.height)]);
}
return { group: grp.id, hidden, count: nodes.length, cards: K.map((k) => [k.x, k.y, k.w, k.h]), outside: out };
