// [브리지 작업] IR 경쟁 우위 후보 B 장(6049:2119)을 새 레퍼로 다시 그리기 (2026.12.1)
// 레퍼(네이버 탐색 서비스 장): 어두운 배경, 왼쪽에서 '사용자 ● ── 브랜드 ── 큰 검은 원', 원 뒤로 밝은 빛이 오른쪽으로 퍼짐.
// 레퍼 오른쪽의 흩어진 단어 대신, 빛 안에 정보 네 덩어리만 넉넉하게 둔다(작은 막대 차트, 직원 4.52명, 토스 대비, 골든타임).
// 색은 덱 색(네이비 배경, 파랑 빛, 노랑 강조). 숫자는 이전 장과 같다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6049:2119', GROUP = 'IR 경쟁 우위 후보 B 그림 (빛)';
const OWNER_IMG = '4018:58', EMP_IMG = '4018:59';
const TOSS_PNG = '__TOSS_PNG__';
const KAKAO_SVG = '__KAKAO_SVG__';
const KBANK_SVG = '__KBANK_SVG__';

const s = await figma.getNodeByIdAsync(SLIDE);
if (!s || s.type !== 'SLIDE') throw new Error('후보 B 장을 찾지 못함');
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'],
  yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  white: ['#FFFFFF', null], deep: ['#071433', null],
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
  t.fontSize = o.size || 18;
  t.fills = o.rawFill || paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  t.setRangeFills(i, i + word.length, paint(key));
  if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
}

// 이전 그림은 숨긴다(지우지 않음)
for (const ch of s.children) if (ch.visible && ch.name.startsWith('IR 경쟁 우위 후보 B 그림')) { ch.visible = false; if (!ch.name.endsWith('(이전)')) ch.name = ch.name + ' (이전)'; }
s.fills = paint('deep');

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
function glow(name, x, y, w, h, hex, opacity, blur) {
  const e = figma.createEllipse(); e.name = name; e.resize(w, h); e.fills = raw(hex, opacity);
  if (blur) e.effects = [{ type: 'LAYER_BLUR', radius: blur, visible: true }];
  return put(e, x, y);
}
function line(x1, x2, y, name) { const r = figma.createRectangle(); r.name = name; r.resize(x2 - x1, 2); r.fills = raw('#FFFFFF', 0.45); return put(r, x1, y - 1); }

// ---------- 빛 (원 뒤에서 오른쪽으로 퍼짐) ----------
const CX = 790, CY = 540, R = 236;
glow('빛 테두리', 500, -150, 2150, 1380, '#3B4E7E', 1, 24);
glow('빛 1', 530, -110, 2080, 1300, '#4262FF', 1, 40);
glow('빛 2', 590, -20, 1900, 1120, '#8FA2FF', 1, 70);
glow('빛 3', 640, 90, 1560, 900, '#C7D0FF', 1, 110);
glow('빛 4 (밝은 안쪽)', 700, 210, 900, 660, '#FFF7CC', 1, 130);

// ---------- 왼쪽 줄: 사장님 ● ── 두 은행 ── 원 ----------
{
  const dot = figma.createEllipse(); dot.name = '사장님 점'; dot.resize(14, 14); dot.fills = paint('white'); put(dot, 72, CY - 7);
  center(put(T('사장님', { w: 'Medium', size: 19, color: 'white', ls: 0, name: '사장님 글' }), 0, CY - 44), 79);
  line(90, 168, CY, '선 1');
  put(svgIcon(KAKAO_SVG, 52, '카카오뱅크 로고'), 182, CY - 26);
  put(svgIcon(KBANK_SVG, 52, '케이뱅크 로고'), 246, CY - 26);
  put(T('카카오뱅크\n케이뱅크', { w: 'Bold', size: 19, color: 'white', lh: 24, ls: -0.5, name: '두 은행 이름' }), 312, CY - 24);
  line(412, CX - R, CY, '선 2');
  const c = figma.createEllipse(); c.name = '큰 원'; c.resize(R * 2, R * 2); c.fills = paint('deep');
  put(c, CX - R, CY - R);
  center(put(T('사장님 한 명으로 직원까지 여는', { w: 'Medium', size: 22, color: 'yellow', ls: -0.5, name: '원 작은 글' }), 0, CY - 52), CX);
  center(put(T('급여 통장', { paper: true, size: 64, color: 'white', ls: -2, name: '원 큰 글' }), 0, CY - 14), CX);
}

