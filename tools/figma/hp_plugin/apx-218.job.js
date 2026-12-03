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
// ===== NOTES =====
{
// 본편 1~22쪽 발표자 메모를 사용자가 2026.12.3 다시 쓴 대본으로 갱신한다(14쪽은 본전 문장을 더하고 구축비 문장을 뺀 판).
// 대본 글은 사용자가 보낸 그대로다. 두 장 이상에 걸친 대본(3~4쪽, 16~18쪽)은 각 장 메모에 같은 글을 넣는다.
// 바꾸기 전 메모는 결과(out.before)에 남긴다. 플러그인이 메모를 쓸 수 없으면 아무것도 바꾸지 않고 멈춘다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const P = {
  p1: `안녕하세요. 은행 앱에서 급여 이체와 모국어 명세서를 함께 처리하는 서비스, 페이체크를 제안합니다.`,
  p2: `[바로 넘김]`,
  p3_4: `외국인 직원을 고용하는 소규모 사업장이 늘고 있습니다.

사장님은 월급을 보낸 뒤 명세서를 따로 만들고, 공제 이유도 설명해야 합니다. 직원은 한국어 명세서를 이해하기 어려워, 공제된 금액을 보고 덜 받았다고 생각할 수 있습니다.`,
  p5: `페이체크는 은행 앱의 급여 이체 화면에 들어갑니다.

이체 전에 급여와 공제를 점검합니다. 이체가 끝나면 모국어 명세서를 보내고, 실제 지급액을 확인해 줍니다.`,
  p6: `등록된 급여 정보를 바탕으로 최저임금과 숙식비 공제를 점검합니다.

숙식비 서면 동의 금액이 30만 원인데 공제액이 이를 넘으면, 이체 전에 알림을 띄웁니다.

사장님은 알림을 보고 수정할 수 있습니다. 최종 금액은 사장님이 확정하며, 실제 지급액은 명세서에 연결됩니다.`,
  p7: `직원은 카카오톡 알림으로 명세서를 받습니다.

기본급에서 숙식비와 보험료가 얼마나 빠졌는지 모국어로 확인할 수 있습니다. 은행은 명세서의 실수령액과 실제 지급액을 대조합니다.

궁금한 항목은 모국어로 질문하면 한국어로 바꿔 사장님께 전달할 수 있습니다.`,
  p8: `지급액과 이체 시각, 명세서 발송 여부, 직원의 열람 시각을 함께 남깁니다.

급여에 대한 이의가 생기면 해당 기록을 확인할 수 있습니다. 필요한 기간을 골라 PDF로 내려받을 수 있습니다.`,
  p9: `공제 항목에는 쉬운 설명을 붙입니다.

숙식비가 어떤 비용인지, 어떤 보험을 사장님이 부담하는지 안내합니다. 한국어 원문과 모국어 설명을 함께 제공합니다.`,
  p10: `1차 인터뷰에서는 직원이 있는 12곳 모두 명세서를 이체와 따로 보내고 있었습니다.

응답한 13곳 중 9곳은 이체와 명세서를 함께 처리하는 기능에 사용 의향을 보였습니다.`,
  p11: `같은 1차 조사에서 사장님과 외국인에게 PoC를 체험하게 했습니다.

사장님 12명 중 10명은 도움 없이 숙식비 경고를 찾아 수정했습니다.

외국인 38명 중 한국어 명세서에서 공제 이유를 이해했다고 답한 사람은 9명이었습니다. 모국어 명세서에서는 38명 모두 이해했다고 답했습니다.`,
  p12: `멘토링 이후에는 사장님 3곳을 대상으로 2차 체험을 진행했습니다. 세 곳 모두 도움이 된다고 답했고, 현재 쓰는 은행 앱에서 제공되면 이용하겠다고 답했습니다.

여기서 제공 주체에 대한 반응도 확인했습니다.

처음 PoC만 봤을 때는 별도 앱으로 생각해 신뢰성을 걱정하는 의견이 있었습니다.

카카오뱅크와 케이뱅크에서 제공하는 기능이라고 설명하자, 그렇다면 믿고 쓸 수 있다는 반응을 주셨습니다.

은행의 신뢰가 실제 사용을 결정하는 데 영향을 줄 수 있다는 점을 확인했습니다.`,
  p13: `초기 대상은 고용허가제 사업장 6만 3천여 곳입니다.

숙식비 등 공제 설명이 필요한 E-9 근로자 고용 사업장부터 적용하고, 다른 외국인 고용 사업장으로 넓힐 계획입니다.`,
  p14: `은행이 페이체크를 무료로 제공하는 이유는 사장님의 급여 통장과 대출 거래를 확보하기 위해서입니다.

사장님이 매달 급여 자금을 이 은행 통장에 두면, 은행은 자금 조달 비용을 줄일 수 있습니다. 사업자 대출까지 이용하면 이자 수익이 생깁니다.

카카오뱅크 기준으로 사업장 한 곳에서 연간 대출 이익 약 1만 8천 원, 예치 효과 약 9천 원을 예상했습니다.

알림톡과 번역 비용을 빼면 연간 약 2만 5천 원입니다. 사장님의 급여 통장 이용과 신규 대출이 발생한다는 가정으로 계산했습니다.

이 조건에서 연 유지비를 충당하는 데 필요한 사업장은 카카오뱅크 927곳, 케이뱅크 1,130곳입니다. 고용허가제 사업장 6만 3천여 곳 중 1.5%, 1.8%입니다. 이만큼 쓰면 은행은 본전입니다. 카카오뱅크는 전국 개인사업자의 19%가 고객이라, 같은 비율이면 기존 고객 13곳 중 1곳이 쓰면 됩니다.

이후 직원이 이 은행 통장으로 월급을 받고, 본국으로 송금하면 직원 쪽에서도 거래가 생깁니다. 그 예치금과 송금 수익은 앞의 계산에 넣지 않았습니다.

사장님의 급여 업무를 통해 고객을 확보한 뒤, 직원의 통장과 송금 거래까지 넓혀가는 수익 구조입니다.`,
  p15: `페이체크의 차별점은 실제 이체 기록을 연결한다는 점입니다.

이체 전에 공제를 점검하고, 보낸 금액을 명세서와 대조하며, 직원에게 모국어로 설명합니다.

지급부터 명세서 발송과 열람까지 은행 앱 안에 기록이 남습니다.`,
  p16_18: `토스는 광고와 송금 서비스로 외국인 고객을 먼저 확보했습니다.

다만 비교한 급여명세서 서비스는 직접 입력 방식입니다. 실제 급여 이체와 외국인 직원의 모국어 명세서를 연결하는 부분이 비어 있습니다.

카카오뱅크와 케이뱅크는 사장님 고객 기반을 활용해 이 지점에 들어갈 수 있습니다. 자료의 개인사업자 대출 잔액을 보면, 두 은행 모두 토스뱅크의 두 배 이상입니다.

외국인과 장기적으로 거래하려면, 한국에서 생활하며 매달 돈을 벌고 쓰는 체류외국인이 중요합니다.

그중 외국인 근로자는 이미 사장님과 월급으로 연결돼 있습니다. 고용허가제 사업장 한 곳에는 E-9 근로자가 평균 4.52명 있습니다.

기존 사장님 고객이 페이체크를 쓰면, 직원 여러 명에게 매달 명세서를 전달할 수 있습니다. 그 접점에서 급여 통장과 송금을 안내할 수 있습니다.

토스가 외국인 고객을 늘리는 동안, 두 은행은 사장님 기반을 활용해 월급이 지급되는 단계부터 공략할 수 있습니다.`,
  p19: `카카오뱅크는 사장님 뱅킹과 카카오톡 알림을 연결합니다. 직원은 별도 앱 설치 없이 명세서를 확인하고, 외국인 통장 개설로 이어질 수 있습니다.

케이뱅크는 KT 사장이지의 출퇴근 기록과 급여 계산값을 불러와 사장님통장에서 지급하는 방식을 제안합니다.

쌓인 지급 기록은 사장님이 대출을 신청할 때 신용평가의 보조 자료로 활용하는 방안도 제안합니다.`,
  p20: `챗GPT로 처리하려면 사장님이 급여 정보를 넣고, 번역 결과를 확인해 직원에게 보내야 합니다.

페이체크는 은행의 실제 지급 기록을 연결해 명세서를 발송합니다. 지급과 발송, 열람 기록까지 함께 관리할 수 있습니다.`,
  p21: `급여 처리 위탁과 전자 명세서 교부를 바탕으로 설계했습니다.

도입 시 부수업무 신고와 개인정보 처리 요건을 검토해야 합니다.

은행은 지급 사실을 확인하며, 급여 내용의 최종 확인은 사장님이 맡습니다.`,
  p22: `페이체크로 사장님의 급여 업무를 줄이고, 사장님과 외국인 직원의 금융 거래를 두 은행으로 연결하겠습니다. 감사합니다.`,
};
// 쪽 번호 = 건너뛰지 않은 본편 장 순서(2026.12.3 읽음)
const MAP = [
  ['2350:1185', P.p1], ['2242:234', P.p2], ['2162:628', P.p3_4], ['2159:406', P.p3_4], ['4005:1045', P.p5],
  ['2196:2368', P.p6], ['2196:2652', P.p7], ['2196:2927', P.p8], ['2231:109', P.p9], ['2162:698', P.p10],
  ['2380:164', P.p11], ['6077:2066', P.p12], ['6036:388', P.p13], ['6036:1207', P.p14], ['2170:1417', P.p15],
  ['6049:1298', P.p16_18], ['6099:44', P.p16_18], ['6100:54', P.p16_18], ['6069:3512', P.p19], ['6071:3985', P.p20],
  ['6072:4061', P.p21], ['4018:41', P.p22],
];
// 순서가 바뀌었으면 쓰지 않는다
const order = figma.getSlideGrid().flat().filter((s) => !s.isSkippedSlide).slice(0, 22).map((s) => s.id);
const want = MAP.map((m) => m[0]);
if (order.join() !== want.join()) throw new Error('장 순서가 달라짐: ' + JSON.stringify(order));
const first = await figma.getNodeByIdAsync(want[0]);
if (!('speakerNotes' in first)) throw new Error('이 플러그인 API에서는 발표자 메모를 쓸 수 없음');
out.before = {};
out.done = [];
for (const [id, txt] of MAP) {
  const s = await figma.getNodeByIdAsync(id);
  out.before[id] = s.speakerNotes;
  s.speakerNotes = txt;
  out.done.push(id + ' ' + (s.speakerNotes === txt ? 'ok' : 'mismatch'));
}
}
return out;
