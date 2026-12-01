// [브리지 작업] 두 은행 적용안 장(6054:2231) 말풍선 디자인 (2026.12.1)
// 사용자: 연출은 좋은데 네모 박스가 너무 많다. 레퍼(엑스퍼트 이용 방법: 세로 단계선 + 번호 원, 기기 하나, 떠 있는 말풍선)처럼.
// 내용과 구성은 그대로. 바꾸는 것:
//   은행 색 구역 상자 없앰. 가운데 파랑 판 하나만 남기고(레퍼의 기기 자리), 안의 단계 상자 대신 세로 선 + 번호 원.
//   연결점은 말풍선으로(카카오뱅크는 노란 말풍선, 케이뱅크는 흰 말풍선), 꼬리가 판 쪽을 가리킨다.
// 사용자가 넣은 배경 'Rectangle 124', 제목, 부제목, 출처는 그대로. 이전 그룹은 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6054:2231', GROUP = 'IR 두 은행 적용안 그림 (말풍선)';
const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const s = await figma.getNodeByIdAsync(SLIDE);
if (!s || s.type !== 'SLIDE') throw new Error('두 은행 적용안 장을 찾지 못함');
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', null],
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
const SHADOW = (a) => [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a }, offset: { x: 0, y: 10 }, radius: 28, spread: 0, visible: true, blendMode: 'NORMAL' }];


for (const ch of s.children) if (ch.visible && ch.name.startsWith('IR 두 은행 적용안 그림') ) { ch.visible = false; if (!ch.name.endsWith('(이전)')) ch.name = ch.name + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(w, h); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }
function chip(txt, bg, fg, size, name) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 14; f.paddingTop = f.paddingBottom = 6; f.cornerRadius = 999; f.fills = paint(bg);
  s.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}
function circleNum(num, bg, fg, x, y, size, stroke) {
  const d = figma.createEllipse(); d.name = '번호 원'; d.resize(size, size); d.fills = paint(bg);
  if (stroke) { d.strokes = paint(stroke); d.strokeWeight = 3; }
  put(d, x, y);
  const t = T(String(num), { w: 'Bold', size: Math.round(size * 0.46), color: fg, ls: 0, name: '번호' });
  put(t, 0, y + (size - t.height) / 2); center(t, x + size / 2);
}
function dashed(x1, x2, y, key, name) {
  const l = figma.createLine(); l.name = name; l.resize(Math.abs(x2 - x1), 0);
  l.strokes = paint(key); l.strokeWeight = 2.5; l.dashPattern = [2, 7]; l.strokeCap = 'ROUND';
  return put(l, Math.min(x1, x2), y);
}
function dot(x, y, fill, stroke, name) { const d = figma.createEllipse(); d.name = name; d.resize(14, 14); d.fills = paint(fill); if (stroke) { d.strokes = paint(stroke); d.strokeWeight = 3; } return put(d, x - 7, y - 7); }

// ---------- 가운데: 파랑 판 하나 (레퍼의 기기 자리), 안은 세로 단계선 ----------
const MX = 735, MW = 450, TOP = 236, BOT = 960, ROW0 = 330, RS = 108, RH = 92;
const rowY = (i) => ROW0 + i * RS + RH / 2;
{
  const card = put(rect('공통 기능 판', MW, BOT - TOP, paint('blue'), 40), MX, TOP);
  card.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a: 0.28 }, offset: { x: 0, y: 24 }, radius: 56, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const h = chip('페이체크 공통 기능', 'yellow', 'ink', 20, '공통 기능 칩'); h.x = MX + (MW - h.width) / 2; h.y = 262;
  const LX = MX + 76; // 세로 선 x
  put(rect('단계 세로 선', 3, rowY(4) - rowY(0), raw('#FFFFFF', 0.28), 0), LX - 1.5, rowY(0));
  const steps = [['이체 전 점검', '최저임금, 공제 한도'], ['급여 이체', '사장님 통장에서 한 번'], ['모국어 명세서', '직원 나라 말로 도착'], ['지급 확인', '은행이 지급 사실을 기록'], ['급여 기록', '제때 준 월급이 쌓임']];
  steps.forEach(([t, d], i) => {
    const cy = rowY(i);
    circleNum(i + 1, 'blue', 'white', LX - 24, cy - 24, 48, 'white');
    put(T(t, { w: 'Bold', size: 26, color: 'white', ls: -1, name: '단계 ' + t }), LX + 44, cy - 32);
    put(T(d, { w: 'Medium', size: 17, rawFill: raw('#FFFFFF', 0.7), ls: -0.5, name: '단계 설명 ' + t }), LX + 44, cy + 4);
  });
  const foot = T('기능 40개 중 은행마다 다른 것은\n바깥 연결 몇 개뿐', { w: 'Medium', size: 17, lh: 25, rawFill: raw('#FFFFFF', 0.75), align: 'CENTER', ls: -0.5, name: '공통 기능 아래 글' });
  emph(foot, '바깥 연결 몇 개뿐', 'yellow', 'Bold');
  center(put(foot, 0, 878), MX + MW / 2);
}

