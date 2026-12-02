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
// ===== A18 =====
{
// A18 예상 질문과 답. 출처: 피치 총정리 Tab 1 "약점과 예상 질문" 표 10개, IR 발표 대본 탭 12장 "꼬리 질문이 나오면" 2개
const sl = await apxSlide('A18'), G = 'IR 부록 A18 예상 질문';
begin(sl, G);
header('예상 질문과 답', '가장 큰 약점은 "직원이 정말 송금과 급여 통장을 옮기나"입니다. 그래서 송금 없이 대출만으로 본전이라는 순서로 답합니다.');

const QA = [
  ['직원이 정말 송금을 옮기나요?', '몰라도 됩니다. 대출만으로 1.5%면 본전이고, 송금은 추가 수익입니다. 인터뷰로 확인하겠습니다.', 'A3'],
  ['1.5%는 어떻게 나왔나요?', '사업자 1곳 평균 대출 237만 원 × (NIM − 떼일 돈) + 예치 − 알림톡과 번역 = 연 2.5만 원. 유지비 2,316만 원을 이걸로 나눴습니다.', 'A2'],
  ['토스가 외국인 고객이 훨씬 많은데요?', '그래서 같은 방식으로 따라가지 않습니다. 토스가 가장 약한 사장님 쪽에서 두 은행은 1, 2위입니다.', 'A10'],
  ['토스가 따라 하면요?', '사장님 고객부터 키워야 하고, 급여 기록은 먼저 시작한 은행에만 쌓입니다.', 'A10'],
  ['법인 사업장은 인터넷은행이 못 받잖아요?', '맞습니다. 절반이 법인이어도 필요한 곳 수는 927곳 그대로고, 비율로는 2.9%입니다.', 'A3'],
  ['송금 회사도 적자인데 송금이 돈이 되나요?', '은행은 송금만이 아니라 그 고객의 예금과 대출을 얻습니다. 송금액의 0.1%만 가져가도 본전이 578곳으로 내려갑니다.', 'A7'],
  ['0.2%p는 어디서 나왔나요?', '두 은행이 컨설팅 수료에 이미 주는 폭입니다.', 'A1'],
  ['은행이 적법성까지 보증하나요?', '아니요. 확인할 항목을 알려 주고, 최종 확인은 사장님이 합니다.', 'A11'],
  ['번역해서 보내는 것과 같지 않나요?', '공제 이유를 읽고, 실제 입금액과 한 화면에서 대조합니다. 은행이 지급 사실을 기록합니다.', 'A15'],
  ['노무사 업무 침해 아닌가요?', '사장님이 직접 확정하는 도구이고, 고용노동부도 같은 자동 계산 프로그램을 무료로 줍니다.', 'A11'],
  ['은행이 그냥 챗GPT를 붙이면 되지 않나요?', '그게 우리 제안입니다. 번역 엔진은 바꿀 수 있는 부품이고, 핵심은 이체 화면에 붙은 점검, 기록, 금융 연결입니다.', '12장'],
  ['번역이 틀리면요?', '법적 효력은 한국어 원문에 있습니다. 공제 설명은 고용노동부 지침 문구를 미리 번역해 둔 표준 문장만 쓰고, 자유 번역은 하지 않습니다.', 'A18 이어서'],
];
const COLX = [150, 990], CW = 780, TOP = 240;
const ys = [TOP, TOP];
QA.forEach(([q, a, ref], i) => {
  const c = i < 6 ? 0 : 1, x = COLX[c];
  let y = ys[c];
  put(T('Q', { w: 'Bold', size: 21, color: 'blue', ls: 0, name: 'Q ' + (i + 1) }), x, y);
  const qt = put(T(q, { w: 'Bold', size: 21, color: 'ink', ls: -0.5, width: CW - 140, name: '질문 ' + (i + 1) }), x + 30, y);
  const rp = put(pill(ref, { fill: paint('blue50'), color: 'blue', size: 13, padX: 10, padY: 3, name: '참조 ' + ref }), 0, y + 1);
  rp.x = x + CW - rp.width;
  const at = put(T(a, { w: 'Medium', size: 18, lh: 27, color: 'gray600', ls: -0.5, width: CW - 30, name: '답 ' + (i + 1) }), x + 30, y + qt.height + 8);
  y += qt.height + 8 + at.height + 30;
  if (!(i === 5 || i === 11)) hline(x, y - 15, CW, '질문 선');
  ys[c] = y;
});
vline(960, TOP, Math.max(ys[0], ys[1]) - TOP - 20, '가운데 선');
put(T('오른쪽 위 번호는 더 자세한 부록 장입니다. 모르는 질문은 "미처 생각하지 못했는데 더 조사해서 보완하겠습니다"로 답합니다.', { size: 14, color: 'gray400', ls: 0, name: '안내' }), 150, 1010);
finish(G);
await png(sl, 'apx_A18', 0.6);
out.A18 = sl.id;
}
// ===== A19-2 =====
{
// A19 출처 목록 (2/2): 본편 장마다 적힌 출처를 덱에서 그대로 모은다(새로 쓰지 않음)
const sl = await apxSlide('A19-2'), G = 'IR 부록 A19 본편 장별 출처';
begin(sl, G);
header('본편 장별 출처', '본편 각 장 아래에 적힌 출처를 그대로 모았습니다. 부록 장의 출처는 각 장 아래에 있습니다.');

const flat = figma.getSlideGrid().flat();
const ci = flat.findIndex((s) => s.id === '4018:41');
const main = flat.slice(0, ci + 1).filter((s) => !s.isSkippedSlide);
const rows = [];
main.forEach((s, i) => {
  const seen = new Set();
  const txts = s.findAll((n) => n.type === 'TEXT' && n.visible && /^(\s*)(자료|출처|계산과 입력값 출처|각 서비스의 공개 자료)/.test(n.characters))
    .filter((n) => { let p = n.parent; while (p && p.type !== 'SLIDE') { if (!p.visible) return false; p = p.parent; } return true; })
    .map((n) => n.characters.replace(/\s*\n\s*/g, ' ').trim())
    .filter((t) => { if (seen.has(t)) return false; seen.add(t); return true; });
  if (txts.length) rows.push([(i + 1) + '쪽', txts.join('  /  ')]);
});
const end = table(150, 230, [{ w: 90, head: '본편' }, { w: 1530, head: '출처 (장에 적힌 그대로)' }], rows, { size: 15, lh: 22, pad: 9, headSize: 13 });
out['A19-2'] = sl.id; out.rows = rows.length; out.end = end;
finish(G);
await png(sl, 'apx_A19-2', 0.6);
}
// ===== ZZ-check =====
{
// 확인용: 클로징부터 부록 끝까지 장마다 작은 그림을 뽑고 순서를 돌려준다
const flatAll = figma.getSlideGrid().flat();
const start = flatAll.findIndex((s) => s.id === '4018:41');
const tail = flatAll.slice(start);
out.check = [];
for (let i = 0; i < tail.length; i++) {
  const s = tail[i];
  const key = s.getPluginData('apx') || s.id;
  out.check.push((start + i + 1) + (s.isSkippedSlide ? '*' : '') + ' ' + key);
  await png(s, 'chk_' + String(i).padStart(2, '0'), 0.25);
}
}
return out;
