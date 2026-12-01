// [브리지 작업] IR 경쟁 우위 후보 B 장 (2026.12.1)
// 사용자 요청: 토스 부분 후보를 하나 더. 레퍼(가운데 큰 제목 + 문단, 양옆에 화면 하나씩 + 아래 짧은 꼬리말)처럼 강조만 하는 장.
// 구도: 왼쪽 토스, 오른쪽 카카오뱅크와 케이뱅크. 로고는 assets/ 폴더(출처는 assets/README.md).
// 기존 경쟁 우위 장(6049:1298)과 그 복사본은 건드리지 않는다. 그 뒤에 새 장을 넣는다.
// 숫자는 이전 장과 같다: 토스 외국인 가입자 46만(토스피드 2025.7.1), 개인사업자 대출 잔액 2026.6말 카카오 3.69조, 케이 3.30조, 토스 1.34조,
// 토스뱅크 개인사업자 통장 2026.1 출시, 사업장 한 곳당 E-9 평균 4.52명(고용행정통계 2026년 3분기).
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = ['6049:1298', '6049:1850'], NAME = 'IR 경쟁 우위 (후보 B)', GROUP = 'IR 경쟁 우위 후보 B 그림';
const OWNER_IMG = '4018:58', EMP_IMG = '4018:59', ASK_IMG = '4028:100';
const TOSS_PNG = '__TOSS_PNG__';
const KAKAO_SVG = '__KAKAO_SVG__';
const KBANK_SVG = '__KBANK_SVG__';

const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], border: ['#E6E6E6', '뉴트럴/card-border'], white: ['#FFFFFF', null],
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
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 18;
  t.fills = paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  t.setRangeFills(i, i + word.length, paint(key));
  if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
}

// ---------- 장 찾기 또는 만들기, 경쟁 우위 장(과 복사본) 바로 뒤 ----------
let s = figma.getSlideGrid().flat().find((x) => x.name === NAME || x.children.some((c) => c.name === GROUP || c.name === GROUP + ' (이전)'));
if (!s) { s = figma.createSlide(); s.name = NAME; }
s.fills = paint('white');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== s.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((x, c) => { if (AFTER.includes(x.id)) { ri = r; ci = c; } }));
  if (ri < 0) throw new Error('경쟁 우위 장을 찾지 못함');
  grid[ri].splice(ci + 1, 0, s);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
async function cloneImg(id, h, name) {
  const src = await figma.getNodeByIdAsync(id);
  if (!src) throw new Error('그림을 찾지 못함: ' + id);
  const c = src.clone(); c.visible = true; c.resize(c.width * h / c.height, h); c.name = name; return c;
}
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }
function pngIcon(b64, size, name) {
  const img = figma.createImage(figma.base64Decode(b64));
  const r = figma.createRectangle(); r.resize(size, size); r.name = name;
  r.fills = [{ type: 'IMAGE', imageHash: img.hash, scaleMode: 'FIT' }];
  return r;
}
function panel(name, x) {
  const r = figma.createRectangle(); r.name = name; r.resize(480, 690); r.cornerRadius = 56;
  r.fills = paint('white'); r.strokes = paint('border'); r.strokeWeight = 1.5;
  r.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a: 0.12 }, offset: { x: 0, y: 24 }, radius: 60, spread: 0, visible: true, blendMode: 'NORMAL' }];
  return put(r, x, 176);
}
function chip(txt, bg, fg, size, name) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 12; f.paddingTop = f.paddingBottom = 5; f.cornerRadius = 999; f.fills = paint(bg);
  s.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: 0 }));
  return f;
}

// ---------- 가운데: 라벨 + 큰 제목 + 문단 ----------
const MID = 960;
center(put(T('경쟁 우위', { paper: true, size: 36, color: 'blue500', ls: -1, name: '라벨' }), 0, 112), MID);
{
  const t = T('외국인은 토스가 먼저,\n사장님은 카카오뱅크와\n케이뱅크가 쥐고 있어요.', { paper: true, size: 78, lh: 106, color: 'ink', align: 'CENTER', ls: -2.5, name: '큰 제목' });
  emph(t, '사장님', 'blue');
  center(put(t, 0, 172), MID);
}
{
  const p = T('토스는 외국인 가입자 46만 명을 광고, 송금 이벤트, 라운지로 한 명씩 모았습니다. 같은 길로 가면 늦습니다. 그런데 사장님 대출은 카카오뱅크 3.69조, 케이뱅크 3.30조로 토스의 2.4배가 넘고, 토스는 개인사업자 통장을 올해 1월에야 열었습니다. 사장님 한 명이 급여를 이체하면 외국인 직원 평균 4.52명이 매달 함께 들어옵니다. 토스가 사장님 쪽을 키우기 전인 지금이 골든타임입니다.',
    { w: 'Medium', size: 23, lh: 42, color: 'gray600', align: 'CENTER', ls: -1, width: 860, name: '문단' });
  emph(p, '토스의 2.4배가 넘고', 'blue', 'Bold');
  emph(p, '외국인 직원 평균 4.52명', 'blue', 'Bold');
  emph(p, '지금이 골든타임', 'blue', 'Bold');
  center(put(p, 0, 540), MID);
}

