// [브리지 작업] 두 은행 적용안 장(6054:2231)을 '폰 두 대' 장면으로 다시 (2026.12.2)
// 사용자 요청: 가운데 목업 화면 두 개(왼쪽 카카오뱅크, 오른쪽 케이뱅크에 적용되는 대표 화면), 그다음 1~5 번호.
// 레퍼런스: 가운데 폰 두 대 + 화면 위 번호 배지 + 옆에 반투명 패널 + 점선 곡선 연결.
// 왼쪽 폰: 직원이 카카오톡 알림톡으로 받는 명세서(화면 지도서 E1 문구) + '외국인 통장으로 월급 받기' 버튼(두 은행 적용안 문서 3절).
// 오른쪽 폰: 사장님 이체 확인 화면(덱의 S4 폰 2196:2615 복제) + 떠 있는 카드 2개(사장이지 연동 문구는 화면 지도서 S2, 성실 지급 문구는 S6).
// 패널 문구, 본전 숫자, 출처는 이전 그림(ir-10d)과 같다. 케이뱅크 ①만 사장이지 문구를 그대로 둔다.
// 사용자가 넣은 배경 'Rectangle 124', 제목, 부제목, 출처는 그대로 둔다. 이전 그룹은 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6054:2231', GROUP = 'IR 두 은행 적용안 그림 (폰 두 대)';
const KPHONE = '4005:1188', BPHONE = '2196:2615';
const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const s = await figma.getNodeByIdAsync(SLIDE);
if (!s || s.type !== 'SLIDE') throw new Error('두 은행 적용안 장을 찾지 못함');
const kSrc = await figma.getNodeByIdAsync(KPHONE), bSrc = await figma.getNodeByIdAsync(BPHONE);
if (!kSrc || !bSrc) throw new Error('폰 목업 원본을 찾지 못함');
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  line: ['#DCDCDC', '뉴트럴/line'], white: ['#FFFFFF', null], navy: ['#0B1F4F', null],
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
const SHADOW = (a, y, r) => ({ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a }, offset: { x: 0, y }, radius: r, spread: 0, visible: true, blendMode: 'NORMAL' });
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }

// 이전 그림 숨기기
for (const ch of s.children) if (ch.visible && ch.name.startsWith('IR 두 은행 적용안 그림')) { ch.visible = false; if (!ch.name.endsWith('(이전)')) ch.name = ch.name + ' (이전)'; }

const nodes = [];
const put = (n, x, y) => { s.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
const SX = s.absoluteTransform[0][2], SY = s.absoluteTransform[1][2];
const box = (n) => { const b = n.absoluteBoundingBox; return { x: b.x - SX, y: b.y - SY, w: b.width, h: b.height, cy: b.y - SY + b.height / 2 }; };
function pill(txt, bg, fg, size, name, padX) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = padX || 16; f.paddingTop = f.paddingBottom = 8; f.cornerRadius = 999; f.fills = bg;
  s.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}

// ---------- 폰 뒤 흰 빛 ----------
{
  const g = figma.createEllipse(); g.name = '폰 뒤 빛'; g.resize(980, 620); g.fills = raw('#FFFFFF', 0.6);
  g.effects = [{ type: 'LAYER_BLUR', radius: 120, visible: true }];
  put(g, 960 - 490, 380);
}

// ---------- 머리 아래 한 줄: 공통 기능 5단계 (이전 그림과 같음) ----------
{
  const lab = pill('페이체크 공통 기능', paint('blue'), 'white', 18, '공통 기능 칩', 16);
  const line = T('1 이체 전 점검   →   2 급여 이체   →   3 모국어 명세서   →   4 지급 확인   →   5 급여 기록', { w: 'SemiBold', size: 22, color: 'blue', ls: -0.5, name: '공통 기능 5단계' });
  const total = lab.width + 20 + line.width;
  lab.x = Math.round(960 - total / 2); lab.y = 218 + (line.height - lab.height) / 2;
  put(line, lab.x + lab.width + 20, 218);
}

const PY = 300, PW = 375;

