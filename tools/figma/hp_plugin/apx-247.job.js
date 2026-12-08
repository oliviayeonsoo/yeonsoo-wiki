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
// ===== MENTOR =====
{
// 멘토링 전 요청 자료 2장. 덱 끝에 건너뛰기로 붙인다. 1장은 레퍼런스(왼쪽 배경, 오른쪽 두 단) 구성, 2장은 A16 복제본에 라벨과 설명만 바꾼다.
const a16 = await apxSlide('A16');
for (const s of figma.getSlideGrid().flat()) if (s.getPluginData('mentor')) throw new Error('멘토링 장이 이미 있음: ' + s.id);
const s1 = figma.createSlide(); s1.fills = paint('white'); s1.setPluginData('mentor', '1'); s1.name = '멘토링 1장 왜 필요하고 무엇이 좋아지는가';
const s2 = a16.clone(); s2.setPluginData('apx', ''); s2.setPluginData('mentor', '2'); s2.name = '멘토링 2장 실제로 어떻게 쓰이는가';
{ const g = figma.getSlideGrid().map((r) => r.filter((s) => s.id !== s1.id && s.id !== s2.id)).filter((r) => r.length); g[g.length - 1].push(s1, s2); figma.setSlideGrid(g); }
s1.isSkippedSlide = true; s2.isSkippedSlide = true;
out.s1 = s1.id; out.s2 = s2.id;

// ===== 1장 =====
nodes = []; cur = s1;
const head = (txt, x, y, x1) => { const t = put(T(txt, { w: 'Bold', size: 22, ls: -0.5, name: '머리 ' + txt }), x, y); hline(x + t.width + 24, y + Math.round(t.height / 2), x1 - (x + t.width + 24), '머리 선 ' + txt); return t; };
// 왼쪽: 기획 배경
head('기획 배경', 84, 60, 540);
const q = put(T('“금액 차이를 묻는\n외국인 직원들이 있더라고요”', { w: 'SemiBold', size: 38, lh: 54, color: 'blue', ls: -2, width: 470, name: '사례 인용' }), 84, 168);
const who = put(T('베트남 직원 2명을 둔 한식 음식점, 이강춘 사장님 (1차 인터뷰, 2026.10.9)', { w: 'Medium', size: 15, lh: 22, color: 'gray400', ls: -0.3, width: 450, name: '사례 출처' }), 84, q.y + q.height + 18);
const body = put(T('이강춘 사장님은 매달 명세서를 엑셀로 만듭니다. 은행 앱에서 급여가 나갔는지 확인한 뒤, 명세서를 출력해 직원 서명을 받습니다. 직원이 금액 차이를 물으면 공제를 설명할 자료가 없습니다.', { w: 'Regular', size: 19, lh: 34, ls: -0.5, width: 440, name: '사례 본문' }), 84, who.y + who.height + 22);
let y = Math.max(body.y + body.height + 64, 640);
const h2 = put(T('기존 서비스로 해결되지 않는 이유', { w: 'Bold', size: 19, ls: -0.5, name: '소제목 기존 서비스' }), 84, y);
const why = put(T('모두 명세서라는 ‘문서’를 보내는 데에서 멈춰요. 실제로 나간 돈과 잇지는 않고 있어서, 외국인 직원은 보지 못하고 있죠.', { w: 'Medium', size: 16, lh: 26, color: 'gray600', ls: -0.5, width: 440, name: '기존 서비스 한 줄' }), 84, h2.y + h2.height + 10);
y = why.y + why.height + 18;
const svc = [['토스 급여명세서', '사장님이 직접 입력'], ['KT 사장이지', '근태 기록으로 계산'], ['더존 NAHAGO', '세무사가 입력'], ['페이체크', '실제 이체 기록과 연결']];
svc.forEach(([a, b], i) => {
  const me = i === svc.length - 1;
  put(rect('기존 서비스 막대 ' + a, 440, 40, me ? paint('blue') : paint('bg'), 8), 84, y);
  const ta = put(T(a, { w: 'Bold', size: 15, color: me ? 'white' : 'ink', ls: -0.3, name: '서비스 ' + a }), 100, 0); ta.y = Math.round(y + 20 - ta.height / 2);
  const tb = put(T(b, { w: 'Medium', size: 15, color: me ? 'white' : 'gray600', ls: -0.3, name: '방식 ' + a }), 0, 0); tb.x = Math.round(84 + 440 - 16 - tb.width); tb.y = Math.round(y + 20 - tb.height / 2);
  y += 48;
});
out.leftBottom = y;
// 오른쪽: 기대 효과
const pane = rect('기대 효과 바탕', 1320, 1080, paint('blue50'), 0); pane.fills = [{ ...pane.fills[0], opacity: 0.45 }];
put(pane, 600, 0);
head('기대 효과', 668, 60, 1840);
const cols = [690, 1290], CW = 540;
const colHead = (x0, n, title, desc) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  return put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, width: CW, name: '단 설명 ' + title }), x0, 250);
};
const chartTitle = (x0, title, src, yy) => {
  center(put(T(title, { w: 'Bold', size: 20, ls: -0.5, name: '도표 제목 ' + title }), 0, yy), x0 + CW / 2);
  center(put(T(src, { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '도표 출처 ' + title }), 0, yy + 32), x0 + CW / 2);
};
// 1단 고객
colHead(cols[0], 1, '고객 관점', '사장님은 이체 한 번으로 모국어 명세서 발송까지 끝내고, 직원은 공제 이유를 모국어로 바로 확인합니다.');
chartTitle(cols[0], '급여일 전후 비교', '1차 인터뷰(2026.10.9), PoC 체험(사장님 12명, 외국인 38명)', 400);
const rows = [['급여 처리', '월 3회', '월 1회'], ['공제 실수 확인', '송금 후', '보내기 전'], ['공제 이유를 이해한 외국인 직원 (38명 중)', '9명', '38명']];
rows.forEach(([lab, a, b], i) => {
  const yy = 500 + i * 140, x0 = cols[0];
  put(T(lab, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '전후 항목 ' + lab }), x0, yy);
  const bx = put(rect('전 ' + lab, 210, 60, paint('white'), 14), x0, yy + 34); bx.strokes = paint('border'); bx.strokeWeight = 1.5;
  const ta = put(T(a, { w: 'Bold', size: 24, color: 'gray400', ls: -1, name: '전 값 ' + lab }), 0, 0); center(ta, x0 + 105); ta.y = Math.round(yy + 64 - ta.height / 2);
  arrowR(x0 + 228, yy + 64, x0 + 300, 'blue', '전후 화살표 ' + lab);
  put(rect('후 ' + lab, 222, 60, paint('blue'), 14), x0 + 318, yy + 34);
  const tb = put(T(b, { w: 'Bold', size: 24, color: 'white', ls: -1, name: '후 값 ' + lab }), 0, 0); center(tb, x0 + 318 + 111); tb.y = Math.round(yy + 64 - tb.height / 2);
});
// 2단 은행
colHead(cols[1], 2, '은행 관점', '은행은 광고비를 따로 쓰지 않고, 이미 고객인 사장님을 통해 그 직원들까지 매달 급여 계좌 고객으로 이어질 접점을 만듭니다.');
chartTitle(cols[1], '고객을 만나는 데 드는 비용', '카카오뱅크 IR 2025년, 페이체크 비용 모델', 400);
const x1 = cols[1], BAR = 330;
const bars = [['광고로 데려온 고객 1명 (카카오뱅크)', 17253, '약 1.7만 원', 'gray400', 'ink'], ['페이체크 사업장 1곳 (사장님 1명, 직원 약 4.5명)', 2153, '연 약 2천 원', 'blue', 'blue']];
bars.forEach(([lab, v, val, barKey, valKey], i) => {
  const yy = 500 + i * 110;
  put(T(lab, { w: 'Medium', size: 17, color: 'gray600', ls: -0.5, name: '비용 항목 ' + i }), x1, yy);
  const w = Math.max(40, Math.round(BAR * v / 17253));
  put(rect('비용 막대 ' + i, w, 44, paint(barKey), 8), x1, yy + 32);
  const t = put(T(val, { w: 'Bold', size: 24, color: valKey, ls: -1, name: '비용 값 ' + i }), x1 + w + 16, 0); t.y = Math.round(yy + 54 - t.height / 2);
});
const big = put(T('약 4.5명', { paper: true, size: 44, color: 'blue', ls: -1, name: '직원 수' }), x1, 728);
put(T('사장님 1명을 통해 매달 만나는 외국인 직원\n(고용허가제 사업장 평균 E-9 근로자 4.52명)', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, name: '직원 수 설명' }), x1 + big.width + 18, 732);
const pts = [['비용', '이미 쓰는 이체 화면에 붙어 광고비가 들지 않습니다'], ['생애 가치', '월급은 매달 나가, 사장님과 직원을 매달 만납니다'], ['포지셔닝', '외국인이 월급을 받는 자리를 먼저 차지합니다'], ['확장성', '고용허가제 사업장에서 직원을 둔 모든 사업장으로'], ['락인', '쌓인 급여 기록이 사장님과 직원을 붙잡습니다']];
pts.forEach(([k, v], i) => {
  const yy = 824 + i * 34;
  put(T(k, { w: 'Bold', size: 16, color: 'blue', ls: -0.5, name: '결론 키 ' + k }), x1, yy);
  put(T(v, { w: 'Medium', size: 16, ls: -0.5, name: '결론 ' + k }), x1 + 92, yy);
});
const src = put(T('자료: 1차 인터뷰(2026.10.9, 13곳 응답), PoC 체험(사장님 12명, 외국인 38명), 카카오뱅크 IR(2025년 광고선전비 314억 원 ÷ 2025년 신규 고객 182만 명), 고용허가제 사업장당 E-9 평균 4.52명, 페이체크 비용 모델(알림톡과 번역 연 2,153원, 고정 유지비 별도)', { size: 12, lh: 18, color: 'gray400', ls: 0, width: 1150, name: '출처' }), 690, 0);
src.y = 1056 - Math.round(src.height);
finish('멘토링 1장');

