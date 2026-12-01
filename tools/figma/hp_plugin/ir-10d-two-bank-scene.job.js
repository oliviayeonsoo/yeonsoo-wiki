// [브리지 작업] 두 은행 적용안 장(6054:2231)을 '장면'으로 다시 (2026.12.1)
// 사용자 지적: 네모 박스가 너무 많고 디자인이 구려졌다. CLAUDE.md 규칙: 박스를 나열하지 말고 구체적인 장면 하나를 크게.
// 덱에서 가장 잘 된 10페이지(4005:1045)처럼: 가운데 큰 폰 하나(공통 기능) + 떠 있는 말풍선. 폰은 10페이지 것을 복제.
// 왼쪽 카카오뱅크 연결점은 노란 말풍선, 오른쪽 케이뱅크 연결점은 흰 말풍선. 가운데 폰 뒤에 파란 원.
// 내용, 숫자, 출처는 이전 그림과 같다. 사용자가 넣은 배경 'Rectangle 124', 제목, 부제목, 출처는 그대로. 이전 그룹은 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6054:2231', GROUP = 'IR 두 은행 적용안 그림 (장면)', PHONE = '4005:1188';
const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const s = await figma.getNodeByIdAsync(SLIDE);
if (!s || s.type !== 'SLIDE') throw new Error('두 은행 적용안 장을 찾지 못함');
const phoneSrc = await figma.getNodeByIdAsync(PHONE);
if (!phoneSrc) throw new Error('폰 목업(4005:1188)을 찾지 못함');
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', null], navy: ['#0B1F4F', null],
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


for (const ch of s.children) if (ch.visible && ch.name.startsWith('IR 두 은행 적용안 그림')) { ch.visible = false; if (!ch.name.endsWith('(이전)')) ch.name = ch.name + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }
function pill(txt, bg, fg, size, name, padX) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = padX || 16; f.paddingTop = f.paddingBottom = 8; f.cornerRadius = 999; f.fills = bg;
  s.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}
function numCircle(num, bg, fg, x, y, size) {
  const d = figma.createEllipse(); d.name = '번호 원'; d.resize(size, size); d.fills = bg; put(d, x, y);
  const t = T(String(num), { w: 'Bold', size: Math.round(size * 0.5), color: fg, ls: 0, name: '번호' });
  put(t, 0, y + (size - t.height) / 2); center(t, x + size / 2);
}

// ---------- 폰 뒤 파란 원 + 폰 ----------
const PCX = 960, PY = 330;
{
  const c = figma.createEllipse(); c.name = '폰 뒤 파란 원'; c.resize(700, 700); c.fills = paint('blue');
  put(c, PCX - 350, 300);
  const p = phoneSrc.clone(); p.name = '페이체크 폰 (10페이지 복제)'; p.visible = true;
  s.appendChild(p); nodes.push(p); p.x = PCX - p.width / 2; p.y = PY;
}

// ---------- 머리 아래 한 줄: 공통 기능 5단계 ----------
{
  const lab = pill('페이체크 공통 기능', paint('blue'), 'white', 18, '공통 기능 칩', 16);
  const line = T('1 이체 전 점검   →   2 급여 이체   →   3 모국어 명세서   →   4 지급 확인   →   5 급여 기록', { w: 'SemiBold', size: 22, color: 'blue', ls: -0.5, name: '공통 기능 5단계' });
  const total = lab.width + 20 + line.width;
  lab.x = Math.round(960 - total / 2); lab.y = 218 + (line.height - lab.height) / 2;
  put(line, lab.x + lab.width + 20, 218);
}

