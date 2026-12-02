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
// ===== A04 =====
{
// A4 일부러 불리하게 잡은 가정과 민감도. 출처: docs/contest-2bank-revenue-model.md 1절, 2절, 7절(민감도), 9절(작게 잡은 것)
const sl = await apxSlide('A4'), G = 'IR 부록 A4 가정과 민감도';
begin(sl, G);
header('일부러 불리하게 잡은 가정과 민감도', '공개 숫자가 없는 값은 은행에 불리한 쪽으로 잡았고, 하나씩 바꿔 본전이 얼마나 움직이는지 봤습니다.');

// 왼쪽: 불리하게 잡은 것
const LX = 150, LW = 520;
sectionTitle('은행에 불리하게 잡은 것', LX, 236);
const tough = [
  ['떼일 돈', '공개값 0.54% 대신, 사장님 연체율이 전체보다 높은 배수(1.27% ÷ 0.49%)를 곱해 1.40%로 키움'],
  ['케이뱅크 떼일 돈', '사장님 연체율(0.55%)이 전체(0.62%)보다 낮지만 전체 값 1.12%를 그대로 씀'],
  ['유지관리비', '구축비의 10~15% 중 비싼 쪽 15% (연 2,316만 원)'],
  ['구축비', '이윤 상한 25%까지 더함'],
  ['예치 이익', '요구불예금 회전율을 10년 만의 최고치(23.6회)로 잡아 잔액을 작게'],
  ['송금액', '은행 경유분 4.82조만 씀. 조사 기준 전체 8.7조는 넣지 않음'],
  ['번역 비용', 'Google의 월 50만 자 무료분을 빼지 않음'],
];
let y = 284;
tough.forEach(([k, v], i) => {
  put(T(k, { w: 'Bold', size: 17, color: 'ink', ls: -0.5, name: '불리 ' + k }), LX, y);
  const t = put(T(v, { w: 'Medium', size: 16, lh: 23, color: 'gray600', ls: -0.5, width: LW, name: '불리 설명 ' + k }), LX, y + 28);
  y += 28 + t.height + 16;
  if (i < tough.length - 1) { hline(LX, y - 8, LW, '불리 선'); y += 8; }
});

// 오른쪽: 민감도표
const RX = 760;
sectionTitle('하나씩 바꾸면 본전은 (카카오뱅크, 유지관리 15%)', RX, 236);
const B = (s) => ({ t: s, w: 'Bold', color: 'ink' });
const R = (s) => ({ t: s, w: 'Bold', color: 'red' });
const tEnd = table(RX, 280, [{ w: 250, head: '바꾼 값' }, { w: 90, head: '종류' }, { w: 330, head: '기본값 → 바꾼 값' }, { w: 70, head: '단계' }, { w: 270, head: '본전 사업장' }], [
  ['사업자 통장 금리', '빌려씀', '0.1% → 0.5%', 'A', B('3,234 → 4,570곳')],
  ['예금 가치 기준', '가정', '자체 조달비용률 → 시장금리 (CD 91일물 3.34%)', 'A', B('3,234 → 1,565곳')],
  ['요구불예금 회전율', '출처', '23.6회 → 23.1회 (2026.4 최신)', 'A', B('3,234 → 3,146곳')],
  ['알림톡 건수', '가정', '월 1건 → 2건', 'A', B('3,234 → 3,588곳')],
  ['알림톡 단가', '가정', '13원 → 6.5원', 'A', B('3,234 → 3,082곳')],
  ['기계 번역 글자 수', '가정', '월 1,000자 → 10,000자', 'A', R('3,234곳 → 적자')],
  ['사장님 대손비용률', '가정', '1.40% → 0.54% (공개된 전체 값)', 'B', B('927 → 510곳')],
  ['신규 사업자 대출', '가정', '평균의 100% → 50%', 'B', B('927 → 1,441곳')],
  ['비용', '가정', '1배 → 2배', 'B', B('927 → 1,855곳')],
  ['사장님 금리 우대', '출처', '0%p → 0.2%p (모든 사업장, A1)', 'B', B('927 → 1,145곳')],
  ['송금 환율 우대', '빌려씀', '50% → 80%', 'C5', B('250 → 320곳')],
  ['송금 횟수 대표값', '가정', '12회 / 6회 → 12회 / 1회', 'C5', B('250 → 260곳')],
], { size: 15, lh: 21, pad: 8, headSize: 14 });

// 아래 해석
const ny = tEnd + 30;
const n1 = put(T('A(예치만)는 이익이 얇아 번역이 월 1만 자로 늘면 적자입니다. 그래서 사업성은 B(대출) 이후로 말합니다. 비용이 2배여도 대출까지 1,855곳(2.9%), 송금 쪽 가정은 바꿔도 몇십 곳 움직이는 데 그칩니다.', { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: 1010, name: '해석' }), RX, ny);
emph(n1, '그래서 사업성은 B(대출) 이후로 말합니다.', 'ink', 'Bold');

source('종류: 출처 = 그 대상의 공개 숫자, 빌려씀 = 다른 대상의 공개 숫자를 대신 씀, 가정 = 공개 숫자가 없어 팀이 정한 값. C5 = 상위 5개국 직접 경로. 비율은 고용허가제 사업장 63,422곳 대비. 자료: 페이체크 수익 추산(2026.11.29) 민감도 표, 두 은행 2026년 3분기 실적(NIM, 대손비용률, 연체율), 한국은행(요구불예금 회전율).');
finish(G);
await png(sl, 'apx_A4', 0.6);
out.A4 = sl.id;
}
// ===== A05 =====
{
// A5 구축비와 유지비. 출처: docs/contest-2bank-revenue-model.md 3절(쓰는 만큼 드는 비용), 4절(기능점수), 2절(순이익)
const sl = await apxSlide('A5'), G = 'IR 부록 A5 구축비와 유지비';
begin(sl, G);
header('구축비와 유지비', '기능 40개를 정부 SW 사업 대가 기준(기능점수 간이법)으로 셌습니다. 비싼 쪽으로 잡았습니다.');

// 왼쪽: 기능점수 표
const LX = 150;
sectionTitle('기능 40개, 기능점수 203.9점', LX, 236);
const end = table(LX, 280, [{ w: 150, head: '유형' }, { w: 560, head: '세어 넣은 기능' }, { w: 70, head: '개수', align: 'RIGHT' }, { w: 90, head: '가중치', align: 'RIGHT' }, { w: 110, head: '기능점수', align: 'RIGHT' }], [
  ['내부 데이터', '직원 정보, 공제 템플릿, 서면 동의서, 이체 묶음, 명세서, 교부 기록, 문의, 표준 문장', '8', '7.5', '60.0'],
  ['외부 연계', '계좌이체, 근태(사장이지), 최저임금 기준, 알림톡 결과, 본인인증', '5', '5.4', '27.0'],
  ['입력', '직원 등록, 수정, 삭제, 템플릿 등록과 수정, 동의서, 이체 확정, 점검 후 수정, 동의, 문의, 언어, 대조', '12', '4.0', '48.0'],
  ['출력', '이체 전 점검, 명세서 생성, 모국어 화면, 알림톡, 증빙 PDF, 6개월 묶음, 잔액 부족 안내, 문의 기계 번역', '8', '5.2', '41.6'],
  ['조회', '직원 목록, 명세서(사장님, 직원), 교부 기록, 열람 이력, 급여 기록, 문의', '7', '3.9', '27.3'],
  [{ t: '합계', w: 'Bold', color: 'blue' }, '', { t: '40', w: 'Bold', color: 'blue' }, '', { t: '203.9', w: 'Bold', color: 'blue' }],
], { size: 15, lh: 21, pad: 10, hi: [5] });

// 오른쪽: 계산 사다리
const RX = 1210, RW = 560;
sectionTitle('그래서 얼마인가', RX, 236);
const steps = [
  ['개발원가', '203.9점 × 기능점수 단가 60만 5,784원', '1억 2,352만 원', 'ink'],
  ['구축비', '개발원가 + 이윤 상한 25%', '1억 5,440만 원', 'blue'],
  ['연 유지관리비', '구축비의 10~15%', '1,544만~2,316만 원', 'blue'],
  ['쓰는 만큼 드는 비용', '알림톡 156원 + 기계 번역 320원 (직원 1명, 1년)', '476원', 'ink'],
];
let y = 284;
steps.forEach(([k, how, v, key], i) => {
  put(T(k, { w: 'Bold', size: 17, color: 'gray600', ls: -0.5, name: '비용 ' + k }), RX, y);
  put(T(how, { w: 'Medium', size: 15, lh: 21, color: 'gray400', ls: -0.3, width: RW, name: '비용 계산 ' + k }), RX, y + 26);
  put(T(v, { paper: true, size: key === 'blue' ? 34 : 28, color: key, ls: -1, name: '비용 값 ' + k }), RX, y + 54);
  y += 118;
  if (i < steps.length - 1) hline(RX, y - 14, RW, '비용 선');
});

// 아래: 크기 비교
const by = Math.max(end, y) + 24;
hline(LX, by, 1620, '아래 선', 'line');
const t = put(T('구축비 1억 5,440만 원은 카카오뱅크 2025년 순이익 4,803억 원의 0.03%입니다. 유지관리비는 본전 계산(A3)에 쓴 고정비이고, 알림톡과 번역은 직원 수만큼 늘어 수익(A2)에서 뺐습니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '크기 비교' }), LX, by + 24);
emph(t, '카카오뱅크 2025년 순이익 4,803억 원의 0.03%', 'blue', 'Bold');

source('넣지 않은 비용: 마케팅, 상담 인력, 보안 심의 외부 비용, 기능점수 보정계수(공개 값 없음, 1.0). 대신 비용 2배, 10배일 때 본전을 A3, A4에 냈습니다. 자료: SW사업 대가산정 가이드 2024 개정판(기능점수 단가, 간이법 가중치, 이윤 상한, 유지관리 요율), 알림톡 공개 요금(알리고 6.5원, 솔라피 13원 중 13원), Google Cloud Translation 가격표(100만 자당 20달러), 원·달러 1,333.6원(2026.11.11), 더팩트(카카오뱅크 2025년 순이익).');
finish(G);
await png(sl, 'apx_A5', 0.6);
out.A5 = sl.id;
}
// ===== A06 =====
{
// A6 확장 시나리오 (카카오뱅크). 출처: docs/contest-2bank-revenue-model.md 6절
const sl = await apxSlide('A6'), G = 'IR 부록 A6 확장 시나리오';
begin(sl, G);
header('확장 시나리오', '공개 점유율과 인터뷰 응답만 곱했을 때 카카오뱅크가 얻는 규모입니다. 발표에서는 본전 숫자를 앞에 둡니다.');

// 위: 곱셈 한 줄
const Y = 250;
const parts = [
  ['고용허가제 사업장', '63,422곳', '고용행정통계 2026년 3분기'],
  ['카카오뱅크 개인사업자 점유율', '19.0%', '170만 ÷ 개인사업자 897만'],
  ['인터뷰 사용 의향', '69.2%', '13곳 중 9곳'],
  ['이용 사업장', '8,322곳', '외국인 직원 3만 7,644명'],
];
const PW = [330, 330, 290, 330], GAPW = 70;
let x = 150;
parts.forEach(([k, v, s], i) => {
  const last = i === parts.length - 1;
  put(T(k, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.5, name: '곱 ' + k }), x, Y);
  put(T(v, { paper: true, size: last ? 52 : 44, color: last ? 'blue' : 'ink', ls: -1, name: '곱 값 ' + k }), x, Y + 32);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '곱 근거 ' + k }), x, Y + (last ? 104 : 96));
  if (i < parts.length - 1) {
    const sym = i === parts.length - 2 ? '=' : '×';
    put(T(sym, { w: 'Medium', size: 40, color: 'gray400', ls: 0, name: '기호' }), x + PW[i] - 10, Y + 34);
  }
  x += PW[i] + GAPW - 20;
});

