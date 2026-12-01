// [브리지 작업] IR 새 장 '두 은행 적용안 (러프)' (2026.12.1)
// 대본 11장 "[두 은행 적용안] 한 번 만들어 두 은행에 꽂는다"를 러프로.
// 가운데 페이체크 공통 기능 5단계, 왼쪽 카카오뱅크 연결점 3개, 오른쪽 케이뱅크 연결점 3개를 선으로 잇는다.
// 사실과 숫자 출처: docs/contest-2bank-two-bank-plan.md (카카오뱅크 사업자 170만, 외국인 통장 2만 계좌, 한패스 약 200개국,
//   KT 사장이지 근태와 자동 급여 계산, 케이뱅크 SCB 한도 우대, 본전 927곳 1.5%, 1,130곳 1.8%는 수익 장과 같음)
// 급여 기록을 신용평가에 쓰는 것은 우리 제안이라 '(제안)'으로 적는다. 케이뱅크 최대주주는 'KT 계열 BC카드'(KT라고 쓰지 않음).
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = ['6049:1298', '6049:1850', '6049:2119'], NAME = 'IR 두 은행 적용안 (러프)', GROUP = 'IR 두 은행 적용안 그림';
const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";

const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'],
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
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  t.setRangeFills(i, i + word.length, paint(key));
  if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
}

// ---------- 장 찾기 또는 만들기, 경쟁 우위 장들 뒤 ----------
let s = figma.getSlideGrid().flat().find((x) => x.name === NAME || x.children.some((c) => c.name === GROUP || c.name === GROUP + ' (이전)'));
if (!s) { s = figma.createSlide(); s.name = NAME; }
s.fills = paint('bg');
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
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(w, h); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }
function chip(txt, bg, fg, size, name) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 14; f.paddingTop = f.paddingBottom = 6; f.cornerRadius = 999; f.fills = paint(bg);
  s.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}
function dashed(x1, x2, y, name) {
  const l = figma.createLine(); l.name = name; l.resize(Math.abs(x2 - x1), 0);
  l.strokes = paint('blue200'); l.strokeWeight = 2.5; l.dashPattern = [6, 6];
  return put(l, Math.min(x1, x2), y);
}
function dot(x, y, key, name) { const d = figma.createEllipse(); d.name = name; d.resize(12, 12); d.fills = paint(key); return put(d, x - 6, y - 6); }

// ---------- 제목 (덱 장 제목 형식) ----------
center(put(T('한 번 만들어 두 은행에 꽂습니다', { paper: true, size: 32, color: 'blue', align: 'CENTER', name: '제목' }), 0, 100), 960);
center(put(T('기능은 하나, 연결점만 다릅니다. 두 은행이 이미 가진 서비스에 각각 붙입니다.', { w: 'Medium', size: 24, lh: 50, rawFill: raw('#0B1F4F', 0.6), align: 'CENTER', name: '부제목' }), 0, 148), 960);

// ---------- 가운데: 페이체크 공통 기능 5단계 ----------
const MX = 735, MW = 450, ROW0 = 330, RH = 92, RS = 108;
const rowY = (i) => ROW0 + i * RS + RH / 2; // 각 단계의 가운데 y
{
  const card = put(rect('공통 기능 카드', MW, 640, paint('white'), 28), MX, 250);
  card.strokes = paint('blue200'); card.strokeWeight = 2;
  card.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.08, b: 0.65, a: 0.10 }, offset: { x: 0, y: 16 }, radius: 40, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const h = chip('페이체크 공통 기능', 'blue', 'white', 20, '공통 기능 칩'); h.x = MX + (MW - h.width) / 2; h.y = 270;
  const steps = [['이체 전 점검', '최저임금, 공제 한도'], ['급여 이체', '사장님 통장에서 한 번'], ['모국어 명세서', '직원 나라 말로 도착'], ['지급 확인', '은행이 지급 사실을 기록'], ['급여 기록', '제때 준 월급이 쌓임']];
  steps.forEach(([t, d], i) => {
    const y = ROW0 + i * RS;
    put(rect('단계 바탕 ' + (i + 1), MW - 48, RH, paint('blue50'), 18), MX + 24, y);
    const n = figma.createEllipse(); n.name = '단계 번호 바탕'; n.resize(40, 40); n.fills = paint('blue'); put(n, MX + 44, y + (RH - 40) / 2);
    const nt = T(String(i + 1), { w: 'Bold', size: 20, color: 'white', ls: 0, name: '단계 번호' }); put(nt, 0, y + (RH - nt.height) / 2); center(nt, MX + 64);
    put(T(t, { w: 'Bold', size: 24, color: 'ink', ls: -1, name: '단계 ' + t }), MX + 104, y + 16);
    put(T(d, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '단계 설명 ' + t }), MX + 104, y + 52);
  });
}