// ---------- 말풍선 ----------
function bubble(o) {
  const { x, cy, w, fill, titleKey, descFill, num, numBg, numFg, title, desc, tailDir, mine } = o;
  const H = 108, y = cy - H / 2;
  const b = figma.createRectangle(); b.name = '말풍선 ' + title; b.resize(w, H); b.cornerRadius = 36; b.fills = fill;
  b.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a: 0.22 }, offset: { x: 0, y: 14 }, radius: 34, spread: 0, visible: true, blendMode: 'NORMAL' }];
  if (mine) { b.strokes = paint('amber'); b.strokeWeight = 2.5; b.dashPattern = [8, 6]; }
  put(b, x, y);
  const tl = figma.createRectangle(); tl.name = '말풍선 꼬리'; tl.resize(24, 24); tl.fills = fill; tl.cornerRadius = 5;
  s.appendChild(tl); tl.rotation = 45; nodes.push(tl);
  tl.x = tailDir === 'right' ? x + w - 8 : x - 22; tl.y = cy - 6;
  numCircle(num, numBg, numFg, x + 26, cy - 22, 44);
  put(T(title, { w: 'Bold', size: 25, color: titleKey, ls: -1, name: '말풍선 제목 ' + title }), x + 88, y + 20);
  put(T(desc, { w: 'Medium', size: 18, rawFill: descFill, ls: -0.5, name: '말풍선 설명 ' + title }), x + 88, y + 60);
  if (mine) { const m = pill('제안', paint('yellow'), 'ink', 14, '제안 칩', 12); m.x = x + w - m.width - 20; m.y = y + 16; }
}
function side(o) {
  const { X, W, logo, name, points, be, beSub, bubbleFill, titleKey, descFill, numBg, numFg, tailDir } = o;
  put(svgIcon(logo, 56, name + ' 로고'), X, 316);
  put(T(name, { paper: true, size: 34, color: 'ink', ls: -1, name: name + ' 이름' }), X + 72, 322);
  const CYS = [470, 600, 730];
  points.forEach(([num, title, desc, mine], j) => bubble({ x: X, cy: CYS[j], w: W, fill: bubbleFill, titleKey, descFill, num, numBg, numFg, title, desc, tailDir, mine }));
  const n = T(be, { paper: true, size: 60, color: 'blue', ls: -2.5, name: name + ' 본전 숫자' });
  put(n, X, 860);
  put(T('이 쓰면 본전\n' + beSub, { w: 'Medium', size: 19, lh: 27, color: 'gray600', ls: -0.5, name: name + ' 본전 설명' }), X + n.width + 14, 868);
}
side({
  X: 175, W: 480, logo: KAKAO_SVG, name: '카카오뱅크', tailDir: 'right',
  bubbleFill: paint('yellow'), titleKey: 'ink', descFill: raw('#5E4D00', 0.9), numBg: paint('ink'), numFg: 'white',
  points: [
    [2, '사장님 뱅킹에서 이체', '개인사업자 170만이 쓰는 뱅킹', false],
    [3, '카카오톡으로 명세서', '직원은 앱을 깔지 않아도 받음', false],
    [4, '외국인 통장으로 월급', '5분 개설, 한패스로 약 200개국 송금', false],
  ],
  be: '927곳', beSub: '고용허가제 사업장의 1.5%',
});
side({
  X: 1265, W: 480, logo: KBANK_SVG, name: '케이뱅크', tailDir: 'left',
  bubbleFill: paint('white'), titleKey: 'ink', descFill: paint('gray600'), numBg: paint('blue'), numFg: 'white',
  points: [
    [1, 'KT 사장이지로 급여 계산', '출퇴근 기록으로 자동 계산', false],
    [2, '사장님통장에서 이체', '계산부터 지급까지 한 흐름', false],
    [5, '급여 기록을 신용평가에', '소상공인 신용평가, 금리 우대에 더하기', true],
  ],
  be: '1,130곳', beSub: '고용허가제 사업장의 1.8%',
});
// 폰 아래 한 줄
{
  const p = pill('기능 40개 중 은행마다 다른 것은 바깥 연결 몇 개뿐', paint('navy'), 'white', 20, '아래 알약', 22);
  p.x = Math.round(960 - p.width / 2); p.y = 996;
}
const srcT = await figma.getNodeByIdAsync('6054:2312');
if (srcT && srcT.type === 'TEXT') { srcT.resize(560, srcT.height); srcT.textAutoResize = 'HEIGHT'; srcT.x = 120; srcT.y = 1080 - 24 - srcT.height; s.appendChild(srcT); }
const grp = figma.group(nodes, s);
grp.name = GROUP;
return { group: grp.id, count: nodes.length };
