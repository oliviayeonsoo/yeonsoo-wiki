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
// [브리지 작업] 클로징과 부록 순서 잡기 (2026.12.2)
// 사용자 요청: "클로징은 지금 20페이지(외국인 근로자가..) 쓰고, 부록 쫙 QnA 다음 순서에 만들어서 순서대로 넣어줘"
// 1) 클로징(4018:41)을 13장 규제 의심 대응(6072:4061) 바로 뒤로
// 2) 그 뒤에 APPENDIX 구분 장과 부록 A1~A19 (피치 총정리 대본 탭 "부록" 표 순서)
//    기존 장으로 되는 건 옮기고(A2, A9, A13, A15~A18), 새로 만들 장은 빈 장을 만들어 둔다(내용은 뒤 작업)
//    A14는 본편 인터뷰 장(2162:698)을 복제해서 쓴다(본편 장은 그대로 둠)
// 3) 부록 장마다 왼쪽 위에 번호표(A1, A2...)를 단다. 부록 장은 기존 부록처럼 건너뛰기 장으로 둔다.
const MAIN_LAST = '6072:4061', CLOSING = '4018:41';
const SEQ = [
  ['DIV', 'new'],
  ['A1', 'new'], ['A2', '6069:3824'], ['A3', 'new'], ['A4', 'new'], ['A5', 'new'], ['A6', 'new'], ['A7', 'new'],
  ['A8', 'new'], ['A9', '2295:198'],
  ['A10', 'new'], ['A10-2', 'new'], ['A11', 'new'], ['A12', 'new'], ['A13', '6056:2410'], ['A13-2', '6069:3904'],
  ['A14', 'clone:2162:698'], ['A15', '2186:2154'], ['A16', '2238:956'], ['A16-2', '2273:659'], ['A17', '2186:1994'],
  ['A18', 'new'], ['A18-2', '2343:384'], ['A19', 'new'], ['A19-2', 'new'],
];
const SECTION = { A1: '수익과 비용', A2: '수익과 비용', A3: '수익과 비용', A4: '수익과 비용', A5: '수익과 비용', A6: '수익과 비용', A7: '수익과 비용', A8: '시장', A9: '시장', A10: '경쟁과 두 은행', A11: '경쟁과 두 은행', A12: '경쟁과 두 은행', A13: '경쟁과 두 은행', A14: '서비스와 현장', A15: '서비스와 현장', A16: '서비스와 현장', A17: '서비스와 현장', A18: '서비스와 현장', A19: '서비스와 현장' };
const INDEX = [
  ['수익과 비용', [['A1', '금리 우대 0.2%p'], ['A2', '은행이 버는 곳'], ['A3', '손익분기 단계표'], ['A4', '불리하게 잡은 가정과 민감도'], ['A5', '구축비와 유지비'], ['A6', '확장 시나리오'], ['A7', '송금 세 경로']]],
  ['시장', [['A8', '시장 계산과 교차검증'], ['A9', '외국인 근로자 추세']]],
  ['경쟁과 두 은행', [['A10', '토스 비교 전체'], ['A11', '규제 11개 표'], ['A12', '개인정보 흐름'], ['A13', '두 은행 적용안 상세']]],
  ['서비스와 현장', [['A14', '현장 검증 원자료'], ['A15', '기존 명세서 서비스와 차이'], ['A16', '기능 상세'], ['A17', '가치사슬'], ['A18', '예상 질문과 답'], ['A19', '출처 목록']]],
];

const out = { made: [], moved: [], tagged: [] };
const all = () => figma.getSlideGrid().flat();
const byKey = (k) => all().find((s) => s.getPluginData('apx') === k);