// ---------- 빛 안의 정보 네 덩어리 ----------
// 1. 위: 개인사업자 대출 잔액 작은 막대
{
  const X = 1120, Y = 150;
  put(T('개인사업자 대출 잔액 (2026년 6월 말)', { w: 'SemiBold', size: 18, color: 'gray600', ls: -0.5, name: '막대 제목' }), X, Y);
  const items = [['카카오뱅크', 3.69, 'blue'], ['케이뱅크', 3.30, 'blue'], ['토스뱅크', 1.34, 'gray']];
  items.forEach(([n, v, tone], j) => {
    const y = Y + 40 + j * 40;
    put(T(n, { w: tone === 'gray' ? 'Medium' : 'Bold', size: 17, color: tone === 'gray' ? 'gray600' : 'ink', ls: -0.5, name: '막대 이름 ' + n }), X, y + 2);
    const w = 300 * v / 3.69;
    const r = figma.createRectangle(); r.name = '막대 ' + n; r.resize(w, 24); r.cornerRadius = 12;
    r.fills = tone === 'gray' ? raw('#FFFFFF', 0.8) : paint('blue'); put(r, X + 96, y);
    put(T(v.toFixed(2).replace(/0$/, '') + '조', { w: 'Bold', size: 18, color: tone === 'gray' ? 'gray600' : 'blue', ls: -0.5, name: '막대 값 ' + n }), X + 96 + w + 10, y + 1);
  });
  const k = T('두 은행 모두 토스의 2.4배+', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '막대 요약' });
  emph(k, '2.4배+', 'blue'); put(k, X, Y + 168);
}
// 2. 오른쪽 크게: 직원 4.52명이 함께
{
  const X = 1440, Y = 400;
  for (let j = 0; j < 4; j++) put(await cloneImg(EMP_IMG, 64, '직원 (복제) ' + (j + 1)), X + j * 72, Y);
  const big = T('직원 4.52명이 함께', { paper: true, size: 52, color: 'ink', ls: -2, name: '가장 큰 글' });
  emph(big, '4.52명', 'blue'); put(big, X, Y + 80);
  put(T('사장님 1명이 급여를 이체하면, 매달 월급날마다', { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, name: '가장 큰 글 설명' }), X, Y + 150);
}
// 3. 아래 왼쪽: 토스는 한 명씩 (흐리게)
{
  const X = 1110, Y = 700;
  put(pngIcon(TOSS_PNG, 40, '토스 로고'), X, Y);
  put(T('토스는 외국인을 한 명씩', { w: 'Bold', size: 22, color: 'gray600', ls: -1, name: '토스 글' }), X + 52, Y + 4);
  put(T('외국인 가입자 46만 (2025 상반기)\n개인사업자 통장은 2026년 1월에야 출시', { w: 'Medium', size: 17, color: 'gray600', lh: 25, ls: -0.5, name: '토스 설명' }), X + 52, Y + 42);
}
// 4. 아래 오른쪽: 골든타임
{
  const g = T('토스가 사장님 쪽을 키우기 전,\n지금이 골든타임', { paper: true, size: 34, lh: 46, color: 'ink', ls: -1.5, name: '골든타임' });
  emph(g, '지금이 골든타임', 'blue'); put(g, 1440, 820);
}

put(T('외국인 고객은 토스가 먼저 모았지만,\n사장님은 카카오뱅크와 케이뱅크가 쥐고 있어요', { paper: true, size: 30, lh: 42, color: 'white', ls: -1, name: '제목' }), 80, 84);
put(T('경쟁 우위', { w: 'Bold', size: 18, color: 'yellow', ls: 0, name: '라벨' }), 80, 52);
put(T('자료: 은행별 개인사업자 대출 잔액(2026년 6월 말), 토스피드(2025.7.1), 토스뱅크 개인사업자 통장 출시(2026.1), 고용행정통계 2026년 3분기(E-9 286,884명 ÷ 고용허가제 사업장 63,422곳)', { size: 12, rawFill: raw('#FFFFFF', 0.5), ls: 0, name: '출처' }), 80, 1040);

const grp = figma.group(nodes, s);
grp.name = GROUP;
return { slide: s.id, group: grp.id, count: nodes.length };
