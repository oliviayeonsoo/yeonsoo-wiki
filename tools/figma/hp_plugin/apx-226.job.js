// [부록 공통] IR 덱 부록 장(A1~A19) 작업이 같이 쓰는 함수. build.sh가 각 장 코드 앞에 붙여 브리지 작업 파일을 만든다.
// 스타일은 기존 부록 장(6056:2410, 6069:3824)과 같게: 회색 배경, 파랑 제목, 회색 부제목, 선으로 나눈 표, 아래 출처.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  red: ['#E5484D', '상태/red-500'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', null],
};
const bankCol = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
const V = {};
if (bankCol) for (const id of bankCol.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(key) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  return [p];
}
const raw = (hex, opacity) => [{ type: 'SOLID', color: rgb(hex), opacity: opacity == null ? 1 : opacity }];
const NAVY60 = () => raw('#0B1F4F', 0.6);
const comma = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// 부록 글자 키우기(2026.12.3 사용자 요청): SCALE_UP을 켜면 24 미만 글자를 키운다(20~23은 +2, 19 이하는 +3). 줄 높이도 같은 비율로.
let SCALE_UP = false;
const upSize = (s) => (!SCALE_UP || s >= 24 ? s : s + (s >= 20 ? 2 : 3));
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  const s0 = o.size || 18, s1 = upSize(s0);
  t.fontSize = s1;
  if (o.lh) o = { ...o, lh: Math.round(o.lh * s1 / s0) };
  t.fills = o.rawFill || paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  let from = 0, hit = false;
  while (true) {
    const i = t.characters.indexOf(word, from);
    if (i < 0) break;
    hit = true;
    if (key) t.setRangeFills(i, i + word.length, paint(key));
    if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
    from = i + word.length;
  }
  if (!hit) throw new Error('강조할 말이 없음: ' + word);
  return t;
}
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }

let nodes = [], cur = null;
const put = (n, x, y) => { cur.appendChild(n); n.x = Math.round(x); n.y = Math.round(y); nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(Math.max(1, w), Math.max(1, h)); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function pill(txt, o = {}) {
  const f = figma.createFrame(); f.name = o.name || ('칩 ' + txt);
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = o.padX == null ? 12 : o.padX; f.paddingTop = f.paddingBottom = o.padY == null ? 5 : o.padY;
  f.cornerRadius = 999; f.fills = o.fill || paint('blue50');
  if (o.stroke) { f.strokes = o.stroke; f.strokeWeight = 1.5; }
  f.appendChild(T(txt, { w: o.w || 'Bold', size: o.size || 14, color: o.color || 'blue', rawFill: o.textFill, ls: -0.5 }));
  return f;
}
function hline(x, y, w, name, key, weight) { return put(rect(name || '구분선', w, weight || 1, paint(key || 'line')), x, y); }
function vline(x, y, h, name) { return put(rect(name || '세로선', 1, h, paint('line')), x, y); }
function arrowR(x0, y, x1, key, name) {
  const len = Math.round(x1 - x0);
  const v = figma.createVector(); v.name = name || '화살표';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 7 L ${len} 7 M ${len - 9} 1 L ${len} 7 L ${len - 9} 13` }];
  v.strokes = paint(key || 'gray400'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  return put(v, x0, y - 7);
}
function arrowD(x, y0, y1, key, name) {
  const len = Math.round(y1 - y0);
  const v = figma.createVector(); v.name = name || '화살표';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 7 0 L 7 ${len} M 1 ${len - 9} L 7 ${len} L 13 ${len - 9}` }];
  v.strokes = paint(key || 'gray400'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  return put(v, x - 7, y0);
}
function dot(x, y, d, key, name) { const c = figma.createEllipse(); c.name = name || '점'; c.resize(d, d); c.fills = paint(key); return put(c, x, y); }

