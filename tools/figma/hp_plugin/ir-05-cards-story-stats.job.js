// [브리지 작업] '직원이 한 명이라도 있으면…' 장(2159:406): 카드 두 개
// (2026.12.1 사용자 요청: 왼쪽 카드에 달력과 대화, 오른쪽 카드에 통계)
// - 제목과 부제는 그대로.
// - 왼쪽 카드: 원래 달력과 대화(9/25 이체 완료 + 사장님 속마음 → 9/26 직원 "왜 덜 들어왔어요?")를 복제해 줄여 넣는다.
//   사장님(image 24)은 카드 뒤에서 위로 내다보게. 직원 그림은 대화 안에 그대로 있다.
// - 오른쪽 카드: 위에 체류자격별 한국어 읽기 '잘함'(2025 이민자체류실태 및 고용조사),
//   아래에 중기중앙회 2026 외국인력 고용 관련 종합애로 실태조사(1,204곳, 복수 응답)의 가장 큰 어려움.
// - 원본은 숨긴 상태 그대로 두고 복제본을 쓴다. 지난번 그룹은 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const S = '2159:406', TITLE = '2165:1020', OWNER_IMG = '2159:460';
const GROUP = 'IR 카드: 장면과 통계';
const s = await figma.getNodeByIdAsync(S);
const title = await figma.getNodeByIdAsync(TITLE);
if (!s || s.type !== 'SLIDE' || !title || title.parent.id !== S || !title.characters.startsWith('직원이 한 명이라도 있으면')) throw new Error('"직원이 한 명이라도 있으면…" 장을 찾지 못함');

const F = 'Pretendard';
await Promise.all(['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })));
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
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 14;
  t.fills = paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  t.name = o.name || str.slice(0, 24);
  return t;
}
function rect(name, w, h, key, opacity) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = paint(key, opacity); return r; }
function colorRange(t, word, key, style) {
  const i = t.characters.indexOf(word);
  if (i < 0) return;
  t.setRangeFills(i, i + word.length, paint(key));
  if (style) t.setRangeFontName(i, i + word.length, { family: F, style });
}

// 이전 결과 숨기기
for (const ch of s.children) {
  if ([GROUP, 'IR 리서치 카드', 'IR 장면과 리서치'].includes(ch.name)) { ch.visible = false; ch.name = ch.name + ' (이전)'; }
}

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };

// 원본 노드 묶음을 복제해 투명 프레임에 담고 비율대로 줄인다 (글자 크기도 같이 줄어든다)
async function cloneBlock(name, ids, k) {
  const srcs = [];
  for (const id of ids) { const n = await figma.getNodeByIdAsync(id); if (n && n.parent && n.parent.id === S) srcs.push(n); }
  if (!srcs.length) throw new Error(name + ': 원본을 찾지 못함');
  const minX = Math.min(...srcs.map((n) => n.x)), minY = Math.min(...srcs.map((n) => n.y));
  const maxX = Math.max(...srcs.map((n) => n.x + n.width)), maxY = Math.max(...srcs.map((n) => n.y + n.height));
  const f = figma.createFrame();
  s.appendChild(f);
  f.name = name;
  f.fills = [];
  f.clipsContent = false;
  f.resize(maxX - minX, maxY - minY);
  for (const n of srcs) {
    const c = n.clone();
    f.appendChild(c);
    c.visible = true;
    c.x = n.x - minX; c.y = n.y - minY;
  }
  f.rescale(k);
  nodes.push(f);
  return f;
}

const CY = 360, CH = 480, CW = 760;
const A = { x: 162 }, B = { x: 998 };

// ---------- 사장님: 왼쪽 카드 뒤에서 내다보기 (카드보다 먼저 놓는다) ----------
{
  const src = await figma.getNodeByIdAsync(OWNER_IMG);
  const c = src.clone();
  const k = 214 / c.height;
  c.resize(c.width * k, 214);
  c.name = '사장님 캐릭터 (복제)';
  c.visible = true;
  put(c, A.x + CW - 250, CY - 138);
}

