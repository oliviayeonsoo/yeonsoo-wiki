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
// ===== FIX1 =====
{
// 부록 교차 검토 1차 수정(2026.12.3): 논지가 부딪히는 문구와 AI 말투만 고친다. 숫자, 정보, 배치는 그대로.
// 글자 스타일을 이어받도록 바꿀 부분에만 끼워 넣고 옛 글을 지운다. 한 군데라도 정확히 한 번 맞지 않으면 아무것도 바꾸지 않는다.
// 본편, A9, A15는 건드리지 않는다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const E = [
  // ① 사장님이 은행을 옮겨 온다는 전제 지우기
  ['A2', '페이체크로 온', '페이체크를 쓰는'],
  ['A2', '사장님의 급여 통장이 옵니다.', '사장님 급여가 케이뱅크 사장님통장에서 나갑니다.'],
  ['A3', '페이체크로 온', '페이체크를 쓰는'],
  ['A10-2', '사장님이 급여 통장을 실제로 옮기고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다. 현장 인터뷰로 확인합니다.', '두 은행을 이미 쓰는 사장님이 페이체크로 급여를 보내고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다.'],
  // ② 은행 안 바꾼 곳 12곳
  ['A16-2', '13곳 중 11곳이', '13곳 중 12곳이'],
  ['A19', '13곳 중 11곳 은행 안 바꿈', '13곳 중 12곳 은행 바로 안 바꿈'],
  // ③ 카카오톡 강점 (말투 정리로 겹침 줄이기, 본편 17쪽은 다음 대화)
  ['A13-2', '카카오뱅크만의 강점은 톡이 아니라, 명세서', '카카오뱅크의 강점은 명세서'],
  // ④ 챗GPT 장 쪽 번호
  ['A18', '20쪽', '18쪽'],
  // ⑦ 직원 동의 대신 위탁
  ['A18-2', '직원을 등록할 때 직원 본인에게 모국어로 동의를 받아요.', '사장님이 급여 처리를 은행에 맡기는 위탁이라 직원 동의가 따로 필요하지 않아요. 직원에게는 위탁 사실을 모국어로 알려요.'],
  // ⑧ 8문항, ⑨ 상호 문장 삭제
  ['A14-2', '7문항에', '8문항에'],
  ['A14-2', ' 응답 사업장 상호는 공개 활용 동의를 다시 확인하기 전까지 적지 않습니다.', ''],
  ['A14-2', 'A11(규제)과 A18(예상 질문)에서', 'A18(예상 질문)과 A12(개인정보 흐름)에서'],
  // 10 확장 시나리오 주의
  ['A6', '이어진다는 것입니다.', '이어진다는 것입니다. 인터뷰한 14곳 중 외국인을 고용한 곳은 4곳입니다. 고용허가제 사업장의 66%는 제조업입니다.'],
  // 11 H-2 포함
  ['A8-2', '63,422곳)부터', '63,422곳, H-2 특례 사업장 포함)부터'],
  // 12 규제 한눈에
  ['A11-2', '지금 법으로도 가능하며 문제가 되지 않아요', '지금 법 안에서 할 수 있어요'],
  // 13 토스 송금
  ['A10', '다른 은행에서 받은 뒤', '토스뱅크 밖에서 받으면'],
  // 14 수익 답
  ['A18-2', '모듈은 무료로 열고, 급여 이체가 모이는 사업자 계좌, 급여일 운전자금 대출, 외국인 직원의 해외송금으로 수익을 만들어요.', '페이체크는 무료예요. 수익은 급여 이체가 모이는 사업자 계좌와 급여일 운전자금 대출에서 나와요. 외국인 직원의 해외송금은 제안이라 본전 계산에서 뺐어요.'],
  // 15 넣지 않은 비용
  ['A5', '넣지 않은 비용: 마케팅', '넣지 않은 비용: 4대보험 함께 내기와 운전자금 한도 확인 연동, 마케팅'],
  // 17 E-9 시점
  ['A8', '체류 34.0만,', '체류 34.0만 (2025.5),'],
  ['A8', '근무 28.3만', '근무 28.3만 (2025.12)'],
  // 18 케이뱅크 본전
  ['A7', '대출까지만으로 927곳이 본전이라, 1,000곳 넘게 쓰면', '대출까지만으로 카카오뱅크는 927곳, 케이뱅크는 1,130곳이 본전입니다. 그보다 많이 쓰면'],
  // 21 케이뱅크 평균 대출
  ['A2-2', '최대 가정이라 본전 계산에 넣지 않습니다.', '최대 가정이라 본전 계산에 넣지 않습니다. 케이뱅크 사업자 고객 수가 공개되지 않아 1곳 평균 대출은 카카오뱅크 값(237.4만 원)을 썼습니다.'],
  // 22 설문 이름
  ['A8', '팀 스티커 설문', '외국인 명세서 비교 설문'],
  // 말투
  ['A4', '은행에 불리한 쪽으로 잡았고, 하나씩', '은행에 불리한 쪽으로 잡았습니다. 값을 하나씩'],
  ['A5', '고정비이고, 알림톡', '고정비입니다. 알림톡'],
  ['A7', '가장 많이 보내는 다섯 나라로', '가장 많은 다섯 나라로'],
  ['A8', '상한으로 두고 같은 숫자를', '상한으로 뒀습니다. 같은 숫자를'],
  ['A8', '솔직하게 짚을 점', '짚을 점'],
  ['A8', '늘었지만 최근', '늘었습니다. 다만 최근'],
  ['A10', '두 은행은 같은 길이 아니라 사장님이라는 다른 길로 갑니다.', '두 은행은 사장님을 통해 외국인 직원을 만납니다.'],
  ['A10', '송금 가격이 아니라 시점: ', ''],
  ['A10', '바로 그 화면에서 권함', '화면에서 송금을 권함'],
  ['A11', '규제를 먼저 꺼내고, 하나씩', '규제를 먼저 꺼냈습니다. 하나씩'],
  ['A11', '제공이 아니라 위탁', '위탁에 해당'],
  ['A11', '알림이지 판정이 아닙니다.', '참고 알림입니다. 은행이 판정하지 않습니다.'],
  ['A11', '코드가 아니라 설정값으로', '설정값으로'],
  ['A12', '급여 처리 외부 위탁은 제공이 아니라 위탁', '급여 처리를 외부에 맡기는 것은 위탁에 해당'],
  ['A13', '가장 믿을 만한 답이 됩니다', '답이 됩니다'],
  ['A14-2', '그래서 새 앱이 아니라 두 은행이 이미 가진 사장님 고객에게 붙입니다.', '그래서 두 은행이 이미 가진 사장님 고객의 앱에 붙입니다.'],
  ['A16', '직전에 점검하고, 실제 이체 기록으로 지급이 확인된 명세서가 만들어지며, 직원은', '직전에 점검합니다. 실제 이체 기록으로 지급이 확인된 명세서가 만들어집니다. 직원은'],
  ['A16-2', '새 앱이 아니라, 지금 쓰는', '지금 쓰는'],
  ['A18', '송금만이 아니라 그 고객의', '송금과 함께 그 고객의'],
  ['A18', '도구이고, 고용노동부도', '도구입니다. 고용노동부도'],
  ['A18', '부품이고, 핵심은', '부품입니다. 핵심은'],
  ['A18-2', '오히려 사장님을 지켜요.', '사장님을 지켜 줘요.'],
];
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const slides = {};
for (const s of figma.getSlideGrid().flat()) { const k = s.getPluginData('apx'); if (k) slides[k] = s; }
const rx = (o) => new RegExp(o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s+'), 'g');
const find = (key, old) => {
  const s = slides[key]; if (!s) return { err: '장 없음' };
  const hits = [];
  for (const t of s.findAll((n) => n.type === 'TEXT' && vis(s, n))) for (const m of t.characters.matchAll(rx(old))) hits.push({ t, i: m.index, len: m[0].length, nl: m[0].includes('\n') });
  return hits.length === 1 ? hits[0] : { err: '맞는 곳 ' + hits.length + '개' };
};
// A4 '사장님 금리 우대' 줄의 종류 칸 '출처' → '빌려씀'
const a4cell = () => {
  const s = slides.A4, row = s.findOne((n) => n.type === 'TEXT' && vis(s, n) && n.characters.trim() === '사장님 금리 우대');
  if (!row) return { err: 'A4 금리 우대 줄 없음' };
  const cy = row.absoluteBoundingBox.y + row.absoluteBoundingBox.height / 2;
  const c = s.findAll((n) => n.type === 'TEXT' && vis(s, n) && n.characters.trim() === '출처' && Math.abs(n.absoluteBoundingBox.y + n.absoluteBoundingBox.height / 2 - cy) < 14);
  return c.length === 1 ? { t: c[0] } : { err: 'A4 출처 칸 ' + c.length + '개' };
};
// 1) 모두 확인
const bad = [];
for (const [k, o] of E) { const h = find(k, o); if (h.err) bad.push([k, o.slice(0, 30), h.err]); }
const cell = a4cell(); if (cell.err) bad.push(['A4', '출처 칸', cell.err]);
if (bad.length) { out.bad = bad; throw new Error('맞지 않는 곳이 있어 아무것도 바꾸지 않음: ' + JSON.stringify(bad)); }
// 2) 바꾸기
out.done = []; const touched = new Set();
for (const [k, o, n] of E) {
  const h = find(k, o), t = h.t;
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  const h0 = Math.round(t.height);
  if (!n && t.characters.trim() === t.characters.slice(h.i, h.i + h.len).trim()) t.visible = false;
  else {
    if (n) t.insertCharacters(h.i, n, 'AFTER');
    t.deleteCharacters(h.i + n.length, h.i + n.length + h.len);
  }
  touched.add(k);
  out.done.push([k, o.slice(0, 24), h.nl ? '줄바꿈 있었음' : '', t.textAutoResize, h0, Math.round(t.height)]);
}
{ const t = cell.t; await figma.loadFontAsync(t.fontName); const L = t.characters.length; t.insertCharacters(0, '빌려씀', 'AFTER'); t.deleteCharacters(3, 3 + L); touched.add('A4'); }
for (const k of touched) await png(slides[k], 'fix1_' + k, 0.6);
// A9 출처 자리 잡기용: 글 위치 읽기
const a9 = slides.A9;
out.a9 = a9.findAll((n) => n.type === 'TEXT' && vis(a9, n)).map((n) => [n.characters.slice(0, 20), Math.round(n.absoluteBoundingBox.x - a9.absoluteBoundingBox.x), Math.round(n.absoluteBoundingBox.y - a9.absoluteBoundingBox.y), Math.round(n.width), n.fontSize, n.fontName.family + ' ' + n.fontName.style]);
await png(a9, 'fix1_A9', 0.6);
}
return out;