// ===== 2장: A16 복제본 =====
for (const ch of s2.children) if (ch.name === 'IR 부록 번호표') ch.visible = false;
const edit = [
  ['잔액이 모자라면', '급여일 3일 전 알림을 열면\n→ 잔액 부족을 미리 알려요', '시작'],
  ['최저임금과 숙식비', '보내기를 누르면\n→ 숙식비 초과를 먼저 잡아요', '핵심 기능'],
  ['지급과 교부 기록이', '급여 기록을 열면\n→ 열람, 문의, 대출 우대를 봐요', '결과'],
];
nodes = []; cur = s2;
out.s2edit = [];
for (const [start, txt, lab] of edit) {
  const hits = s2.children.filter((n) => n.type === 'TEXT' && n.visible && n.characters.startsWith(start));
  if (hits.length !== 1) throw new Error(start + ' ' + hits.length + '개');
  const t = hits[0], cx = t.x + t.width / 2;
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  const L = t.characters.length; t.insertCharacters(0, txt, 'AFTER'); t.deleteCharacters(txt.length, txt.length + L);
  t.textAutoResize = 'WIDTH_AND_HEIGHT'; t.x = Math.round(cx - t.width / 2);
  const p = put(pill(lab, { fill: paint('blue'), color: 'white', size: 15, padX: 14, padY: 5, name: '라벨 ' + lab }), 0, 0);
  p.x = Math.round(cx - p.width / 2); p.y = Math.round(t.y + t.height + 10);
  out.s2edit.push([lab, Math.round(t.x), Math.round(t.width), Math.round(t.y + t.height), Math.round(p.y + p.height)]);
}
finish('멘토링 화면 라벨');
await png(s1, 'mentor_s1', 1);
await png(s2, 'mentor_s2', 0.8);
}
return out;