// ---------- 왼쪽 폰: 카카오톡 알림톡 (직원) ----------
const kAnchors = {};
let kScreen;
{
  const p = kSrc.clone(); p.name = '카카오뱅크 폰 (카카오톡 알림톡)'; p.visible = true;
  s.appendChild(p); nodes.push(p);
  const scr = p.findOne((n) => n.type === 'FRAME' && n.name === 'E2 모국어 명세서');
  if (!scr) throw new Error('E2 화면 프레임을 찾지 못함');
  kScreen = scr;
  for (const ch of scr.children) if (!(ch.name === '9:41' || ch.name === 'Rectangle')) ch.visible = false;
  scr.fills = raw('#B2C7D9');
  const add = (n, x, y) => { scr.appendChild(n); n.x = x; n.y = y; return n; };
  // 대화방 머리
  add(T('‹', { w: 'Medium', size: 30, color: 'ink', ls: 0, name: '뒤로' }), 18, 56);
  add(T('카카오뱅크', { w: 'Bold', size: 19, color: 'ink', ls: -0.5, name: '대화방 이름' }), 44, 64);
  // 보낸 곳 프로필
  add(svgIcon(KAKAO_SVG, 40, '프로필 카카오뱅크'), 16, 130);
  add(T('카카오뱅크', { w: 'Medium', size: 13, rawFill: raw('#1E1E1E', 0.75), ls: -0.5, name: '보낸 곳 이름' }), 66, 128);
  // 알림톡 말풍선
  const BX = 66, BY = 150, BW = 320;
  const b = figma.createFrame(); b.name = '알림톡 말풍선'; b.resize(BW, 388); b.cornerRadius = 18; b.clipsContent = true; b.fills = paint('white');
  add(b, BX, BY);
  const bAdd = (n, x, y) => { b.appendChild(n); n.x = x; n.y = y; return n; };
  const head = figma.createRectangle(); head.name = '알림톡 머리'; head.resize(BW, 52); head.fills = paint('yellow'); bAdd(head, 0, 0);
  bAdd(T('알림톡 도착', { w: 'Bold', size: 15, rawFill: raw('#3C1E1E'), ls: -0.5, name: '알림톡 도착' }), 20, 16);
  bAdd(T('Bảng lương tháng 9 đã đến', { w: 'Bold', size: 20, color: 'ink', ls: -0.5, name: '베트남어 제목' }), 20, 72);
  bAdd(T('9월 급여명세서가 도착했어요', { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '한국어 제목' }), 20, 102);
  const sender = bAdd(T('카카오뱅크 사업자 통장에서 보낸 급여', { w: 'Regular', size: 14, color: 'gray400', ls: -0.5, name: '보낸 통장' }), 20, 128);
  const hr = figma.createRectangle(); hr.name = '구분선'; hr.resize(BW - 40, 1); hr.fills = paint('line'); bAdd(hr, 20, 158);
  bAdd(T('2,380,000원', { w: 'Bold', size: 32, color: 'ink', ls: -1, name: '금액' }), 20, 172);
  const dot = figma.createEllipse(); dot.name = '확인 점'; dot.resize(18, 18); dot.fills = paint('blue'); bAdd(dot, 20, 225);
  { const ck = figma.createVector(); ck.name = '확인 표시'; ck.vectorPaths = [{ windingRule: 'NONE', data: 'M 0 4 L 3.5 7.5 L 10 0' }];
    ck.fills = []; ck.strokes = paint('white'); ck.strokeWeight = 2; ck.strokeCap = 'ROUND'; ck.strokeJoin = 'ROUND'; bAdd(ck, 24, 230); }
  bAdd(T('입금 확인 완료', { w: 'SemiBold', size: 16, color: 'blue', ls: -0.5, name: '입금 확인 완료' }), 46, 222);
  const b1 = figma.createRectangle(); b1.name = '버튼 명세서 보기'; b1.resize(BW - 40, 50); b1.cornerRadius = 10; b1.fills = raw('#F1F1F1'); bAdd(b1, 20, 258);
  const b1t = T('명세서 보기', { w: 'SemiBold', size: 17, color: 'ink', ls: -0.5, name: '명세서 보기' }); bAdd(b1t, 0, 258 + (50 - b1t.height) / 2); b1t.x = Math.round(BW / 2 - b1t.width / 2);
  const b2 = figma.createRectangle(); b2.name = '버튼 외국인 통장'; b2.resize(BW - 40, 50); b2.cornerRadius = 10; b2.fills = paint('yellow'); bAdd(b2, 20, 318);
  const b2t = T('외국인 통장으로 월급 받기', { w: 'Bold', size: 17, color: 'ink', ls: -0.5, name: '외국인 통장으로 월급 받기' });
  const b2i = svgIcon(KAKAO_SVG, 22, '버튼 로고');
  const bw = b2i.width + 8 + b2t.width, bx0 = Math.round(BW / 2 - bw / 2);
  bAdd(b2i, bx0, 318 + 14); bAdd(b2t, bx0 + b2i.width + 8, 318 + (50 - b2t.height) / 2);
  add(T('오후 2:02', { w: 'Regular', size: 12, rawFill: raw('#1E1E1E', 0.55), ls: 0, name: '보낸 시각' }), BX + BW + 4, BY + 388 - 18);
  // 아래 입력창
  const bar = figma.createRectangle(); bar.name = '입력 바'; bar.resize(442, 70); bar.fills = paint('white'); add(bar, 0, 891);
  add(T('+', { w: 'Regular', size: 28, color: 'gray400', ls: 0, name: '더하기' }), 18, 905);
  const inp = figma.createRectangle(); inp.name = '입력칸'; inp.resize(330, 40); inp.cornerRadius = 20; inp.fills = raw('#F2F2F2'); add(inp, 52, 906);
  p.rescale(PW / p.width);
  p.x = Math.round(960 - 15 - PW); p.y = PY;
  kAnchors[2] = sender; kAnchors[3] = b1; kAnchors[4] = b2;
}

