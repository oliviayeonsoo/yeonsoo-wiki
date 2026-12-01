// [브리지 작업] IR 덱 새 장 'IR 경쟁 우위 (토스)' (2026.12.1)
// 13페이지(토스, 샤플, 사장이지 등 여러 앱 비교, 2170:1417)는 그대로 두고 바로 뒤에 넣는다.
// 레퍼런스(클라이밍 리서치 장): 라벨 + 두 줄 제목(핵심 단어 강조) + 짧은 설명, 진한 카드 3개에 기울어진 스티커 꼬리표, 맨 아래 큰 한 문장.
// 숫자와 사실 출처 (docs/contest-2bank-why-not-toss.md, docs/contest-2bank-toss-compare.md, 2026.12.1 웹 재확인)
//   개인사업자 대출 잔액 2026.6말: 카카오 3.69조, 케이 3.30조, 토스 1.34조 (토스 2년 전 1위 1.63조)
//   토스 외국인 가입자 46만 (2025 상반기, 토스피드 2025.7.1)
//   토스 사장님 급여명세서: 2021.11 출시, 사장님 직접 입력. 이후 이체 연동, 다국어 소식 없음 (2026.12.1 웹 확인)
//   토스 외국인 무담보 대출 안 함 (2022 발표)
//   토스 외국인 송금 50개국(센트비, 2025.12), 토스뱅크 해외송금 30개국(2026.1). 네팔, 캄보디아, 미얀마는 공개 자료에 없음 (2026.12.1 웹 확인)
//   토스뱅크 개인사업자 통장 2026.1 출시
//   카카오뱅크 외국인 통장 2026.10 출시, 한 달 2만 계좌
//   토스 안산 글로벌 라운지: 2026.12 개장 예정 (MTN 2026.8.18, 채용 공고 근무 시작 11월 중순). 개장 기사는 아직 없음
//   음식점업 E-9 시범사업 전국 확대 2024.7, 홀서빙 허용 2025.5
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = '2170:1417', NAME = 'IR 경쟁 우위', GROUP = 'IR 경쟁 우위 그림';
const OWNER_IMG = '4018:58', EMP_IMG = '4018:59', ASK_IMG = '4028:100';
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
function colorRange(t, word, key, font) {
  const i = t.characters.indexOf(word);
  if (i < 0) return;
  t.setRangeFills(i, i + word.length, paint(key));
  if (font) t.setRangeFontName(i, i + word.length, font);
}

// ---------- 장 찾기 또는 만들기, 13페이지 뒤로 ----------
let s = figma.getSlideGrid().flat().find((x) => x.name === NAME || x.children.some((c) => c.name === GROUP || c.name === GROUP + ' (이전)'));
if (!s) { s = figma.createSlide(); s.name = NAME; }
s.fills = paint('bg');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== s.id));
  const ri = grid.findIndex((row) => row.some((x) => x.id === AFTER));
  if (ri < 0) throw new Error('13페이지(2170:1417)를 찾지 못함');
  grid[ri].splice(grid[ri].findIndex((x) => x.id === AFTER) + 1, 0, s);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(w, 0.01), Math.max(h, 0.01)); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function sticker(txt, key, x, y, rot) {
  const f = figma.createFrame(); s.appendChild(f); f.name = '스티커 ' + txt;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 16; f.paddingTop = f.paddingBottom = 8; f.fills = paint(key);
  f.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.18 }, offset: { x: 0, y: 4 }, radius: 10, spread: 0, visible: true, blendMode: 'NORMAL' }];
  f.appendChild(T(txt, { w: 'Bold', size: 19, color: key === 'yellow' ? 'ink' : 'white', ls: -1 }));
  f.x = x; f.y = y; f.rotation = rot; nodes.push(f);
  return f;
}
async function cloneImg(id, h, name) {
  const src = await figma.getNodeByIdAsync(id);
  if (!src) throw new Error('그림을 찾지 못함: ' + id);
  const c = src.clone(); c.visible = true; c.resize(c.width * h / c.height, h); c.name = name; return c;
}