// 셀 값: 문자열 또는 {t, w, color, size, paper, emph:[[word,key,w]]}
function cellText(v, o) {
  const c = typeof v === 'string' ? { t: v } : v;
  const t = T(c.t, { w: c.w || o.w || 'Medium', size: c.size || o.size, lh: c.lh || o.lh, color: c.color || o.color || 'gray600', paper: c.paper, ls: -0.5, width: o.width, align: o.align, name: o.name });
  if (c.emph) for (const [word, key, w] of c.emph) emph(t, word, key, w);
  return t;
}
// 표: 선으로만 나눈다. cols = [{w, head, align}], rows = [[cell...]], hi = 강조할 행 번호들
function table(x, y, cols, rows, o = {}) {
  const size = o.size || 17, lh = o.lh || Math.round(size * 1.45), pad = o.pad == null ? 12 : o.pad, gap = o.gap == null ? 20 : o.gap;
  const W = cols.reduce((s, c) => s + c.w, 0);
  let yy = y;
  if (cols.some((c) => c.head)) {
    let xx = x, hh = 0;
    for (const c of cols) {
      if (c.head) { const h = put(T(c.head, { w: 'Bold', size: o.headSize || 15, color: 'gray400', ls: -0.3, width: c.w - gap, align: c.align, name: '표 머리 ' + c.head }), xx, yy); hh = Math.max(hh, h.height); }
      xx += c.w;
    }
    yy += hh + 10;
    hline(x, yy, W, '표 머리 선', 'ink', 1.5);
  }
  rows.forEach((row, ri) => {
    const cells = [];
    let xx = x, rh = 0;
    row.forEach((v, ci) => {
      const col = cols[ci];
      const first = ci === 0 && o.firstBold !== false;
      const t = cellText(v, { w: first ? 'SemiBold' : 'Medium', size, lh, color: first ? 'ink' : 'gray600', width: col.w - gap, align: col.align, name: '표 ' + ri + '-' + ci });
      cells.push([t, xx]); rh = Math.max(rh, t.height); xx += col.w;
    });
    const top = yy;
    if (o.hi && o.hi.includes(ri)) put(rect('표 강조 바탕', W + 24, rh + pad * 2, paint(o.hiFill || 'blue50'), 10), x - 12, top + 1);
    for (const [t, cx] of cells) put(t, cx, top + pad);
    yy = top + rh + pad * 2;
    if (ri < rows.length - 1) hline(x, yy, W, '표 행 선');
  });
  return yy;
}

// ------- 부록 장 찾기, 머리 그리기 -------
async function apxSlide(key) {
  const sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === key);
  if (!sl) throw new Error('부록 장을 찾지 못함: ' + key + ' (183 작업을 먼저)');
  return sl;
}
function begin(sl, G) {
  for (const ch of sl.children) if (ch.visible && ch.name === G) { ch.visible = false; ch.name = G + ' (이전)'; }
  nodes = []; cur = sl;
}
function header(title, sub) {
  center(put(T(title, { paper: true, size: 32, color: 'blue', align: 'CENTER', name: '제목' }), 0, 100), 960);
  if (sub) center(put(T(sub, { w: 'Medium', size: 22, lh: 44, rawFill: NAVY60(), align: 'CENTER', name: '부제목' }), 0, 148), 960);
}
function sectionTitle(txt, x, y, o = {}) { return put(T(txt, { w: 'Bold', size: o.size || 21, color: o.color || 'ink', ls: -1, name: '소제목 ' + txt }), x, y); }
function source(txt) { const t = put(T(txt, { size: 13, lh: 19, color: 'gray400', ls: 0, width: 1620, name: '출처' }), 150, 0); t.y = 1048 - Math.round(t.height); return t; }
function finish(G) { const g = figma.group(nodes, cur); g.name = G; return g; }