function card(name, x) {
  const r = rect(name, CW, CH, 'white');
  r.cornerRadius = 32;
  r.strokes = paint('border');
  r.strokeWeight = 1;
  r.effects = [{ type: 'DROP_SHADOW', color: { r: 0.02, g: 0.05, b: 0.3, a: 0.07 }, offset: { x: 0, y: 20 }, radius: 50, spread: 0, visible: true, blendMode: 'NORMAL' }];
  put(r, x, CY);
}
card('카드 장면', A.x);
card('카드 통계', B.x);

// ---------- 왼쪽 카드: 달력 + 대화 ----------
{
  const calIds = [];
  for (const ch of s.children) {
    const m = ch.id.match(/^2159:(\d+)$/);
    if (m && +m[1] >= 411 && +m[1] <= 458) calIds.push(ch.id);
  }
  const cal = await cloneBlock('달력', calIds, 0.48);
  const talk = await cloneBlock('대화: 9월 25일 → 26일', ['2159:462', '2159:463', '2159:466', '2159:467', '2159:468', '2159:469', '4028:100', '2169:425', '2159:471', '2159:474', '2159:475', '2159:476', '2159:477', '2159:478'], 0.66);
  const innerX = A.x + 30, innerW = CW - 60;
  const gap = Math.max(16, innerW - cal.width - talk.width);
  cal.x = innerX; cal.y = Math.round(CY + (CH - cal.height) / 2);
  talk.x = Math.round(innerX + cal.width + gap); talk.y = Math.round(CY + (CH - talk.height) / 2);
}

// ---------- 오른쪽 카드: 통계 두 개 (위: 직원 쪽, 아래: 사장님 쪽) ----------
{
  const x0 = B.x + 40, x1 = B.x + CW - 40;
  // 위: 체류자격별 한국어 읽기 '잘함'
  const t1 = T('직원 쪽  체류자격별 한국어 읽기 "잘함" 비율 (%)', { w: 'SemiBold', size: 17, name: '통계1 제목' });
  colorRange(t1, '직원 쪽', 'blue', 'Bold');
  put(t1, x0, CY + 30);
  const data = [['E-9', 20.8], ['기타', 23.4], ['전문인력', 30.7], ['유학생', 35.8], ['결혼이민', 43.6], ['방문취업', 60.7], ['재외동포', 71.8], ['영주', 77.5]];
  const base = CY + 214, scale = 130 / 80;
  put(rect('바닥선', x1 - x0, 1, 'line'), x0, base);
  const slot = (x1 - x0) / data.length, bw = 30;
  data.forEach(([k, v], i) => {
    const hi = i === 0, h = v * scale, bx = x0 + slot * i + (slot - bw) / 2;
    const bar = rect('막대 ' + k, bw, h, hi ? 'blue' : 'line');
    bar.topLeftRadius = bar.topRightRadius = 5;
    put(bar, bx, base - h);
    const vl = T(String(v), { w: hi ? 'Bold' : 'Medium', size: hi ? 15 : 12, color: hi ? 'blue' : 'gray600', ls: 0, name: '값 ' + k });
    put(vl, 0, base - h - (hi ? 21 : 17)); vl.x = Math.round(bx + bw / 2 - vl.width / 2);
    const kl = T(k, { w: hi ? 'Bold' : 'Medium', size: 12, color: hi ? 'blue' : 'gray600', ls: -1, name: '자격 ' + k });
    put(kl, 0, base + 8); kl.x = Math.round(bx + bw / 2 - kl.width / 2);
  });
  put(rect('구분선', x1 - x0, 1, 'border'), x0, CY + 252);
  // 아래: 중기중앙회 2026 가장 큰 어려움
  const t2 = T('사장님 쪽  외국인 고용, 가장 큰 어려움 (%)', { w: 'SemiBold', size: 17, name: '통계2 제목' });
  colorRange(t2, '사장님 쪽', 'blue', 'Bold');
  put(t2, x0, CY + 270);
  const rows = [['의사소통', 60.2], ['인건비 부담', 28.2], ['잦은 사업장 변경 요구', 26.1]];
  const LW = 170, trackX = x0 + LW, trackW = 330;
  rows.forEach(([k, v], i) => {
    const hi = i === 0, y = CY + 306 + i * 38;
    put(T(k, { w: hi ? 'Bold' : 'Medium', size: 14, color: hi ? 'blue' : 'gray600', ls: -1, name: '항목 ' + k }), x0, y + 5);
    put(rect('바탕 ' + k, trackW, 26, 'blue50'), trackX, y).cornerRadius = 6;
    put(rect('막대 ' + k, trackW * v / 100, 26, hi ? 'blue' : 'line'), trackX, y).cornerRadius = 6;
    put(T(String(v), { w: hi ? 'Bold' : 'Medium', size: hi ? 17 : 13, color: hi ? 'blue' : 'gray600', ls: 0, name: '값 ' + k }), trackX + trackW * v / 100 + 8, y + (hi ? 3 : 5));
  });
  // 보조 숫자: 작업 지시 오해 (막대 오른쪽 빈 자리)
  const chip = figma.createFrame();
  s.appendChild(chip);
  chip.name = '보조 숫자';
  chip.layoutMode = 'VERTICAL';
  chip.primaryAxisSizingMode = 'AUTO';
  chip.counterAxisSizingMode = 'AUTO';
  chip.itemSpacing = 2;
  chip.paddingLeft = chip.paddingRight = 14;
  chip.paddingTop = chip.paddingBottom = 10;
  chip.cornerRadius = 12;
  chip.fills = paint('yellow50');
  chip.appendChild(T('작업 지시 오해로 생산 차질', { w: 'Medium', size: 12, color: 'ink', ls: 0 }));
  chip.appendChild(T('70.6%', { w: 'Bold', size: 22, color: 'blue', ls: 0 }));
  chip.appendChild(T('작년 63.9%', { size: 11, color: 'gray600', ls: 0 }));
  put(chip, 0, CY + 306);
  chip.x = Math.round(x1 - chip.width);
  put(T('2025 이민자체류실태 및 고용조사 | 중소기업중앙회 2026 실태조사 (1,204곳, 복수 응답)', { size: 11, color: 'gray400', ls: 0, name: '카드 출처' }), x0, CY + CH - 32);
}