// ---------- 머리: 라벨 + 두 줄 제목 + 설명 ----------
center(put(T('경쟁 우위', { w: 'Bold', size: 18, color: 'blue500', ls: 0, name: '라벨' }), 0, 64), 960);
{
  const t = T('외국인 고객은 토스가 먼저 모았지만,\n사장님은 카카오뱅크와 케이뱅크가 쥐고 있어요', { paper: true, size: 34, lh: 50, color: 'ink', align: 'CENTER', ls: -1.5, name: '제목' });
  colorRange(t, '토스가 먼저', 'blue500');
  colorRange(t, '카카오뱅크와 케이뱅크', 'blue');
  center(put(t, 0, 94), 960);
  const st = T('토스는 외국인을 한 명씩 모으고, 두 은행은 사장님 한 명으로 외국인 직원 4.52명을 매달 데려옵니다.', { w: 'Medium', size: 19, color: 'gray600', align: 'CENTER', ls: -1, name: '설명' });
  center(put(st, 0, 206), 960);
}

// ---------- 카드 3개 (진한 네이비, 스티커 꼬리표) ----------
const CY = 278, CH = 470, CW = 556, GAP = 26, CX = [120, 120 + CW + GAP, 120 + 2 * (CW + GAP)];
CX.forEach((x, i) => put(rect('카드 ' + (i + 1), CW, CH, paint('navy'), 24), x, CY));

// 카드 1: 사장님 쪽 힘 (개인사업자 대출 잔액, 원 넓이 ∝ 잔액)
{
  const x0 = CX[0];
  sticker('사장님 쪽 힘', 'blue500', x0 + 24, CY - 22, 3);
  center(put(T('개인사업자 대출 잔액 (2026년 6월 말)', { w: 'Medium', size: 16, color: 'white', ls: -0.5, rawFill: raw('#FFFFFF', 0.75), name: '카드1 기준' }), 0, CY + 46), x0 + CW / 2);
  const items = [['토스뱅크', 1.34, '#8C98B8', 'white'], ['케이뱅크', 3.30, '#C7D0FF', 'ink'], ['카카오뱅크', 3.69, '#FFE300', 'ink']];
  const K = 50; // 반지름 = K × √(조), 원 넓이 ∝ 잔액
  const base = CY + 330;
  const cxs = [x0 + 101, x0 + 240, x0 + 417];
  items.forEach(([k, v, hex, tc], j) => {
    const r = K * Math.sqrt(v);
    const e = figma.createEllipse(); e.name = '원 ' + k; e.resize(r * 2, r * 2); e.fills = raw(hex);
    put(e, cxs[j] - r, base - 2 * r);
    const n = T(v.toFixed(2).replace(/0$/, '') + '조', { w: 'Bold', size: j === 0 ? 20 : 30, color: tc, ls: -1, name: '잔액 ' + k });
    put(n, 0, base - r - n.height / 2); center(n, cxs[j]);
    const l = T(k, { w: j === 0 ? 'Medium' : 'Bold', size: 15, rawFill: raw('#FFFFFF', j === 0 ? 0.7 : 1), ls: 0, name: '은행 ' + k });
    put(l, 0, base + 12); center(l, cxs[j]);
  });
  const tag = figma.createFrame(); s.appendChild(tag); tag.name = '카드1 강조';
  tag.layoutMode = 'HORIZONTAL'; tag.primaryAxisSizingMode = 'AUTO'; tag.counterAxisSizingMode = 'AUTO';
  tag.paddingLeft = tag.paddingRight = 14; tag.paddingTop = tag.paddingBottom = 7; tag.cornerRadius = 8; tag.fills = paint('yellow');
  tag.appendChild(T('두 은행 모두 토스의 2.4배가 넘어요', { w: 'Bold', size: 17, color: 'ink', ls: -0.5 }));
  put(tag, 0, CY + 382); center(tag, x0 + CW / 2);
  center(put(T('토스는 2년 전 1위(1.63조)에서 3위로', { size: 14, rawFill: raw('#FFFFFF', 0.65), ls: 0, name: '카드1 보조' }), 0, CY + 432), x0 + CW / 2);
}

