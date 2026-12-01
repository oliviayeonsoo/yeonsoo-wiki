// [브리지 작업] 두 은행 적용안 장(6054:2231) 디자인 다듬기 + 부록 장 추가 (2026.12.1)
// 사용자: "연출 너무 좋다, 디자인만 더 개선". 구성(가운데 5단계, 양쪽 연결점, 점선 연결, 본전)은 그대로 둔다.
// 바꾸는 것:
//   가운데 공통 기능을 메인 파랑 판으로(장의 주인공), 단계 번호는 노란 원.
//   양쪽을 은행 색 구역(카카오뱅크 연노랑, 케이뱅크 연파랑)으로 묶고, 연결점 카드에 가운데와 같은 단계 번호 배지.
//   본전 숫자를 크게. 제안 카드는 점선 테두리.
//   가운데 판 아래에 "기능 40개 중 은행마다 다른 것은 바깥 연결 몇 개뿐"(two-bank-plan 2절).
// 사용자가 그룹을 풀고 넣은 'Rectangle 124'와 제목, 부제목, 출처는 건드리지 않는다. 나머지 이전 요소는 숨긴다(지우지 않음).
// 부록 장: 카카오뱅크 외국인 대출 열쇠(제안), 케이뱅크 태국 송금. 건너뛰기로 두 은행 적용안 장 바로 뒤에.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '6054:2231', GROUP = 'IR 두 은행 적용안 그림 (다듬음)';
const KEEP = ['6054:2232', '6054:2233', '6054:2312', '6056:2315'];
const APX_NAME = '부록: 두 은행 적용안 더 보기', APX_GROUP = 'IR 부록 두 은행 더 보기 그림';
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

// ---------- 이전 요소 숨기기 ----------
for (const ch of s.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }
let hidden = 0;
for (const ch of s.children) {
  if (KEEP.includes(ch.id) || ch.name.startsWith(GROUP)) continue;
  if (ch.visible && ch.id.startsWith('6054:')) { ch.visible = false; hidden++; }
}

let nodes = [];
let cur = s;
const put = (n, x, y) => { cur.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(w, h); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }
function chip(txt, bg, fg, size, name) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 14; f.paddingTop = f.paddingBottom = 6; f.cornerRadius = 999; f.fills = paint(bg);
  cur.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}
function badge(num, bg, fg, x, y, size) {
  const d = figma.createEllipse(); d.name = '단계 배지'; d.resize(size, size); d.fills = paint(bg); put(d, x, y);
  const t = T(String(num), { w: 'Bold', size: Math.round(size * 0.5), color: fg, ls: 0, name: '단계 배지 번호' });
  put(t, 0, y + (size - t.height) / 2); center(t, x + size / 2);
}
function dashed(x1, x2, y, key, name) {
  const l = figma.createLine(); l.name = name; l.resize(Math.abs(x2 - x1), 0);
  l.strokes = paint(key); l.strokeWeight = 2.5; l.dashPattern = [6, 6]; l.strokeCap = 'ROUND';
  return put(l, Math.min(x1, x2), y);
}
function dot(x, y, fill, stroke, name) { const d = figma.createEllipse(); d.name = name; d.resize(14, 14); d.fills = paint(fill); if (stroke) { d.strokes = paint(stroke); d.strokeWeight = 3; } return put(d, x - 7, y - 7); }

// ---------- 가운데: 파랑 판 ----------
const MX = 735, MW = 450, TOP = 236, BOT = 960, ROW0 = 330, RH = 92, RS = 108;
const rowY = (i) => ROW0 + i * RS + RH / 2;
{
  const card = put(rect('공통 기능 판', MW, BOT - TOP, paint('blue'), 32), MX, TOP);
  card.effects = SHADOW(0.22);
  const h = chip('페이체크 공통 기능', 'yellow', 'ink', 20, '공통 기능 칩'); h.x = MX + (MW - h.width) / 2; h.y = 262;
  const steps = [['이체 전 점검', '최저임금, 공제 한도'], ['급여 이체', '사장님 통장에서 한 번'], ['모국어 명세서', '직원 나라 말로 도착'], ['지급 확인', '은행이 지급 사실을 기록'], ['급여 기록', '제때 준 월급이 쌓임']];
  steps.forEach(([t, d], i) => {
    const y = ROW0 + i * RS;
    put(rect('단계 바탕 ' + (i + 1), MW - 48, RH, raw('#FFFFFF', 0.1), 18), MX + 24, y);
    badge(i + 1, 'yellow', 'ink', MX + 44, y + (RH - 44) / 2, 44);
    put(T(t, { w: 'Bold', size: 25, color: 'white', ls: -1, name: '단계 ' + t }), MX + 108, y + 15);
    put(T(d, { w: 'Medium', size: 17, rawFill: raw('#FFFFFF', 0.72), ls: -0.5, name: '단계 설명 ' + t }), MX + 108, y + 52);
  });
  const foot = T('기능 40개 중 은행마다 다른 것은\n바깥 연결 몇 개뿐', { w: 'Medium', size: 17, lh: 25, rawFill: raw('#FFFFFF', 0.75), align: 'CENTER', ls: -0.5, name: '공통 기능 아래 글' });
  emph(foot, '바깥 연결 몇 개뿐', 'yellow', 'Bold');
  center(put(foot, 0, 878), MX + MW / 2);
}

