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
const out = {};
// ===== A08 =====
{
// A8 시장 계산과 교차검증. 출처: docs/contest-2bank-market-sizing.md 1, 2, 3, 7절
const sl = await apxSlide('A8'), G = 'IR 부록 A8 시장 계산';
begin(sl, G);
header('시장 계산과 교차검증', '행정 자료를 하한, 조사 값을 상한으로 두고 같은 숫자를 다른 기관 자료로 맞춰 봤습니다.');

// 왼쪽: 층별 규모 (안쪽으로 좁혀 가기)
const LX = 150, LW = 600;
sectionTitle('누가 한국어 명세서를 읽기 어려운가', LX, 236);
const layers = [
  ['외국인 임금근로자', '104.7만 명', '2025년 5월, 1년 새 +9.6%', 600],
  ['한국어 읽기 "잘함"이 아닌 사람', '약 60만 명', '체류자격별 취업자 × 읽기 실력', 470],
  ['읽기 "못함"만 세면', '약 34만 명', '보수적으로 쓰는 값', 350],
  ['핵심: 고용허가제 사업장', '63,422곳', 'E-9 28.7만 명 근무 (2026년 3분기)', 240],
];
layers.forEach(([k, v, s, w], i) => {
  const y = 284 + i * 116, core = i === layers.length - 1;
  put(rect('층 막대 ' + i, w, 8, paint(core ? 'blue' : i === 1 ? 'blue500' : 'blue200'), 4), LX, y);
  put(T(k, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.5, name: '층 ' + k }), LX, y + 20);
  put(T(v, { paper: true, size: 32, color: core || i === 1 ? 'blue' : 'ink', ls: -1, name: '층 값 ' + k }), LX, y + 46);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '층 근거 ' + k }), LX + 260, y + 58);
});
const money = put(T('이 사람들의 급여는 연 20조~34조 원(국세청 신고 기준 하한 ~ 조사 기준), 1인 평균 월급은 271만 원(조사)과 273만 원(국세청)으로 맞습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: LW, name: '급여 규모' }), LX, 760);
emph(money, '연 20조~34조 원', 'ink', 'Bold');

// 오른쪽: 교차검증 표
const RX = 830;
sectionTitle('같은 숫자를 다른 기관 자료로', RX, 236);
const end = table(RX, 280, [{ w: 180, head: '지표' }, { w: 220, head: '우리 계산 (조사)' }, { w: 290, head: '독립 출처 (행정 자료)' }, { w: 250, head: '판단' }], [
  ['외국인 임금근로자', '104.7만 명 (2025.5)', '국세청 연말정산 61.1만 (2023 귀속), 고용보험 45.9만 (2025.12)', '행정 자료는 일용, 미신고가 빠져 작음. 61만~105만 범위'],
  ['외국인 급여 총액', '34.1조 원/년', '20.0조 원/년 (61.1만 × 평균 총급여 3,278만)', { t: '보수적으로 20조', w: 'Bold', color: 'ink' }],
  ['1인 평균 월급', '271만 원', '273만 원 (국세청 ÷ 12)', { t: '일치', w: 'Bold', color: 'blue' }],
  ['외국인 해외송금', '8.7조 원/년 (모든 경로)', '4.82조 원 (한국은행 2025, 은행 경유)', { t: '은행 경유 4.82조를 씀', w: 'Bold', color: 'ink' }],
  ['E-9 근로자', '32.1만 명', '법무부 체류 34.0만, 고용노동부 근무 28.3만', { t: '두 값 사이, 일치', w: 'Bold', color: 'blue' }],
  ['한국어 명세서 이해', 'E-9 읽기 "잘함" 20.8%', '팀 스티커 설문 24% (38명 중 9명)', '방향 일치 (표본 작음)'],
], { size: 15, lh: 21, pad: 9, headSize: 13 });

// 오른쪽 아래: 솔직한 점
sectionTitle('솔직하게 짚을 점', RX, end + 30);
const h = put(T('E-9는 2022년 초 21.8만에서 2026년 10월 35.1만 명으로 늘었지만 최근 1년은 +2.1%로 둔화됐고, 2026년 도입 쿼터도 8만 명으로 줄었습니다. 고용허가제 사업장의 66%는 제조업, 서비스업은 5%(2,885곳)입니다. 그래서 식당과 카페는 확장층으로 만납니다: 유학생 아르바이트 취업자 1년 새 +71.8%, 유학 D-2 체류 +22.5%, 특정활동 E-7 +22.1%, 계절근로 E-8 +26.6% (2026.10).', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: 940, name: '솔직한 점' }), RX, end + 70);
emph(h, '+2.1%로 둔화', 'red', 'Bold'); emph(h, '확장층', 'blue', 'Bold');

source('자료: 국가데이터처·법무부 2025 이민자체류실태및고용조사(2025.5 기준, 2025.12 공표), 고용행정통계 2026년 3분기(고용허가제 사업장, E-9 근무), 국세청 국세통계(2023 귀속 외국인 연말정산), 고용노동부 제출자료(2025년 말 외국인 고용보험 가입자), 한국은행 제출자료(2025 외국인 근로자 해외송금), 법무부 월별 체류외국인 현황(2026.10). 1인 월급과 급여 총액은 임금 구간 대표값으로 계산. 페이체크 시장 규모 분석(2026.11.29).');
finish(G);
await png(sl, 'apx_A8', 0.6);
out.A8 = sl.id;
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
], { size: 16, lh: 24, pad: 13, firstBold: true });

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
  put(T(txt, { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.4, width: CW - 30, name: '상태 설명 ' + k }), x, SY + 86);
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
return out;