// 카드 2: 데려오는 방식 (토스는 한 명씩, 두 은행은 사장님 1명 → 직원 4.52명)
{
  const x0 = CX[1];
  sticker('데려오는 방식', 'yellow', x0 + 24, CY - 22, -3);
  // 토스 줄
  put(T('토스', { w: 'Bold', size: 18, rawFill: raw('#FFFFFF', 0.7), ls: 0, name: '토스 줄 이름' }), x0 + 36, CY + 66);
  const ask = await cloneImg(ASK_IMG, 74, '토스 줄 그림 (복제)'); put(ask, x0 + 110, CY + 40);
  put(T('외국인 가입자 46만 (2025 상반기)\n광고, 송금 이벤트, 라운지로 한 명씩', { size: 15, rawFill: raw('#FFFFFF', 0.75), lh: 22, ls: -0.5, name: '토스 줄 설명' }), x0 + 200, CY + 52);
  put(rect('카드2 구분선', CW - 72, 1, raw('#FFFFFF', 0.18)), x0 + 36, CY + 150);
  // 두 은행 줄
  put(T('두 은행\n+ 페이체크', { w: 'Bold', size: 18, color: 'yellow', lh: 24, ls: 0, name: '은행 줄 이름' }), x0 + 36, CY + 186);
  const owner = await cloneImg(OWNER_IMG, 110, '사장님 그림 (복제)'); put(owner, x0 + 150, CY + 176);
  put(T('→', { w: 'Bold', size: 34, color: 'yellow', name: '은행 줄 화살표' }), x0 + 272, CY + 210);
  for (let j = 0; j < 4; j++) {
    const e = await cloneImg(EMP_IMG, 66, '직원 그림 (복제) ' + (j + 1));
    put(e, x0 + 318 + (j % 2) * 92, CY + 168 + Math.floor(j / 2) * 70);
  }
  const big = T('사장님 1명이 직원 4.52명을', { w: 'Bold', size: 24, color: 'white', ls: -1, name: '카드2 큰 글' });
  colorRange(big, '4.52명', 'yellow');
  center(put(big, 0, CY + 334), x0 + CW / 2);
  center(put(T('매달 월급날마다 함께 데려와요', { w: 'Medium', size: 18, rawFill: raw('#FFFFFF', 0.85), ls: -0.5, name: '카드2 작은 글' }), 0, CY + 370), x0 + CW / 2);
  center(put(T('고용허가제 사업장 한 곳당 E-9 평균 (고용행정통계 2026년 3분기)', { size: 13, rawFill: raw('#FFFFFF', 0.55), ls: 0, name: '카드2 출처' }), 0, CY + 432), x0 + CW / 2);
}

// 카드 3: 토스의 빈자리
{
  const x0 = CX[2];
  sticker('토스의 빈자리', 'red', x0 + 24, CY - 22, 2);
  center(put(T('외국인은 모으지만, 월급이 시작되는 곳은 비어 있어요', { w: 'Medium', size: 16, rawFill: raw('#FFFFFF', 0.75), ls: -0.5, name: '카드3 기준' }), 0, CY + 46), x0 + CW / 2);
  const rows = [
    ['사장님 급여명세서', '2021년 직접 입력 방식 그대로\n이체 연동, 다국어 소식 없음'],
    ['외국인 무담보 대출', '하지 않음 (2022 발표)'],
    ['네팔, 캄보디아, 미얀마 송금', '공개 자료에서 확인 안 됨\n(E-9 상위 국가)'],
    ['개인사업자 통장', '2026년 1월에야 출시'],
  ];
  rows.forEach(([k, v], j) => {
    const y = CY + 92 + j * 88;
    const x = figma.createEllipse(); x.name = '빈칸 표시'; x.resize(26, 26); x.fills = raw('#E5484D', 0.9);
    put(x, x0 + 36, y + 2);
    put(T('✕', { w: 'Bold', size: 14, color: 'white', name: '빈칸 x' }), x0 + 44, y + 5);
    put(T(k, { w: 'Bold', size: 18, color: 'white', ls: -0.5, name: '빈칸 ' + k }), x0 + 76, y + 2);
    put(T(v, { size: 15, rawFill: raw('#FFFFFF', 0.72), lh: 21, ls: -0.5, name: '빈칸 설명 ' + k }), x0 + 76, y + 30);
  });
}