// 가운데: 단계별 표
const TY = 430;
sectionTitle('8,322곳이 쓰면 (유지관리비 15%를 뺀 영업이익과 구축비 1.5억 회수 기간)', 150, TY);
table(150, TY + 46, [{ w: 520, head: '단계' }, { w: 330, head: '연 수익', align: 'RIGHT' }, { w: 360, head: '연 영업이익', align: 'RIGHT' }, { w: 410, head: '구축비 회수', align: 'RIGHT' }], [
  ['A 급여 계좌 예치', '0.60억 원', '0.36억 원', '4.2년'],
  [{ t: 'B + 새 사장님 대출', w: 'Bold', color: 'blue' }, { t: '2.08억 원', w: 'Bold', color: 'blue' }, { t: '1.85억 원', w: 'Bold', color: 'blue' }, { t: '약 10개월', w: 'Bold', color: 'blue' }],
  ['C + 송금 (제휴, 은행 몫 0.1%)', '3.33억 원', '3.10억 원', '약 6개월'],
  ['C + 송금 (제휴, 은행 몫 0.3%)', '5.07억 원', '4.83억 원', '약 4개월'],
  ['C + 상위 5개국 직접 경로', '7.71억 원', '7.48억 원', '약 2.5개월'],
  ['C + 모든 나라 직접', '10.57억 원', '10.34억 원', '약 2개월'],
  ['C 최대 (직원 전부, 모든 나라 직접)', '19.07억 원', '18.83억 원', '약 1개월'],
], { size: 17, lh: 23, pad: 9, hi: [1] });