// ---------- 양쪽 연결점 ----------
function side(o) {
  const { X, W, logo, name, color, points, tail, tailSub, right } = o;
  put(svgIcon(logo, 56, name + ' 로고'), X, 254);
  put(T(name, { paper: true, size: 30, color: 'ink', ls: -1, name: name + ' 이름' }), X + 72, 262);
  for (const [i, title, desc, mine] of points) {
    const cy = rowY(i), CH = 92, y = cy - CH / 2;
    const c = put(rect(name + ' 연결점 ' + title, W, CH, paint('white'), 18), X, y);
    c.strokes = mine ? paint('yellow') : paint('border'); c.strokeWeight = mine ? 2.5 : 1.5;
    put(T(title, { w: 'Bold', size: 21, color: 'ink', ls: -1, name: '연결점 ' + title }), X + 22, y + 16);
    put(T(desc, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '연결점 설명 ' + title }), X + 22, y + 52);
    if (mine) { const m = chip('제안', 'yellow', 'ink', 14, '제안 칩'); m.x = X + W - m.width - 16; m.y = y + 14; }
    if (right) { dashed(MX + MW, X, cy, '선 ' + title); dot(MX + MW, cy, 'blue', '점'); dot(X, cy, 'blue200', '점'); }
    else { dashed(X + W, MX, cy, '선 ' + title); dot(MX, cy, 'blue', '점'); dot(X + W, cy, 'blue200', '점'); }
  }
  const t = T(tail, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: name + ' 본전' });
  emph(t, tail.match(/[\d,]+곳/)[0], 'blue');
  put(t, X, 860);
  put(T(tailSub, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: name + ' 본전 설명' }), X, 896);
}
side({
  X: 150, W: 500, logo: KAKAO_SVG, name: '카카오뱅크', right: false,
  points: [
    [1, '사장님 뱅킹에서 이체', '개인사업자 170만이 쓰는 뱅킹', false],
    [2, '카카오톡으로 명세서', '직원은 앱을 깔지 않아도 받음', false],
    [3, '외국인 통장으로 월급', '5분 개설, 한패스로 약 200개국 송금', false],
  ],
  tail: '본전 927곳', tailSub: '고용허가제 사업장의 1.5%',
});
side({
  X: 1270, W: 500, logo: KBANK_SVG, name: '케이뱅크', right: true,
  points: [
    [0, 'KT 사장이지로 급여 계산', '출퇴근 기록으로 자동 계산', false],
    [1, '사장님통장에서 이체', '계산부터 지급까지 한 흐름', false],
    [4, '급여 기록을 신용평가에', '소상공인 신용평가, 금리 우대에 더하기', true],
  ],
  tail: '본전 1,130곳', tailSub: '고용허가제 사업장의 1.8%',
});

put(T('자료: 이코노미스트 2026.11.2(카카오뱅크 개인사업자 170만), 이코노미스트, 시대일보 2026.10.12(외국인 통장, 한패스 송금), 전자신문 2026.5.11(KT 사장이지 근태, 급여 계산), 허프포스트코리아(케이뱅크 소상공인 신용평가 한도 우대). 본전 계산은 수익 장과 같음.', { size: 12, color: 'gray400', ls: 0, name: '출처' }), 120, 1032);

const grp = figma.group(nodes, s);
grp.name = GROUP;
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === s.id) + 1;
return { slide: s.id, pos, group: grp.id, count: nodes.length };