// ---------- 오른쪽 폰: 사장님 이체 확인 (S4 복제) ----------
let bScreen, bWarn;
{
  const p = bSrc.clone(); p.name = '케이뱅크 폰 (사장님 이체 확인)'; p.visible = true;
  s.appendChild(p); nodes.push(p);
  p.rescale(PW / p.width);
  p.x = 960 + 15; p.y = PY;
  bScreen = p.findOne((n) => n.type === 'FRAME' && n.name === 'S4 이체 확인 (경고와 4대보험)');
  if (!bScreen) throw new Error('S4 화면 프레임을 찾지 못함');
  bWarn = bScreen.findOne((n) => n.type === 'TEXT' && n.characters === '이체 전에 확인해 주세요');
  if (!bWarn) throw new Error('경고 문구를 찾지 못함');
}

// ---------- 오른쪽 폰 위에 떠 있는 카드 2개 ----------
function floatCard(o) {
  const f = figma.createFrame(); f.name = o.name; f.resize(o.w, o.h); f.cornerRadius = 20; f.fills = paint('white');
  f.effects = [SHADOW(0.18, 14, 34)];
  if (o.dashed) { f.strokes = paint('amber'); f.strokeWeight = 2; f.dashPattern = [7, 5]; }
  put(f, o.x, o.y);
  const lab = T(o.label, { w: 'SemiBold', size: 14, color: o.labelColor, ls: -0.5, name: o.name + ' 머리' }); f.appendChild(lab); lab.x = 20; lab.y = 14;
  const main = T(o.text, { w: 'Bold', size: 17, color: 'ink', ls: -0.5, name: o.name + ' 본문' }); f.appendChild(main); main.x = 20; main.y = 38;
  return f;
}
const fc1 = floatCard({ name: '떠 있는 카드 사장이지', x: 1100, y: 282, w: 290, h: 76, label: 'KT 사장이지 연동', labelColor: 'blue', text: '출퇴근 기록과 급여 계산값을 불러와요' });
const fc5 = floatCard({ name: '떠 있는 카드 성실 지급', x: 1100, y: 852, w: 290, h: 76, label: '성실 지급 12개월째', labelColor: 'amber', text: '사업자 대출 금리 우대 대상이에요', dashed: true });
for (const f of [fc1, fc5]) { const m = f.children[1]; if (m.width > f.width - 40) { m.resize(f.width - 40, m.height); m.textAutoResize = 'HEIGHT'; } }