// ---------- 카드 아래 캡션 ----------
function caption(cardX, str, keys) {
  const cx = cardX + CW / 2;
  put(rect('캡션 선', 1.5, 22, 'blue200'), cx - 0.75, CY + CH + 10);
  const t = T(str, { w: 'SemiBold', size: 22, color: 'ink', name: '캡션' });
  for (const k of keys) colorRange(t, k, 'blue', 'Bold');
  put(t, 0, CY + CH + 42); t.x = Math.round(cx - t.width / 2);
}
caption(A.x, '이체 다음 날, 공제를 설명할 자료가 없어요', ['설명할 자료가 없어요']);
caption(B.x, '직원은 읽기 어렵고, 사장님은 설명하기 어려워요', ['읽기 어렵고', '설명하기 어려워요']);

put(T('자료: 국가데이터처, 법무부 2025 이민자체류실태 및 고용조사(체류자격별 한국어 읽기), 중소기업중앙회 2026년 외국인력 고용 관련 종합애로 실태조사(외국인 고용 중소기업 1,204곳, 2026.11.16 발표, 복수 응답)', {
  size: 12, color: 'gray400', ls: 0, name: '출처',
}), 162, 1040);

const g = figma.group(nodes, s);
g.name = GROUP;

const sb = s.absoluteBoundingBox;
const bounds = nodes.filter((n) => n.type !== 'RECTANGLE').map((n) => { const b = n.absoluteBoundingBox; return [n.name.slice(0, 16), Math.round(b.x - sb.x), Math.round(b.y - sb.y), Math.round(b.width), Math.round(b.height)]; });
return { group: g.id, bounds };