// ---------- 말풍선 ----------
function bubble(o) {
  const { x, cy, w, fill, titleKey, descFill, num, numBg, numFg, title, desc, tail, mine } = o;
  const H = 96, y = cy - H / 2;
  const b = put(rect('말풍선 ' + title, w, H, fill, 30), x, y);
  b.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a: 0.14 }, offset: { x: 0, y: 12 }, radius: 30, spread: 0, visible: true, blendMode: 'NORMAL' }];
  if (mine) { b.strokes = paint('amber'); b.strokeWeight = 2; b.dashPattern = [8, 6]; }
  // 꼬리: 판 쪽 아래 모서리에 작은 둥근 삼각형
  const tl = figma.createRectangle(); tl.name = '말풍선 꼬리'; tl.resize(22, 22); tl.fills = fill; tl.cornerRadius = 4;
  s.appendChild(tl); tl.rotation = 45; nodes.push(tl);
  tl.x = tail === 'right' ? x + w - 10 : x - 21; tl.y = cy - 15;
  circleNum(num, numBg, numFg, x + 22, cy - 19, 38);
  put(T(title, { w: 'Bold', size: 22, color: titleKey, ls: -1, name: '말풍선 제목 ' + title }), x + 76, y + 18);
  put(T(desc, { w: 'Medium', size: 16, rawFill: descFill, ls: -0.5, name: '말풍선 설명 ' + title }), x + 76, y + 54);
  if (mine) { const m = chip('제안', 'yellow', 'ink', 14, '제안 칩'); m.x = x + w - m.width - 20; m.y = y + 16; }
}
function side(o) {
  const { X, W, logo, name, right, points, be, beSub, bubbleFill, titleKey, descFill, numBg, numFg, lineKey } = o;
  const HX = right ? X : X;
  put(svgIcon(logo, 52, name + ' 로고'), HX, 262);
  put(T(name, { paper: true, size: 30, color: 'ink', ls: -1, name: name + ' 이름' }), HX + 66, 268);
  for (const [i, title, desc, mine] of points) {
    const cy = rowY(i);
    bubble({ x: X, cy, w: W, fill: bubbleFill, titleKey, descFill, num: i + 1, numBg, numFg, title, desc, tail: right ? 'left' : 'right', mine });
    const a = right ? MX + MW : X + W + 12, bb = right ? X - 12 : MX;
    dashed(a, bb, cy, lineKey, '선 ' + title);
    dot(right ? MX + MW : MX, cy, 'yellow', 'blue', '판 쪽 점');
  }
  const n = T(be, { paper: true, size: 44, color: 'blue', ls: -2, name: name + ' 본전 숫자' });
  put(n, X, 876);
  put(T('이 쓰면 본전\n' + beSub, { w: 'Medium', size: 17, lh: 24, color: 'gray600', ls: -0.5, name: name + ' 본전 설명' }), X + n.width + 12, 880);
}
side({
  X: 196, W: 460, logo: KAKAO_SVG, name: '카카오뱅크', right: false,
  bubbleFill: paint('yellow'), titleKey: 'ink', descFill: raw('#5E4D00', 0.85), numBg: 'ink', numFg: 'white', lineKey: 'amber',
  points: [
    [1, '사장님 뱅킹에서 이체', '개인사업자 170만이 쓰는 뱅킹', false],
    [2, '카카오톡으로 명세서', '직원은 앱을 깔지 않아도 받음', false],
    [3, '외국인 통장으로 월급', '5분 개설, 한패스로 약 200개국 송금', false],
  ],
  be: '927곳', beSub: '고용허가제 사업장의 1.5%',
});
side({
  X: 1264, W: 460, logo: KBANK_SVG, name: '케이뱅크', right: true,
  bubbleFill: paint('white'), titleKey: 'ink', descFill: paint('gray600'), numBg: 'blue', numFg: 'white', lineKey: 'blue500',
  points: [
    [0, 'KT 사장이지로 급여 계산', '출퇴근 기록으로 자동 계산', false],
    [1, '사장님통장에서 이체', '계산부터 지급까지 한 흐름', false],
    [4, '급여 기록을 신용평가에', '소상공인 신용평가, 금리 우대에 더하기', true],
  ],
  be: '1,130곳', beSub: '고용허가제 사업장의 1.8%',
});
// 레퍼의 장식: 판 옆 작은 고리 하나, 점 무늬 (흐리게)
{
  const ring = figma.createEllipse(); ring.name = '장식 고리'; ring.resize(30, 30); ring.fills = []; ring.strokes = paint('blue500'); ring.strokeWeight = 4; ring.opacity = 0.5; put(ring, 1200, 250);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) { const d = figma.createEllipse(); d.name = '장식 점'; d.resize(7, 7); d.fills = raw('#4262FF', 0.35); put(d, 700 + c * 18, 560 + r * 22); }
}
const grp = figma.group(nodes, s);
grp.name = GROUP;
return { group: grp.id, count: nodes.length };