// ---------- 양쪽 은행 구역 ----------
function side(o) {
  const { ZX, logo, name, zone, badgeBg, badgeFg, lineKey, points, be, beSub, right } = o;
  const ZW = 560, X = ZX + 28, W = ZW - 56;
  put(rect(name + ' 구역', ZW, BOT - TOP, paint(zone), 32), ZX, TOP);
  put(svgIcon(logo, 52, name + ' 로고'), X, 262);
  put(T(name, { paper: true, size: 30, color: 'ink', ls: -1, name: name + ' 이름' }), X + 66, 268);
  for (const [i, title, desc, mine] of points) {
    const cy = rowY(i), CH = 92, y = cy - CH / 2;
    const c = put(rect(name + ' 연결점 ' + title, W, CH, paint('white'), 18), X, y);
    c.effects = SHADOW(0.06);
    if (mine) { c.strokes = paint('amber'); c.strokeWeight = 2; c.dashPattern = [8, 6]; }
    badge(i + 1, badgeBg, badgeFg, X + 20, y + (CH - 36) / 2, 36);
    put(T(title, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '연결점 ' + title }), X + 72, y + 15);
    put(T(desc, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '연결점 설명 ' + title }), X + 72, y + 51);
    if (mine) { const m = chip('제안', 'yellow', 'ink', 14, '제안 칩'); m.x = X + W - m.width - 16; m.y = y + 14; }
    const a = right ? MX + MW : X + W, b = right ? X : MX;
    dashed(a, b, cy, lineKey, '선 ' + title);
    dot(right ? MX + MW : MX, cy, 'yellow', 'blue', '판 쪽 점');
    dot(right ? X : X + W, cy, 'white', lineKey, '카드 쪽 점');
  }
  // 본전
  put(T('본전', { w: 'SemiBold', size: 18, color: 'gray600', ls: 0, name: name + ' 본전 글' }), X, 858);
  const n = T(be, { paper: true, size: 44, color: 'blue', ls: -2, name: name + ' 본전 숫자' });
  put(n, X, 884);
  put(T(beSub, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: name + ' 본전 설명' }), X + n.width + 14, 906);
}
side({
  ZX: 150, logo: KAKAO_SVG, name: '카카오뱅크', zone: 'yellow50', badgeBg: 'yellow', badgeFg: 'ink', lineKey: 'amber', right: false,
  points: [
    [1, '사장님 뱅킹에서 이체', '개인사업자 170만이 쓰는 뱅킹', false],
    [2, '카카오톡으로 명세서', '직원은 앱을 깔지 않아도 받음', false],
    [3, '외국인 통장으로 월급', '5분 개설, 한패스로 약 200개국 송금', false],
  ],
  be: '927곳', beSub: '고용허가제 사업장의 1.5%',
});
side({
  ZX: 1210, logo: KBANK_SVG, name: '케이뱅크', zone: 'blue50', badgeBg: 'blue', badgeFg: 'white', lineKey: 'blue500', right: true,
  points: [
    [0, 'KT 사장이지로 급여 계산', '출퇴근 기록으로 자동 계산', false],
    [1, '사장님통장에서 이체', '계산부터 지급까지 한 흐름', false],
    [4, '급여 기록을 신용평가에', '소상공인 신용평가, 금리 우대에 더하기', true],
  ],
  be: '1,130곳', beSub: '고용허가제 사업장의 1.8%',
});
// 구역과 판이 겹치지 않게: 카카오 구역 150..710, 판 735..1185, 케이 구역 1210..1770
const grp = figma.group(nodes, s);
grp.name = GROUP;