// ---------- 왼쪽: 토스 (화면 밖으로 살짝 잘린 판) ----------
{
  panel('왼쪽 판 토스', -80);
  const CX = 200;
  center(put(pngIcon(TOSS_PNG, 104, '토스 로고'), 0, 236), CX);
  center(put(T('토스', { w: 'Bold', size: 32, color: 'ink', ls: -1, name: '토스 이름' }), 0, 352), CX);
  const emp = await cloneImg(ASK_IMG, 170, '토스 쪽 외국인 (복제)');
  center(put(emp, 0, 452), CX);
  const c = chip('+1명', 'border', 'gray600', 18, '한 명씩 칩'); nodes.push(c); c.x = CX + 58; c.y = 450;
  center(put(T('외국인 가입자 46만', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '토스 숫자' }), 0, 660), CX);
  center(put(T('2025년 상반기', { w: 'Medium', size: 17, color: 'gray400', ls: 0, name: '토스 숫자 기준' }), 0, 694), CX);
  center(put(T('외국인을 한 명씩 모아요', { w: 'Medium', size: 22, color: 'gray600', ls: -1, name: '왼쪽 꼬리말' }), 0, 906), CX);
}

// ---------- 오른쪽: 카카오뱅크 + 케이뱅크 ----------
{
  panel('오른쪽 판 두 은행', 1520);
  const CX = 1720;
  put(svgIcon(KAKAO_SVG, 96, '카카오뱅크 로고'), CX - 108, 240);
  put(svgIcon(KBANK_SVG, 96, '케이뱅크 로고'), CX + 12, 240);
  center(put(T('카카오뱅크, 케이뱅크', { w: 'Bold', size: 28, color: 'ink', ls: -1, name: '두 은행 이름' }), 0, 352), CX);
  const pc = chip('+ 페이체크', 'blue', 'white', 18, '페이체크 칩'); nodes.push(pc); center(pc, CX); pc.y = 394;
  const owner = await cloneImg(OWNER_IMG, 118, '사장님 (복제)');
  center(put(owner, 0, 446), CX);
  center(put(T('↓', { w: 'Bold', size: 34, color: 'blue', name: '아래 화살표' }), 0, 566), CX);
  const EW = 64, GAPE = 14;
  const e0 = await cloneImg(EMP_IMG, EW, '직원 (복제) 1');
  const step = e0.width + GAPE, x0 = CX - (step * 4 - GAPE) / 2;
  put(e0, x0, 614);
  for (let j = 1; j < 4; j++) put(await cloneImg(EMP_IMG, EW, '직원 (복제) ' + (j + 1)), x0 + j * step, 614);
  const n = T('외국인 직원 평균 4.52명', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '두 은행 숫자' });
  emph(n, '4.52명', 'blue');
  center(put(n, 0, 704), CX);
  center(put(T('사장님 1명이 급여를 이체하면', { w: 'Medium', size: 17, color: 'gray400', ls: 0, name: '두 은행 숫자 기준' }), 0, 738), CX);
  center(put(T('사장님 한 명으로 한꺼번에', { w: 'Medium', size: 22, color: 'gray600', ls: -1, name: '오른쪽 꼬리말' }), 0, 906), CX);
}

put(T('자료: 토스피드(2025.7.1) 외국인 가입자, 은행별 개인사업자 대출 잔액(2026년 6월 말), 토스뱅크 개인사업자 통장 출시(2026.1), 고용행정통계 2026년 3분기(E-9 286,884명 ÷ 고용허가제 사업장 63,422곳 = 4.52명)', { size: 13, color: 'gray400', ls: 0, name: '출처' }), 120, 1032);

const grp = figma.group(nodes, s);
grp.name = GROUP;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
const para = nodes.find((x) => x.name === '문단');
return { slide: s.id, pos, group: grp.id, count: nodes.length, paraBottom: Math.round(para.y + para.height) };