// ------- 이어서 장 만들기: afterKey 장 바로 뒤에 새 장(건너뛰기)과 번호표를 만든다. 이미 있으면 그대로 돌려준다 -------
async function apxAfter(key, afterKey, section) {
  let sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === key);
  if (sl) return sl;
  const prev = await apxSlide(afterKey);
  sl = figma.createSlide(); sl.fills = paint('bg'); sl.setPluginData('apx', key);
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === prev.id) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = true;
  nodes = []; cur = sl;
  const tag = put(pill(key.split('-')[0] + ' 이어서', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 ' + key }), 80, 52);
  put(T(section, { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  figma.group(nodes, sl).name = 'IR 부록 번호표';
  return sl;
}
function swatch(x, y, key, label) {
  put(rect('범례 ' + label, 16, 16, paint(key), 4), x, y + 2);
  return put(T(label, { w: 'Medium', size: 15, color: 'gray600', ls: -0.3, name: '범례 글 ' + label }), x + 24, y);
}
const out = {};
// ===== UP =====
{
// 이 뒤 장 코드들의 글자를 키운다(lib.js T 참고).
SCALE_UP = true;
}
// ===== A10 =====
{
// A10 토스 비교 전체 (1/2): 다섯 줄 비교표와 토스 서비스 상태. 출처: docs/contest-2bank-why-not-toss.md 2절, toss-compare.md 2절
const sl = await apxSlide('A10'), G = 'IR 부록 A10 토스 비교';
begin(sl, G);
header('토스 비교 전체', '외국인 고객 모으기는 토스가 앞서 있습니다. 두 은행은 같은 길이 아니라 사장님이라는 다른 길로 갑니다.');

const X = 150;
// 머리: 토스 / 두 은행
const C1 = 230, C2 = 640, C3 = 750;
put(T('토스 (앱 + 토스뱅크)', { w: 'Bold', size: 18, color: 'gray600', ls: -0.5, name: '머리 토스' }), X + C1, 236);
put(svgIcon(KAKAO_SVG, 24, '카카오뱅크 로고'), X + C1 + C2, 234);
put(svgIcon(KBANK_SVG, 24, '케이뱅크 로고'), X + C1 + C2 + 32, 234);
put(T('카카오뱅크와 케이뱅크 (페이체크를 붙이면)', { w: 'Bold', size: 18, color: 'blue', ls: -0.5, name: '머리 두 은행' }), X + C1 + C2 + 68, 236);
hline(X, 274, C1 + C2 + C3, '머리 선', 'ink', 1.5);
const ours = (t, e) => ({ t, w: 'Medium', color: 'ink', emph: e });
const end = table(X, 274, [{ w: C1 }, { w: C2 }, { w: C3 }], [
  ['데려오는 방법', '외국인이 스스로 앱을 깔고 가입. 외국어 앱 5개, 송금 수수료 이벤트, 유학생 카드, 안산 대면 라운지로 한 명씩 찾아감',
    ours('사장님 한 명이 급여를 이체하면 외국인 직원 평균 4.52명이 함께 들어옴. 사업장 단위로, 매달 월급날마다', [['외국인 직원 평균 4.52명이 함께 들어옴', 'blue', 'Bold']])],
  ['사장님 고객', '개인사업자 통장과 카드는 2026년 1월 출시. 개인사업자 대출 1조 3,372억 원, 2년 전 1조 6,345억 원에서 줄어 인터넷은행 3위',
    ours('인터넷은행 사장님 대출 1, 2위 (카카오뱅크 3조 6,870억, 케이뱅크 3조 3,015억). 카카오뱅크 개인사업자 뱅킹 170만, KT 사장이지 10만', [['1, 2위', 'blue', 'Bold']])],
  ['급여가 시작되는 곳', '사장님이 숫자를 직접 입력하는 명세서 (2021 시작). 급여 이체 연결, 외국어 명세서 자료 없음',
    ours('케이뱅크: 사장이지 근태로 계산, 케이뱅크로 지급, 모국어 명세서까지 한 그룹 안에서 (최대주주 BC카드). 카카오뱅크: 사업자 통장 이체 순간이 곧 명세서 (제안)', [['케이뱅크:', 'ink', 'Bold'], ['카카오뱅크:', 'ink', 'Bold']])],
  ['외국인 대출', '신용대출, 마이너스통장, 사장님 대출은 외국인 이용 불가 (2022 발표). 이후 출시 자료 없음',
    ours('카카오뱅크는 외국인 대출을 "전용 신용평가모형 필요"로 미뤄 둠, 케이뱅크는 비금융정보 신용평가(SCB) 운영. 은행이 직접 이체한 월급 기록이 그 빈칸을 채움 (제안)', [['은행이 직접 이체한 월급 기록', 'blue', 'Bold']])],
  ['송금', '50개국. 20만 원 이상 수수료 0원은 2026.12.31까지 이벤트. 네팔, 캄보디아, 미얀마는 기사에서 확인 안 됨',
    ours('송금 가격이 아니라 시점: 월급이 들어오는 바로 그 화면에서 권함. 토스 송금은 월급을 다른 은행에서 받은 뒤 한 번 옮겨야 씀', [['월급이 들어오는 바로 그 화면에서 권함', 'blue', 'Bold']])],
], { size: 18, lh: 27, pad: 14, firstBold: true });

// 아래: 토스 서비스 상태
const SY = end + 34;
sectionTitle('토스가 외국인에게 하는 것, 상태별 (공개 자료 기준)', X, SY);
const st = [
  ['운영 중', 'blue', '다국어 앱 5개, 토스뱅크 외국인 계좌(2022~), 외국인 송금 50개국, 유학생 선불카드'],
  ['계획', 'amber', '안산 글로벌 라운지(2026년 12월 예정), 네팔어 등 추가 언어, 토스뱅크 송금 베트남 동과 태국 바트'],
  ['소식 없음', 'gray400', '급여명세서의 주급, 일급, 5인 초과 확대 (2021년 발표 뒤 공개 자료 없음)'],
  ['하지 않음', 'red', '외국인 무담보 대출 (2022년 발표 기준)'],
];
const CW = 405;
st.forEach(([k, key, txt], i) => {
  const x = X + i * CW;
  put(pill(k, { fill: paint(key === 'blue' ? 'blue50' : key === 'amber' ? 'yellow50' : key === 'red' ? 'white' : 'border'), color: key === 'gray400' ? 'gray600' : key, size: 14, stroke: key === 'red' ? paint('red') : null, name: '상태 ' + k }), x, SY + 44);
  put(T(txt, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.4, width: CW - 30, name: '상태 설명 ' + k }), x, SY + 86);
});

source('자료: 토스피드 2025.7.1(외국인 가입자 46만), 2025.11.3(다국어 5개), 2025.12.2와 2026.4.10(외국인 송금, 수수료 이벤트), 2021.11.25(사장님 급여명세서), MTN 2022.5.2(외국인 계좌, 대출 불가), 2026.8.18(안산 라운지), 토스 뉴스룸 2026.8.27(유학생 선불카드), 더팩트 2026.6.1(토스뱅크 개인사업자 통장), 뉴스토마토 2026.9.21(개인사업자 대출 잔액, 2026년 6월 말), 이코노미스트 2026.11.2, 전자신문 2026.5.11, 딜사이트 2026.3.13, 시대일보 2026.10.12, 허프포스트코리아(케이뱅크 SCB).');
finish(G);
await png(sl, 'apx_A10', 0.6);
out.A10 = sl.id;
}
// ===== A10-2 =====
{
// A10 토스 비교 전체 (2/2): 개인사업자 대출 3사, 왜 압도적이 될 수 있나. 출처: docs/contest-2bank-why-not-toss.md 2-②, 3, 6절
const sl = await apxSlide('A10-2'), G = 'IR 부록 A10 토스가 따라 하면';
begin(sl, G);
header('토스가 따라 하면?', '토스가 가장 약한 곳이 사장님입니다. 그리고 급여 기록은 먼저 시작한 은행에만 쌓입니다.');

// 왼쪽: 대출 3사
const LX = 150, LW = 700;
sectionTitle('인터넷은행 개인사업자 대출 잔액 (2026년 6월 말)', LX, 236);
const bars = [['카카오뱅크', 36870, 'yellow', '3조 6,870억 원', '인터넷은행 1위로 올라섬'], ['케이뱅크', 33015, 'blue', '3조 3,015억 원', '2위'], ['토스뱅크', 13372, 'gray400', '1조 3,372억 원', '2년 전 1조 6,345억 원으로 1위, 지금은 3위']];
bars.forEach(([nm, v, key, lab, note], i) => {
  const y = 296 + i * 120;
  put(T(nm, { w: 'Bold', size: 19, color: i < 2 ? 'ink' : 'gray600', ls: -0.5, name: '은행 ' + nm }), LX, y);
  const w = Math.round(520 * v / 36870);
  put(rect('막대 ' + nm, w, 40, paint(key), 8), LX, y + 34);
  put(T(lab, { paper: true, size: 24, color: i < 2 ? 'ink' : 'gray600', ls: -0.5, name: '값 ' + nm }), LX + w + 14, y + 40);
  put(T(note, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '설명 ' + nm }), LX, y + 84);
});
const s1 = put(T('급여는 사장님 통장에서 나갑니다. 사장님을 가진 은행이 급여를 가져가고, 급여를 가져가는 은행이 외국인 직원을 가져갑니다.', { w: 'SemiBold', size: 18, lh: 28, color: 'ink', ls: -0.5, width: LW, name: '대출 해석' }), LX, 672);
emph(s1, '급여를 가져가는 은행이 외국인 직원을 가져갑니다.', 'blue', 'Bold');

// 오른쪽: 왜 압도적이 될 수 있나
const RX = 960, RW = 810;
sectionTitle('왜 따라오기 어려운가', RX, 236);
const why = [
  ['1', '급여 통장은 한 번 정하면 잘 안 바뀝니다', '은행들은 급여 통장을 주거래의 핵심으로 봅니다. 케이뱅크도 2025년 11월 알바몬과 제휴해 사장님통장에 직원 급여이체를 설정하면 5,000원을 따로 줬습니다. 돈을 써서라도 급여 이체를 가져오려 한다는 뜻입니다.'],
  ['2', '급여 기록은 시간이 지나야 쌓입니다', '6개월, 12개월치 월급 기록은 나중에 시작한 회사가 돈으로 살 수 없습니다. 먼저 시작한 은행만 외국인 대출과 사장님 대출 심사에 쓸 기록을 갖습니다.'],
  ['3', '토스는 가장 약한 곳부터 키워야 합니다', '같은 걸 하려면 사장님 고객부터 늘려야 합니다. 토스뱅크의 사장님 통장은 이제 막 나왔고, 사장님 대출은 2년 새 줄었습니다.'],
];
let y = 290;
why.forEach(([n, h, b], i) => {
  dot(RX, y, 34, 'blue', '번호 원 ' + n);
  center(put(T(n, { w: 'Bold', size: 17, color: 'white', ls: 0, name: '번호 ' + n }), 0, y + 6), RX + 17);
  put(T(h, { w: 'Bold', size: 20, color: 'ink', ls: -0.5, name: '이유 ' + n }), RX + 52, y + 3);
  const t = put(T(b, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW - 52, name: '이유 설명 ' + n }), RX + 52, y + 40);
  y += 40 + t.height + 30;
  if (i < why.length - 1) hline(RX + 52, y - 15, RW - 52, '이유 선');
});
put(pill('조건', { fill: paint('yellow'), color: 'ink', size: 14, name: '조건 칩' }), RX + 52, y + 6);
put(T('사장님이 급여 통장을 실제로 옮기고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다. 현장 인터뷰로 확인합니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW - 130, name: '조건 글' }), RX + 120, y + 6);

// 아래: 한 문장
hline(LX, 860, 1620, '아래 선');
const q = put(T('토스는 외국인을 한 명씩 모읍니다. 카카오뱅크와 케이뱅크는 사장님 한 명으로 외국인 직원 평균 4.52명을 한 번에, 매달 월급날마다 데려옵니다.', { w: 'Bold', size: 22, lh: 32, color: 'ink', ls: -1, width: 1620, align: 'CENTER', name: '한 문장' }), LX, 888);
emph(q, '사장님 한 명으로 외국인 직원 평균 4.52명', 'blue');

source('자료: 뉴스토마토 2026.9.21(은행별 개인사업자 대출 잔액, 2026년 6월 말), 더팩트 2026.6.1(토스뱅크 개인사업자 통장), 뉴스핌 2025.11.4(케이뱅크와 알바몬 급여이체 리워드), 고용행정통계 2026년 3분기(E-9 286,884명 ÷ 고용허가제 사업장 63,422곳 = 4.52명).');
finish(G);
await png(sl, 'apx_A10-2', 0.6);
out['A10-2'] = sl.id;
}
// ===== A11 =====
{
// A11 규제 11개 표. 출처: docs/contest-2bank-regulation.md 1~3절 (조문은 한국법제연구원 영문법령 원문 확인)
const sl = await apxSlide('A11'), G = 'IR 부록 A11 규제 11개';
begin(sl, G);
header('규제 11개 표', '페이체크를 막을 수 있는 규제를 먼저 꺼내고, 하나씩 조문과 정부 자료로 답을 붙였습니다.');

const X = 150;
const OK = (s) => ({ t: s, w: 'Bold', color: 'blue' });
const DS = (s) => ({ t: s, w: 'Bold', color: 'amber' });
const end = table(X, 236, [{ w: 40, head: '' }, { w: 400, head: '걱정' }, { w: 190, head: '결론' }, { w: 990, head: '근거' }], [
  ['1', '명세서를 앱, 카카오톡으로 줘도 되나', OK('된다'), '근로기준법 제48조②: 전자문서 포함. 고용노동부 안내(2026.8.7): 카카오톡으로 전달 가능'],
  ['2', '외국어로 줘도 되나', OK('된다'), '법에 언어 제한 없음. 부산지방고용노동청이 네팔어 등 번역본을 직접 배포(2024.10.31)'],
  ['3', '은행이 직원 개인정보를 받아도 되나', OK('된다 (위탁)'), '개인정보 보호법 제15조① 2호(법령상 의무), 4호(계약 이행), 제26조(업무위탁). 급여 처리를 맡기는 건 제공이 아니라 위탁'],
  ['4', '외국인등록번호가 필요한가', OK('필요 없다'), '근로기준법 시행령 제27조의2: 성명, 생년월일, 사원번호 등으로 근로자를 특정'],
  ['5', '은행이 비금융 서비스를 해도 되나', OK('된다 (신고)'), '은행법 제27조의2: 부수업무, 시작 7일 전 금융위원회 신고. 제한은 건전성, 이용자 보호, 시장 안정을 해칠 때만'],
  ['6', '이체 전 점검이 노무사 업무 침해인가', DS('설계로 피한다'), '공인노무사법 제27조는 남의 서류 작성, 신고, 진단을 "업으로" 대신 하는 것을 막음. 페이체크는 사장님이 직접 쓰는 도구'],
  ['7', '숙식비 공제를 점검해도 되나', OK('된다 (지침 기준)'), '근로기준법 제43조①(전액 지급, 법령에 정함이 있으면 공제), 고용노동부 숙식비 지침(모국어 서면 동의, 공제 상한)'],
  ['8', '급여 기록을 대출 심사에 써도 되나', OK('된다'), '신용정보법 제33조① 1호: 본인이 신청한 금융거래 판단에 이용. 금융위 소상공인 특화 신용평가 SCB(2026.4.9)'],
  ['9', '대출 우대 조건을 제대로 알려야 한다', DS('설계로 지킨다'), '금감원: 급여로 인식 못 해 감면을 놓친 사례(2026.9.21). 페이체크는 처음부터 급여로 기록, 계약 때 판정 방식 설명'],
  ['10', '외국인 계좌 개설과 해외송금', OK('이미 운영 중'), '카카오뱅크 외국인 통장(2026.10.12), 토스뱅크 외국인 계좌(2022~), 두 은행 해외송금 운영'],
  ['11', '사장이지 근태 정보를 가져와도 되나', OK('된다 (위탁 범위)'), '급여 계산용으로 사장님이 가진 정보라 3번 위탁 범위 안. 연동을 켤 때 약정에 넣고 직원에게 위탁 공개(제26조②)'],
], { size: 17, lh: 24, pad: 10, headSize: 14, firstBold: false });

// 아래 왼쪽: 가장 조심할 곳
const by = end + 30, LW = 960;
sectionTitle('가장 조심할 곳: 공인노무사법 (법원 판단 사례 없음)', X, by, { color: 'amber' });
const d = [['사장님이 확정', '명세서는 사장님이 입력하고 확정해 교부합니다. 처벌 사례(벌금 250만 원)는 남의 업무를 대신 처리한 경우입니다.'],
  ['참고 알림', '점검은 "정부 기준과 다를 수 있다"는 알림이지 판정이 아닙니다. 최종 확인은 사장님이 합니다.'],
  ['출처 표시', '기준마다 출처를 함께 보여 줍니다. 고용노동부도 자동 계산 임금명세서 프로그램을 무료로 줍니다(2022~, 2024 기능 추가).']];
d.forEach(([k, v], i) => {
  const y = by + 42 + i * 34;
  put(T(k, { w: 'Bold', size: 16, color: 'ink', ls: -0.5, name: '설계 ' + k }), X, y);
  put(T(v, { w: 'Medium', size: 15, color: 'gray600', ls: -0.4, width: LW - 130, name: '설계 설명 ' + k }), X + 130, y + 1);
});
// 아래 오른쪽: 기준값이 바뀌면
const RX = 1200;
sectionTitle('기준이 바뀌면 설정값만 바꿉니다', RX, by);
put(T('숙식비 지침 개정(고용노동부 TF), 매년 최저임금 고시는 코드가 아니라 설정값으로 둡니다. 남은 확인은 은행 법무와 함께: 숙식비 지침 현행판 상한(2018년 보도 기준), 부수업무 신고 범위, 근로기준법 2026.4.7 개정 원문.', { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.4, width: 570, name: '바뀌면' }), RX, by + 42);

source('조문 출처: 한국법제연구원 대한민국 영문법령(근로기준법 법률 제20520호, 개인정보 보호법 제19234호, 은행법 제19261호, 공인노무사법 제10321호, 신용정보법 제20304호 기준). 고용노동부 카드뉴스 2026.8.7, 부산지방고용노동청 2024.10.31, 법무법인 율촌 2025.12.23, 금융위원회 2026.4.9, 고용노동부 2024.11.17(임금명세서 작성 프로그램), 월간 노동법률 2019.12.10(처벌 사례), 헤럴드경제 2026.9.21.');
finish(G);
await png(sl, 'apx_A11', 0.6);
out.A11 = sl.id;
}
// ===== A12 =====
{
// A12 개인정보 흐름. 출처: docs/contest-2bank-regulation.md 2절 ③, ④, ⑧, ⑪
const sl = await apxSlide('A12'), G = 'IR 부록 A12 개인정보 흐름';
begin(sl, G);
header('개인정보 흐름', '직원 정보는 사장님이 급여 처리를 은행에 맡기는 위탁입니다. 맡긴 일 밖으로는 쓰지 못합니다.');

// 위: 세 주체와 화살표
const CY = 330, R = 64;
const actors = [[360, '외국인 직원', 'blue50', 'blue'], [960, '사장님', 'blue50', 'blue'], [1560, '은행', 'blue', 'white']];
actors.forEach(([cx, nm, fill, txt]) => {
  dot(cx - R, CY - R, R * 2, fill, '주체 원 ' + nm);
  const t = T(nm, { w: 'Bold', size: 22, color: txt, ls: -0.5, name: '주체 ' + nm });
  put(t, 0, CY - 15); center(t, cx);
});
function law(txt, cx, y, sub) {
  const p = put(pill(txt, { fill: paint('yellow'), color: 'ink', size: 16, padX: 14, padY: 6, name: '조문 ' + txt }), 0, y); center(p, cx);
  if (sub) { const s = put(T(sub, { w: 'Medium', size: 15, color: 'gray600', ls: -0.4, align: 'CENTER', name: '조문 설명' }), 0, y + 42); center(s, cx); }
}
arrowR(360 + R + 16, CY, 960 - R - 16, 'gray400', '직원에서 사장님');
law('근로계약, 급여 지급', 660, CY - 74, null);
put(T('급여 지급은 계약 이행, 명세서는 법정 의무\n개인정보 보호법 제15조① 2호, 4호', { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, align: 'CENTER', name: '수집 근거' }), 520, CY + 18);
arrowR(960 + R + 16, CY, 1560 - R - 16, 'blue', '사장님에서 은행');
law('위탁 약정 (제26조①)', 1260, CY - 74, null);
put(T('페이체크를 켤 때 문서로 맺음\n사장이지 근태 정보도 이 범위 안', { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, align: 'CENTER', name: '위탁 설명' }), 1140, CY + 18);
// 은행 -> 직원: 위탁 공개 (아래로 돌아가는 선)
const LY = CY + R + 90;
put(rect('공개 선 오른쪽', 2, LY - (CY + R) - 10, paint('blue200')), 1559, CY + R + 10);
put(rect('공개 선 가로', 1200, 2, paint('blue200')), 360, LY);
{
  const len = LY - (CY + R + 10);
  const v = figma.createVector(); v.name = '공개 화살표 위로';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 7 ${len} L 7 0 M 1 9 L 7 0 L 13 9` }];
  v.strokes = paint('blue200'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  put(v, 353, CY + R + 10);
}
const lp = put(pill('직원에게 위탁 사실 공개 (제26조②)', { fill: paint('white'), color: 'blue', size: 15, stroke: paint('blue200'), name: '위탁 공개' }), 0, LY - 17); center(lp, 960);

// 아래: 받는 것, 받지 않는 것, 쓰는 곳
const TY = 590, CW = 520, CX = [150, 700, 1250];
const cols = [
  ['은행이 받는 것', 'blue', [['성명, 생년월일, 사원번호', '근로자 특정은 이 셋으로 충분 (근로기준법 시행령 제27조의2)'], ['급여, 공제 내역', '명세서 법정 기재사항'], ['근태 정보', '사장이지 연동을 켤 때만, 위탁 범위 안']]],
  ['받지 않는 것', 'red', [['외국인등록번호', '고유식별정보(개인정보 보호법 제24조)라 받지 않음. 직원이 은행 계좌를 열 때의 실명 확인은 은행의 기존 절차를 그대로 씀']]],
  ['쓸 수 있는 곳', 'ink', [['급여, 명세서, 지급 확인만', '맡은 업무 밖 사용과 제3자 제공 금지 (제26조⑤)'], ['마케팅, 직원 대출', '직원 본인의 별도 동의가 있을 때만'], ['사장님 대출 심사', '사장님이 신청한 대출에 사장님 본인 기록만 (신용정보법 제33조① 1호)']]],
];
cols.forEach(([h, key, items], i) => {
  const x = CX[i];
  put(T(h, { w: 'Bold', size: 21, color: key, ls: -1, name: '열 ' + h }), x, TY);
  hline(x, TY + 40, CW, '열 선', key === 'red' ? 'red' : key === 'blue' ? 'blue' : 'ink', 2);
  let y = TY + 60;
  items.forEach(([a, b], j) => {
    put(T(a, { w: 'Bold', size: 18, color: 'ink', ls: -0.5, width: CW, name: '항목 ' + a }), x, y);
    const t = put(T(b, { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.4, width: CW, name: '항목 설명 ' + a }), x, y + 30);
    y += 30 + t.height + 26;
    if (j < items.length - 1) hline(x, y - 13, CW, '항목 선');
  });
});

source('조문 출처: 한국법제연구원 대한민국 영문법령(개인정보 보호법 법률 제19234호, 신용정보법 제20304호 기준), 고용노동부 서울서부지청 안내 2021(시행령 제27조의2 근로자 특정 정보), 법무법인 율촌 2025.12.23(급여 처리 외부 위탁은 제공이 아니라 위탁). 페이체크 규제 검토(2026.11.30).');
finish(G);
await png(sl, 'apx_A12', 0.6);
out.A12 = sl.id;
}
// ===== A14-2 =====
{
// A14 이어서: 2차 체험 설문 집계. 출처: 페이체크 체험 조사 설문 관리 화면 "종합 결과" (2026.11.30 접수 3건, 2026.12.2 열람만 함)
// 표본이 3곳이라 비율 대신 "3곳 중 몇 곳"으로 적는다. 상호는 쓰지 않는다(공개 활용 미동의 사업장 있음).
let sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('apx') === 'A14-2');
if (!sl) {
  const a14 = await apxSlide('A14');
  sl = figma.createSlide(); sl.fills = paint('bg'); sl.setPluginData('apx', 'A14-2');
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === a14.id) { ri = r; ci = c; } }));
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = true;
  // 번호표
  nodes = []; cur = sl;
  const tag = put(pill('A14 이어서', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 A14-2' }), 80, 52);
  put(T('서비스와 현장', { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  figma.group(nodes, sl).name = 'IR 부록 번호표';
}
const G = 'IR 부록 A14 설문 집계';
begin(sl, G);
header('2차 체험 설문 집계', '멘토링 뒤 사장님 3곳이 페이체크를 직접 써 보고 7문항에 답했습니다. 표본이 작아 비율 대신 곳 수로 적습니다.');

// 응답자
const pf = put(T('응답한 곳: 3곳 (2026.11.30 접수, 3곳 모두 직접 사용, 사업연차 모두 5년 이상). 외국인 고용 상태(복수 선택): 지금 고용 중 1곳, 과거 고용 경험 2곳, 채용 가능 또는 계획 2곳', { w: 'Medium', size: 16, color: 'gray600', ls: -0.4, align: 'CENTER', name: '응답자' }), 0, 214);
center(pf, 960);

const N = 3;
function question(x, y, w, title, multi, opts) {
  const t = put(T(title, { w: 'Bold', size: 20, color: 'ink', ls: -0.8, width: w, name: '문항 ' + title }), x, y);
  if (multi) put(pill('복수 선택', { fill: paint('border'), color: 'gray600', size: 12, padX: 8, padY: 2, name: '복수 칩' }), x + w - 78, y + 3);
  hline(x, y + t.height + 10, w, '문항 선', 'ink', 1.5);
  let yy = y + t.height + 24;
  for (const [label, n, hi] of opts) {
    put(T(label, { w: 'SemiBold', size: 16, color: 'ink', ls: -0.4, width: w - 150, name: '보기 ' + label }), x, yy);
    for (let k = 0; k < N; k++) dot(x + w - 140 + k * 22, yy + 3, 16, k < n ? (hi ? 'blue' : 'blue500') : 'line', '점');
    put(T(n + '곳', { w: 'Bold', size: 16, color: n ? (hi ? 'blue' : 'ink') : 'gray400', ls: 0, name: '곳 수' }), x + w - 66 + 22, yy);
    yy += 34;
  }
  return yy + 26;
}
const CW = 500, CX = [150, 710, 1270], TOP = 270;
let y1 = question(CX[0], TOP, CW, '1. 지금 방식보다 도움이 되나요?', false, [['매우 도움이 됨', 2, true], ['도움이 됨', 1, true]]);
question(CX[0], y1, CW, '2. 가장 도움이 되는 기능', true, [['이체 전 급여와 공제 확인', 2, true], ['이체와 명세서 발송을 한 번에', 2, true], ['모국어 명세서와 공제 설명', 1], ['지급, 발송, 열람 기록 보관', 1]]);
let y2 = question(CX[1], TOP, CW, '3. 번거롭거나 걱정되는 점', true, [['급여 계산과 번역의 정확성', 2, true], ['개인정보와 급여정보 관리', 2, true], ['기존 방식과 함께 관리하는 번거로움', 1], ['특별히 없음', 1]]);
question(CX[1], y2, CW, '4. 직원 정보를 직접 입력해도 쓸까요?', false, [['이용하겠음', 1], ['조건에 따라 이용', 2]]);
let y3 = question(CX[2], TOP, CW, '5. 지금 쓰는 은행 앱에 있으면?', false, [['이용할 의향 있음', 3, true]]);
y3 = question(CX[2], y3, CW, '6. 다른 은행에만 있으면?', false, [['급여 이체만 그 은행으로', 1], ['은행을 옮기면서까지 쓰지 않음', 1], ['판단 어려움', 1]]);
question(CX[2], y3, CW, '7. 시험 사용에 참여할까요?', false, [['있음', 1], ['설명을 더 듣고 결정', 2]]);

// 읽는 법
const RY = 880;
hline(150, RY, 1620, '아래 선');
const r = put(T('지금 쓰는 은행 앱에 있으면 3곳 모두 쓰겠다고 했지만, 다른 은행에만 있을 때 옮기겠다는 곳은 급여 이체만 옮기겠다는 1곳뿐이었습니다. 그래서 새 앱이 아니라 두 은행이 이미 가진 사장님 고객에게 붙입니다. 가장 많이 나온 걱정인 정확성과 개인정보는 A11(규제)과 A18(예상 질문)에서 답합니다.', { w: 'Medium', size: 17, lh: 27, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, RY + 20);
emph(r, '3곳 모두 쓰겠다', 'blue', 'Bold'); emph(r, '급여 이체만 옮기겠다는 1곳뿐', 'ink', 'Bold');

source('자료: 페이체크 체험 조사 설문 관리 화면 종합 결과(2026.11.30 접수 3건, 3건 모두 집계 포함, 서술 의견 없음). 의향 응답은 실제 이용과 은행 이동 실적과 다릅니다. 응답 사업장 상호는 공개 활용 동의를 다시 확인하기 전까지 적지 않습니다.');
finish(G);
await png(sl, 'apx_A14-2', 0.6);
const flat = figma.getSlideGrid().flat();
out['A14-2'] = sl.id; out.pos = flat.findIndex((s) => s.id === sl.id) + 1;
out.around = flat.slice(out.pos - 2, out.pos + 1).map((s) => (s.getPluginData('apx') || s.id) + (s.isSkippedSlide ? '*' : ''));
}
return out;