// 아래: 주의
const ny = 900;
put(pill('주의', { fill: paint('yellow'), color: 'ink', size: 15, name: '주의 칩' }), 150, ny);
const t = put(T('이 시나리오는 두 가정에 기댑니다. 고용허가제 사업장의 카카오뱅크 이용률이 전체 개인사업자와 같다는 것, 인터뷰 응답(13곳)이 실제 사용으로 이어진다는 것입니다. 말로 한 사용 의향은 실제보다 높게 나오는 경향이 있어서, 본편에서는 손익분기(927곳)를 앞에 둡니다.', { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: 1540, name: '주의 글' }), 230, ny + 1);

source('자료: 고용행정통계 2026년 3분기(고용허가제 사업장 63,422곳), 이코노미스트 2026.11.2(카카오뱅크 개인사업자 170만), 파이낸셜뉴스(2025년 가동사업자 1,032만)와 세정신문(개인 비중 86.9%)으로 개인사업자 약 897만, 팀 사장님 인터뷰(2026.10.9, 13곳 중 9곳). 페이체크 수익 추산(2026.11.29) 6절.');
finish(G);
await png(sl, 'apx_A6', 0.6);
out.A6 = sl.id;
}
// ===== A07 =====
{
// A7 송금 세 경로. 출처: docs/contest-2bank-revenue-model.md 3-1절
const sl = await apxSlide('A7'), G = 'IR 부록 A7 송금 세 경로';
begin(sl, G);
header('송금 세 경로', 'E-9 근로자가 가장 많이 보내는 다섯 나라로 두 은행은 아직 직접 보내지 못합니다. 그래서 세 경우로 나눠 계산했습니다.');

// 왼쪽: 어느 나라로
const LX = 150, LW = 560;
sectionTitle('E-9 근로자는 어느 나라 사람인가 (2026년 3분기)', LX, 236);
const nat = [['네팔', 48250, 16.8], ['캄보디아', 40020, 13.9], ['베트남', 34609, 12.1], ['인도네시아', 33607, 11.7], ['미얀마', 29139, 10.2]];
nat.forEach(([n, v, p], i) => {
  const y = 286 + i * 44;
  put(T(n, { w: 'SemiBold', size: 17, color: 'ink', ls: -0.5, name: '국가 ' + n }), LX, y);
  const w = Math.round(300 * p / 16.8);
  put(rect('막대 ' + n, w, 22, paint('blue'), 5), LX + 110, y + 1);
  put(T(p + '%  ' + comma(v) + '명', { w: 'Medium', size: 15, color: 'gray600', ls: -0.3, name: '값 ' + n }), LX + 110 + w + 10, y + 1);
});
const ty = 286 + 5 * 44 + 6;
hline(LX, ty, LW, '합계 선', 'ink', 1.5);
const tt = put(T('상위 5개국 합계 64.7%', { w: 'Bold', size: 19, color: 'blue', ls: -0.5, name: '상위 5개국' }), LX, ty + 14);
put(T('필리핀, 태국, 스리랑카, 방글라데시, 우즈베키스탄 30.0%, 나머지 7개국 5.3%', { w: 'Medium', size: 15, lh: 21, color: 'gray400', ls: -0.3, width: LW, name: '나머지 나라' }), LX, ty + 48);

// 왼쪽 아래: 은행이 보낼 수 있나
sectionTitle('두 은행 모두 지금은 제휴사를 거칩니다', LX, 650);
[[KAKAO_SVG, '카카오뱅크', '해외계좌송금(4,900원)은 주로 선진국. 2026년 10월 외국인 통장을 내면서 한패스와 제휴해 약 200개국'],
 [KBANK_SVG, '케이뱅크', '해외계좌송금(3,500원, 환율 50% 우대)은 19개국, E-9 상위 10개국은 없음. 나머지는 머니그램(4달러)']].forEach(([svg, nm, txt], i) => {
  const y = 698 + i * 96;
  put(svgIcon(svg, 26, nm + ' 로고'), LX, y);
  const t = put(T(nm + '  ' + txt, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: LW - 40, name: '송금 ' + nm }), LX + 40, y + 1);
  emph(t, nm, 'ink', 'Bold');
});