// ---------- 옆 패널 + 점선 + 번호 배지 ----------
function curve(x0, y0, x1, y1, stroke, name) {
  const v = figma.createVector(); v.name = name;
  const minX = Math.min(x0, x1), minY = Math.min(y0, y1);
  const ax = x0 - minX, ay = y0 - minY, bx = x1 - minX, by = y1 - minY, mx = (ax + bx) / 2;
  v.vectorPaths = [{ windingRule: 'NONE', data: `M ${ax} ${ay} C ${mx} ${ay} ${mx} ${by} ${bx} ${by}` }];
  v.fills = []; v.strokes = stroke; v.strokeWeight = 2; v.dashPattern = [6, 6]; v.strokeCap = 'ROUND';
  put(v, minX, minY);
  const d = figma.createEllipse(); d.name = name + ' 점'; d.resize(10, 10); d.fills = stroke; put(d, x0 - 5, y0 - 5);
}
function badge(num, cx, cy, bg, fg) {
  const d = figma.createEllipse(); d.name = '번호 배지 ' + num; d.resize(46, 46); d.fills = bg;
  d.strokes = paint('white'); d.strokeWeight = 3; d.strokeAlign = 'OUTSIDE'; d.effects = [SHADOW(0.25, 6, 14)];
  put(d, cx - 23, cy - 23);
  const t = T(String(num), { w: 'Bold', size: 23, color: fg, ls: 0, name: '번호 ' + num });
  put(t, 0, cy - t.height / 2); center(t, cx);
}
const PH = 116, PYS = [450, 590, 730];
function panel(o) {
  const { X, W, y, num, bg, fg, title, desc, mine } = o;
  const r = figma.createRectangle(); r.name = '패널 ' + title; r.resize(W, PH); r.cornerRadius = 28;
  r.fills = raw('#FFFFFF', 0.72);
  r.strokes = mine ? paint('amber') : raw('#FFFFFF', 1); r.strokeWeight = mine ? 2 : 1.5;
  if (mine) r.dashPattern = [8, 6];
  r.effects = [SHADOW(0.08, 12, 30), { type: 'BACKGROUND_BLUR', radius: 20, visible: true }];
  put(r, X, y);
  const c = figma.createEllipse(); c.name = '패널 번호 원'; c.resize(48, 48); c.fills = bg; put(c, X + 22, y + (PH - 48) / 2);
  const n = T(String(num), { w: 'Bold', size: 24, color: fg, ls: 0, name: '패널 번호 ' + num }); put(n, 0, y + (PH - n.height) / 2); center(n, X + 46);
  put(T(title, { w: 'Bold', size: 23, color: 'ink', ls: -1, name: '패널 제목 ' + title }), X + 86, y + 24);
  put(T(desc, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, width: W - 106, name: '패널 설명 ' + title }), X + 86, y + 62);
  if (mine) { const m = pill('제안', paint('yellow'), 'ink', 14, '제안 칩', 12); m.x = X + W - m.width - 18; m.y = y + 18; }
}
function header(X, logo, name, be, beSub) {
  put(svgIcon(logo, 44, name + ' 로고'), X, 290);
  put(T(name, { paper: true, size: 30, color: 'ink', ls: -1, name: name + ' 이름' }), X + 58, 294);
  const n = T(be, { paper: true, size: 52, color: 'blue', ls: -2, name: name + ' 본전 숫자' }); put(n, X, 350);
  put(T('이 쓰면 본전\n' + beSub, { w: 'Medium', size: 17, lh: 24, color: 'gray600', ls: -0.5, name: name + ' 본전 설명' }), X + n.width + 12, 360);
}

// 카카오뱅크 (왼쪽)
{
  const X = 100, W = 400;
  header(X, KAKAO_SVG, '카카오뱅크', '927곳', '고용허가제 사업장의 1.5%');
  const pts = [
    [2, '사장님 뱅킹에서 이체', '개인사업자 170만이 쓰는 뱅킹'],
    [3, '카카오톡으로 명세서', '직원은 앱을 깔지 않아도 받음'],
    [4, '외국인 통장으로 월급', '5분 개설, 한패스로 약 200개국 송금'],
  ];
  const edgeX = box(kScreen).x;
  pts.forEach(([num, title, desc], j) => {
    const y = PYS[j];
    panel({ X, W, y, num, bg: paint('yellow'), fg: 'ink', title, desc });
    const ay = box(kAnchors[num]).cy;
    curve(X + W, y + PH / 2, edgeX - 23, ay, raw('#1E1E1E', 0.45), '연결선 카카오 ' + num);
    badge(num, edgeX, ay, paint('yellow'), 'ink');
  });
}
// 케이뱅크 (오른쪽)
{
  const X = 1420, W = 400;
  header(X, KBANK_SVG, '케이뱅크', '1,130곳', '고용허가제 사업장의 1.8%');
  const scrRight = box(bScreen).x + box(bScreen).w;
  const anchors = [
    [1, 'KT 사장이지로 급여 계산', '출퇴근 기록으로 자동 계산', false, box(fc1).x + box(fc1).w, box(fc1).cy],
    [2, '사장님통장에서 이체', '계산부터 지급까지 한 흐름', false, scrRight, box(bWarn).cy],
    [5, '급여 기록을 신용평가에', '소상공인 신용평가, 금리 우대에 더하기', true, box(fc5).x + box(fc5).w, box(fc5).cy],
  ];
  anchors.forEach(([num, title, desc, mine, ax, ay], j) => {
    const y = PYS[j];
    panel({ X, W, y, num, bg: paint('blue'), fg: 'white', title, desc, mine });
    curve(X, y + PH / 2, ax + 23, ay, paint('blue500'), '연결선 케이 ' + num);
    badge(num, ax, ay, paint('blue'), 'white');
  });
}

// 출처는 왼쪽 아래, 폰과 겹치지 않게 폭을 줄인다
const srcT = await figma.getNodeByIdAsync('6054:2312');
if (srcT && srcT.type === 'TEXT') { srcT.resize(440, srcT.height); srcT.textAutoResize = 'HEIGHT'; srcT.x = 100; srcT.y = 1080 - 24 - srcT.height; s.appendChild(srcT); }

const grp = figma.group(nodes, s);
grp.name = GROUP;
let shot = null;
try { await png(s, 'two_bank_mockups', 0.8); shot = 'ok'; } catch (e) { shot = 'png 실패: ' + e.message; }
return { group: grp.id, count: nodes.length, shot, srcBottom: srcT ? srcT.y + srcT.height : null };