// 1) 장 모으기 (없으면 만들기)
const seqSlides = [];
for (const [key, src] of SEQ) {
  let sl = byKey(key);
  if (!sl) {
    if (src === 'new') {
      sl = figma.createSlide(); sl.fills = paint('bg'); out.made.push(key);
    } else if (src.startsWith('clone:')) {
      const orig = await figma.getNodeByIdAsync(src.slice(6));
      if (!orig) throw new Error('복제할 장 없음: ' + src);
      sl = orig.clone(); out.made.push(key + ' (복제 ' + orig.id + ')');
    } else {
      sl = await figma.getNodeByIdAsync(src);
      if (!sl) throw new Error('기존 장 없음: ' + key + ' ' + src);
      out.moved.push(key + ' ' + src);
    }
    sl.setPluginData('apx', key);
  }
  seqSlides.push([key, sl]);
}
const closing = await figma.getNodeByIdAsync(CLOSING);
if (!closing) throw new Error('클로징 장 없음');

// 2) 순서: 본편 13장 뒤에 클로징, 그 뒤 부록
const moveIds = new Set([CLOSING, ...seqSlides.map(([, s]) => s.id)]);
const grid = figma.getSlideGrid().map((row) => row.filter((s) => !moveIds.has(s.id)));
let ri = -1, ci = -1;
grid.forEach((row, r) => row.forEach((s, c) => { if (s.id === MAIN_LAST) { ri = r; ci = c; } }));
if (ri < 0) throw new Error('13장(규제)을 찾지 못함');
grid[ri].splice(ci + 1, 0, closing, ...seqSlides.map(([, s]) => s));
figma.setSlideGrid(grid.filter((row) => row.length));
closing.isSkippedSlide = false;
for (const [, s] of seqSlides) s.isSkippedSlide = true;

// 3) 번호표
for (const [key, s] of seqSlides) {
  if (key === 'DIV') continue;
  const G = 'IR 부록 번호표';
  const old = s.children.find((c) => c.name === G && c.visible);
  if (old) { old.visible = false; old.name = G + ' (이전)'; }
  nodes = []; cur = s;
  const base = key.split('-')[0];
  const tag = put(pill(key.includes('-') ? base + ' 이어서' : key, { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 ' + key }), 80, 52);
  const dark = s.fills && s.fills[0] && s.fills[0].type === 'SOLID' && (s.fills[0].color.r + s.fills[0].color.g + s.fills[0].color.b) < 1.2;
  put(T(SECTION[base], { w: 'SemiBold', size: 16, color: dark ? 'blue200' : 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  const g = figma.group(nodes, s); g.name = G;
  out.tagged.push(key);
}

// 4) APPENDIX 구분 장
{
  const [, sl] = seqSlides[0];
  const G = 'IR 부록 구분 장';
  for (const ch of sl.children) if (ch.visible && ch.name === G) { ch.visible = false; ch.name = G + ' (이전)'; }
  sl.fills = paint('bg');
  nodes = []; cur = sl;
  put(T('APPENDIX', { paper: true, size: 96, color: 'blue', ls: -2, name: 'APPENDIX' }), 150, 150);
  put(T('부록', { w: 'Bold', size: 26, color: 'blue500', ls: 0, name: '부록' }), 156, 290);
  put(T('발표에 다 넣지 못한 계산과 근거입니다. 질문이 나오면 번호로 바로 엽니다.', { w: 'Medium', size: 24, rawFill: NAVY60(), name: '설명' }), 222, 291);
  const COLX = [150, 570, 990, 1410], COLW = 360, TOP = 430;
  INDEX.forEach(([sec, items], i) => {
    const x = COLX[i];
    put(T(sec, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '분류 ' + sec }), x, TOP);
    hline(x, TOP + 44, COLW, '분류 선', 'ink', 1.5);
    items.forEach(([k, t], j) => {
      const y = TOP + 64 + j * 52;
      put(T(k, { w: 'Bold', size: 19, color: 'blue', ls: 0, name: '목차 ' + k }), x, y);
      put(T(t, { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, width: COLW - 64, name: '목차 제목 ' + k }), x + 64, y);
      if (j < items.length - 1) hline(x, y + 38, COLW, '목차 선');
    });
  });
  const g = figma.group(nodes, sl); g.name = G;
  await png(sl, 'apx_div', 0.6);
}

const flat = all();
out.order = flat.map((s, i) => (i + 1) + (s.isSkippedSlide ? '*' : '') + ' ' + (s.getPluginData('apx') || s.id)).slice(-34);
return out;