// ---------- 부록 장 ----------
let apx = figma.getSlideGrid().flat().find((x) => x.name === APX_NAME);
if (!apx) { apx = figma.createSlide(); apx.name = APX_NAME; }
apx.fills = paint('bg');
{
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== apx.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((x, c) => { if (x.id === SLIDE) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, apx);
  figma.setSlideGrid(grid.filter((row) => row.length));
}
apx.isSkippedSlide = true;
for (const ch of apx.children) if (ch.name === APX_GROUP) { ch.visible = false; ch.name = APX_GROUP + ' (이전)'; }
nodes = []; cur = apx;
put(T('부록', { w: 'Bold', size: 18, color: 'blue500', ls: 0, name: '부록 라벨' }), 0, 70); center(nodes[0], 960);
center(put(T('두 은행 적용안 더 보기', { paper: true, size: 32, color: 'blue', align: 'CENTER', name: '제목' }), 0, 100), 960);
center(put(T('발표에서 줄인 두 가지입니다. 질문이 나오면 이 장으로 넘깁니다.', { w: 'Medium', size: 24, lh: 50, rawFill: raw('#0B1F4F', 0.6), align: 'CENTER', name: '부제목' }), 0, 148), 960);
function apxCol(o) {
  const { X, logo, name, zone, head, rows, src } = o;
  const W = 790;
  put(rect(name + ' 구역', W, 720, paint(zone), 32), X, 250);
  put(svgIcon(logo, 52, name + ' 로고'), X + 36, 286);
  put(T(name, { paper: true, size: 28, color: 'ink', ls: -1, name: name + ' 이름' }), X + 102, 294);
  const h = T(head, { paper: true, size: 34, lh: 46, color: 'ink', ls: -1.5, width: W - 72, name: name + ' 큰 글' });
  put(h, X + 36, 370);
  let y = 370 + h.height + 30;
  for (const [title, desc, mine] of rows) {
    const t = T(title, { w: 'Bold', size: 21, color: 'ink', ls: -1, width: W - 72 - (mine ? 70 : 0), name: '줄 ' + title.slice(0, 12) });
    put(t, X + 36, y);
    if (mine) { const m = chip('제안', 'yellow', 'ink', 14, '제안 칩'); m.x = X + W - 36 - m.width; m.y = y; }
    const d = T(desc, { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: W - 72, name: '줄 설명 ' + title.slice(0, 12) });
    put(d, X + 36, y + t.height + 8);
    y += t.height + 8 + d.height + 26;
  }
  put(T(src, { size: 13, lh: 19, color: 'gray400', ls: 0, width: W - 72, name: name + ' 출처' }), X + 36, 900);
}
apxCol({
  X: 150, logo: KAKAO_SVG, name: '카카오뱅크', zone: 'yellow50',
  head: '급여 기록이 미뤄 둔\n외국인 대출을 여는 열쇠가 됩니다',
  rows: [
    ['카카오뱅크는 외국인 대출을 장기 과제로 남겼습니다', '"외국인 전용 신용평가모형이 필요하다"는 이유입니다. 외국인 통장은 2026.10.12에 열었고, 2027년에 예적금, 오픈뱅킹, 대출비교를 더할 계획입니다.', false],
    ['외국인에게 빌려줄 때 가장 궁금한 건 "매달 꾸준히 버는가"입니다', '페이체크의 급여 기록은 은행이 직접 이체한 월급 기록이라 이 질문에 가장 믿을 만한 답이 됩니다. 이 기록을 모형에 쓰자고 제안합니다.', true],
  ],
  src: '자료: 시대일보 2026.10.12(외국인 대출 장기 과제), 이코노미스트 2026.10.12(외국인 통장, 2027년 계획)',
});
apxCol({
  X: 980, logo: KBANK_SVG, name: '케이뱅크', zone: 'blue50',
  head: '송금은 태국부터\n직접 열 수 있습니다',
  rows: [
    ['태국은 E-9 근로자 7위입니다 (21,563명, 7.5%)', '고용허가제로 들어온 태국 근로자가 페이체크로 케이뱅크에 월급 통장을 엽니다.', false],
    ['케이뱅크는 이미 태국 카시콘은행과 손잡았습니다', '2026년 2월 업무협약을 맺고, 한국 취업비자를 받은 태국인 근로자의 계좌 개설과 송금을 준비하고 있습니다. 서비스는 두 나라 제도가 마련되는 대로 구현합니다.', false],
    ['페이체크로 들어오는 태국 직원이 그 첫 고객이 됩니다', '급여 통장과 송금이 한 앱에서 이어집니다.', true],
  ],
  src: '자료: 고용행정통계 2026년 3분기(E-9 국적), 아시아경제 2026.2.3, 블록미디어, 헤럴드경제 2026.2.2(카시콘은행 업무협약)',
});
const g2 = figma.group(nodes, apx);
g2.name = APX_GROUP;
const flat = figma.getSlideGrid().flat();
return { group: grp.id, hidden, appendix: apx.id, apxPos: flat.findIndex((x) => x.id === apx.id) + 1, skipped: apx.isSkippedSlide };