// ---------- 맨 아래: 지금이 골든타임 + 타임라인 ----------
{
  const t = T('토스가 사장님 쪽을 키우기 전, 지금이 골든타임입니다', { paper: true, size: 32, color: 'ink', align: 'CENTER', ls: -1.5, name: '골든타임 문장' });
  colorRange(t, '지금이 골든타임', 'blue');
  center(put(t, 0, 780), 960);
  const LX0 = 220, LX1 = 1700, LY = 880;
  put(rect('타임라인 선', LX1 - LX0, 2, paint('line')), LX0, LY);
  const pts = [
    [0.0, '2024.7 / 2025.5', '음식점업 E-9 확대, 홀서빙 허용', 'gray'],
    [0.36, '2026.1', '토스, 개인사업자 통장 출시', 'gray'],
    [0.68, '2026.10', '카카오뱅크 외국인 통장 (한 달 2만 계좌)', 'blue'],
    [1.0, '2026.12 (예정)', '토스 안산 글로벌 라운지', 'gray'],
  ];
  for (const [p, when, what, tone] of pts) {
    const x = LX0 + (LX1 - LX0) * p;
    const d = figma.createEllipse(); d.name = '점 ' + when; d.resize(16, 16); d.fills = tone === 'blue' ? paint('blue') : paint('gray400');
    put(d, x - 8, LY - 7);
    const w = T(when, { w: 'Bold', size: 16, color: tone === 'blue' ? 'blue' : 'ink', ls: 0, align: 'CENTER', name: '때 ' + when });
    put(w, 0, LY - 34); center(w, x);
    const a = T(what, { size: 14, color: 'gray600', ls: -0.5, align: 'CENTER', name: '일 ' + when });
    put(a, 0, LY + 18); center(a, x);
  }
  // 지금 표시 (2026.10과 12 사이)
  const nowX = LX0 + (LX1 - LX0) * 0.86;
  const now = figma.createFrame(); s.appendChild(now); now.name = '지금 표시';
  now.layoutMode = 'HORIZONTAL'; now.primaryAxisSizingMode = 'AUTO'; now.counterAxisSizingMode = 'AUTO';
  now.paddingLeft = now.paddingRight = 10; now.paddingTop = now.paddingBottom = 4; now.cornerRadius = 999; now.fills = paint('yellow');
  now.appendChild(T('지금', { w: 'Bold', size: 14, color: 'ink', ls: 0 }));
  put(now, 0, LY - 13); center(now, nowX);
  put(T('급여 통장은 한 번 정하면 잘 안 바뀌고, 급여 기록은 먼저 시작한 은행에만 쌓입니다.', { w: 'SemiBold', size: 17, color: 'blue', ls: -0.5, align: 'CENTER', name: '골든타임 이유' }), 0, 948);
  center(nodes[nodes.length - 1], 960);
}

put(T('자료: 은행별 개인사업자 대출 잔액(2026.6말), 토스피드(2025.7.1), 토스 급여명세서 보내기(2021.11), 토스 해외송금 보도(2025.12, 2026.1), MTN(2026.8.18) 안산 글로벌 라운지, 카카오뱅크 외국인 통장(2026.10~11). 토스 송금 국가 전체 목록은 공개되지 않음(2026.12.1 확인).', { size: 12, color: 'gray400', ls: 0, name: '출처' }), 120, 1040);

const grp = figma.group(nodes, s);
grp.name = GROUP;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
return { slide: s.id, pos, group: grp.id, count: nodes.length };