// 오른쪽 위: 누가 버나
const RX = 820, RW = 950;
sectionTitle('지금 이 돈은 누가 가져가나', RX, 236);
const MK = [['송금 회사 시장', '약 18조 원', '한패스 송금액 2조 9,490억 ÷ 점유율 16.3%'], ['은행 경유 외국인 근로자 송금', '4.82조 원', '한국은행, 2025']];
MK.forEach(([k, v, s], i) => {
  const x = RX + i * 470;
  put(T(k, { w: 'SemiBold', size: 16, color: 'gray600', ls: -0.5, name: '시장 ' + k }), x, 284);
  put(T(v, { paper: true, size: 36, color: i ? 'ink' : 'blue', ls: -1, name: '시장 값 ' + k }), x, 312);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '시장 근거 ' + k }), x, 364);
});
const m = put(T('한패스는 송금액의 1.79%를 법니다(송금 매출 529억 ÷ 2조 9,490억). 은행이 직접 보내면 카카오뱅크 0.94%, 케이뱅크 0.81%라 직원에게는 은행이 더 쌉니다. 다만 한패스는 2026년 상반기에 영업적자로 돌아섰습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '마진' }), RX, 402);
emph(m, '1.79%', 'ink', 'Bold');

// 오른쪽 아래: 세 경로 표
sectionTitle('세 경로의 수익과 본전 (직원 절반이 옮길 때)', RX, 520);
const end = table(RX, 564, [{ w: 300, head: '경로' }, { w: 210, head: '직원 1명 연 송금 수익 (카카오뱅크)', align: 'RIGHT' }, { w: 110, head: '송금액 대비', align: 'RIGHT' }, { w: 160, head: '본전 카카오뱅크', align: 'RIGHT' }, { w: 170, head: '본전 케이뱅크', align: 'RIGHT' }], [
  ['제휴, 은행 몫 0.1% (기본)', '4,604원', '0.10%', '578곳', '634곳'],
  ['제휴, 은행 몫 0.3%', '13,811원', '0.30%', '380곳', '404곳'],
  [{ t: '상위 5개국 직접 (제안)', w: 'Bold', color: 'blue' }, { t: '27,866원', w: 'Bold', color: 'blue' }, { t: '0.61%', w: 'Bold', color: 'blue' }, { t: '250곳', w: 'Bold', color: 'blue' }, { t: '287곳', w: 'Bold', color: 'blue' }],
  ['모든 나라 직접 (최대)', '43,069원', '0.94%', '182곳', '209곳'],
], { size: 16, lh: 22, pad: 10, hi: [2], headSize: 13 });
const q = put(T('은행 몫이 얼마면 되나: 대출까지만으로 927곳이 본전이라, 1,000곳 넘게 쓰면 송금 몫이 0이어도 됩니다. 500곳이면 송금액의 0.16%(케이뱅크 0.19%), 200곳이면 0.83%(0.86%)가 필요합니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '필요한 몫' }), RX, end + 24);
emph(q, '은행 몫이 얼마면 되나:', 'ink', 'Bold');

source('자료: 고용행정통계 2026년 3분기(E-9 국적별 인원), 케이뱅크 해외송금 안내(2026.4.21), SBS Biz 2026.4.27(두 은행 해외송금 수수료), 시대일보 2026.10.12(카카오뱅크와 한패스 제휴), 팝콘뉴스(한패스 송금액, 점유율 16.3%), 한패스 2025 실적(송금 매출 529억), 딜사이트(한패스 2026년 상반기 영업적자), 한국은행 국회 제출자료(2025 은행 경유 해외송금). 제휴 송금의 은행 몫은 공개되지 않아 0.1%, 0.3%로 나눠 계산했습니다.');
finish(G);
await png(sl, 'apx_A7', 0.6);
out.A7 = sl.id;
}
return out;
