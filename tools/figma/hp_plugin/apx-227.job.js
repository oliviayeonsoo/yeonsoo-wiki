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
// ===== A11 =====
{
// A11 규제 11개 표. 출처: docs/contest-2bank-regulation.md 1~3절 (조문은 한국법제연구원 영문법령 원문 확인)
const sl = await apxSlide('A11'), G = 'IR 부록 A11 규제 11개';
begin(sl, G);
header('규제 11개 표', '페이체크를 막을 수 있는 규제를 먼저 꺼내고, 하나씩 조문과 정부 자료로 답을 붙였습니다.');

const X = 150;
const OK = (s) => ({ t: s, w: 'Bold', color: 'blue' });
const DS = (s) => ({ t: s, w: 'Bold', color: 'amber' });
const end = table(X, 236, [{ w: 56, head: '' }, { w: 384, head: '걱정' }, { w: 190, head: '결론' }, { w: 990, head: '근거' }], [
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
], { size: 17, lh: 24, pad: 8, headSize: 14, firstBold: false });

// 아래 왼쪽: 가장 조심할 곳
const by = end + 30, LW = 960;
sectionTitle('가장 조심할 곳: 공인노무사법 (법원 판단 사례 없음)', X, by, { color: 'amber' });
const d = [['사장님이 확정', '명세서는 사장님이 입력하고 확정해 교부합니다. 처벌 사례(벌금 250만 원)는 남의 업무를 대신 처리한 경우입니다.'],
  ['참고 알림', '점검은 "정부 기준과 다를 수 있다"는 알림이지 판정이 아닙니다. 최종 확인은 사장님이 합니다.'],
  ['출처 표시', '기준마다 출처를 함께 보여 줍니다. 고용노동부도 자동 계산 임금명세서 프로그램을 무료로 줍니다(2022~, 2024 기능 추가).']];
let dy = by + 42;
d.forEach(([k, v]) => {
  const a = put(T(k, { w: 'Bold', size: 16, color: 'ink', ls: -0.5, name: '설계 ' + k }), X, dy);
  const b = put(T(v, { w: 'Medium', size: 15, color: 'gray600', ls: -0.4, width: LW - 130, name: '설계 설명 ' + k }), X + 130, dy + 1);
  dy += Math.max(a.height, b.height) + 8; // 글자를 키워 줄이 늘어도 겹치지 않게 높이만큼 내린다
});
// 아래 오른쪽: 기준값이 바뀌면
const RX = 1200;
sectionTitle('기준이 바뀌면 설정값만 바꿉니다', RX, by);
put(T('숙식비 지침 개정(고용노동부 TF), 매년 최저임금 고시는 코드가 아니라 설정값으로 둡니다. 남은 확인은 은행 법무와 함께: 숙식비 지침 현행판 상한(2018년 보도 기준), 부수업무 신고 범위, 근로기준법 2026.4.7 개정 원문.', { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.4, width: 570, name: '바뀌면' }), RX, by + 42);

const srcN = source('조문 출처: 한국법제연구원 대한민국 영문법령(근로기준법 법률 제20520호, 개인정보 보호법 제19234호, 은행법 제19261호, 공인노무사법 제10321호, 신용정보법 제20304호 기준). 고용노동부 카드뉴스 2026.8.7, 부산지방고용노동청 2024.10.31, 법무법인 율촌 2025.12.23, 금융위원회 2026.4.9, 고용노동부 2024.11.17(임금명세서 작성 프로그램), 월간 노동법률 2019.12.10(처벌 사례), 헤럴드경제 2026.9.21.');
out.A11gap = Math.round(srcN.y - dy);
finish(G);
await png(sl, 'apx_A11', 0.6);
out.A11 = sl.id;
}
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
// ===== A19 =====
{
// A19 출처 목록 (1/2): 기관별 주요 출처. 출처 자체는 docs/contest-2bank-market-sizing.md, revenue-model.md, loan-preference.md, toss-compare.md, regulation.md 의 출처 절
const sl = await apxSlide('A19'), G = 'IR 부록 A19 출처 목록';
begin(sl, G);
header('출처 목록', '본편과 부록의 숫자를 낸 기관, 자료, 기준 시점입니다. 본편 장별 출처는 다음 장에 있습니다.');

const X = 150;
const grp = (s) => ({ t: s, w: 'Bold', color: 'blue' });
table(X, 230, [{ w: 300, head: '기관' }, { w: 520, head: '자료' }, { w: 220, head: '기준 시점' }, { w: 580, head: '쓴 숫자' }], [
  [grp('공공 통계'), '', '', ''],
  ['고용노동부 고용행정통계', '외국인고용 사업장현황, 외국인근로자 근무현황', '2026년 3분기', '고용허가제 사업장 63,422곳, E-9 286,884명, 곳당 4.52명, 국적별 인원'],
  ['국가데이터처, 법무부', '2025 이민자체류실태및고용조사', '2025.5 (2025.12 공표)', '외국인 임금근로자 104.7만, 한국어 읽기, 임금, 송금하는 비율 39.1%'],
  ['법무부', '월별 체류외국인, 단순기능인력 자격별 현황', '2026.10', '체류외국인 298.8만, E-9 체류 35.1만'],
  ['국세청', '국세통계 외국인 근로자 연말정산', '2023 귀속', '61.1만 명, 평균 총급여 3,278만 원'],
  ['한국은행 (국회 제출)', '외국인 근로자 해외송금', '2025', '은행 경유 4조 8,200억 원'],
  ['한국은행', '요구불예금 회전율', '2025.12', '23.6회'],
  [grp('은행 실적'), '', '', ''],
  ['카카오뱅크, 케이뱅크', '분기 실적 (비즈워치, 데이터뉴스, 아시아투데이, 아시아경제 등 보도)', '2026년 3분기', 'NIM, 조달비용률, 대손비용률, 연체율, 카카오뱅크 개인사업자 대출 4조 360억'],
  ['카카오뱅크', '개인사업자 뱅킹 (이코노미스트)', '2026.11', '이용 사업자 170만'],
  ['은행별 개인사업자 대출 (뉴스토마토)', '인터넷은행 3사 잔액', '2026년 6월 말', '3조 6,870억, 3조 3,015억, 1조 3,372억'],
  [grp('비용 기준'), '', '', ''],
  ['한국소프트웨어산업협회', 'SW사업 대가산정 가이드', '2024 개정판', '기능점수 단가 60만 5,784원, 간이법 가중치, 이윤 25%, 유지관리 10~15%'],
  ['알리고, 솔라피, Google', '알림톡 공개 요금, Cloud Translation 가격표', '2026.11', '알림톡 6.5~13원, 번역 100만 자당 20달러'],
  [grp('우대와 법령'), '', '', ''],
  ['카카오, 케이뱅크 (헤럴드경제)', '사장님 컨설팅 수료 금리 우대', '2025.11.18, 2025.12.2', '두 은행 0.2%p'],
  ['한국법제연구원', '영문법령: 근로기준법, 개인정보 보호법, 은행법, 공인노무사법, 신용정보법', '각 법률 개정 기준', '제48조②, 제26조, 제27조의2, 제27조, 제33조①'],
  [grp('팀 조사'), '', '', ''],
  ['사장님 인터뷰', '편의점, 카페, 음식점 등 소상공인 14곳', '2026.10.9', '13곳 중 9곳 사용 의향, 13곳 중 11곳 은행 안 바꿈'],
  ['PoC 테스트', '사장님 급여 보내기 과제, 외국인 명세서 비교 설문', '2026.12.1 확인', '사장님 12명 83%, 외국인 38명 100%'],
], { size: 14, lh: 19, pad: 7, headSize: 13 });
put(T('기사와 보도자료의 링크는 저장소 docs 폴더의 각 문서 출처 절과 tools/market/data/unit_economics_inputs.csv에 항목별로 있습니다.', { size: 14, color: 'gray400', ls: 0, name: '안내' }), X, 1010);
finish(G);
await png(sl, 'apx_A19', 0.6);
out.A19 = sl.id;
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
// ===== DIV =====
{
// APPENDIX 구분 장 목차 다시 그리기: 새로 넣은 이어서 장(A2-2, A8-2, A8-3, A14-2)을 부모 줄 아래에 작게 넣는다. 이전 그룹은 숨긴다.
const sl = await apxSlide('DIV'), G = 'IR 부록 구분 장';
begin(sl, G);
const INDEX = [
  ['수익과 비용', [['A1', '금리 우대 0.2%p'], ['A2', '은행이 버는 곳', [['A2-2', '수익 최대치']]], ['A3', '손익분기 단계표'], ['A4', '불리하게 잡은 가정과 민감도'], ['A5', '구축비와 유지비'], ['A6', '확장 시나리오'], ['A7', '송금 세 경로']]],
  ['시장', [['A8', '시장 계산과 교차검증', [['A8-2', '체류자격별 수요'], ['A8-3', '업종별 사업장']]], ['A9', '외국인 근로자 추세']]],
  ['경쟁과 두 은행', [['A10', '토스 비교 전체'], ['A11', '규제 11개 표', [['A11-2', '규제 한눈에']]], ['A12', '개인정보 흐름'], ['A13', '두 은행 적용안 상세']]],
  ['서비스와 현장', [['A14', '현장 검증 원자료', [['A14-2', '체험 설문 집계']]], ['A15', '기존 명세서 서비스와 차이'], ['A16', '기능 상세'], ['A17', '가치사슬'], ['A18', '예상 질문과 답'], ['A19', '출처 목록']]],
];
// 목차에 적은 이어서 장이 실제로 있는지 확인
for (const [, items] of INDEX) for (const it of items) for (const [k] of it[2] || []) await apxSlide(k);
put(T('APPENDIX', { paper: true, size: 96, color: 'blue', ls: -2, name: 'APPENDIX' }), 150, 150);
put(T('부록', { w: 'Bold', size: 26, color: 'blue500', ls: 0, name: '부록' }), 156, 290);
put(T('발표에 다 넣지 못한 계산과 근거입니다. 질문이 나오면 번호로 바로 엽니다.', { w: 'Medium', size: 24, rawFill: NAVY60(), name: '설명' }), 222, 291);
const COLX = [150, 570, 990, 1410], COLW = 360, TOP = 430;
out.bottom = [];
INDEX.forEach(([sec, items], i) => {
  const x = COLX[i];
  put(T(sec, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '분류 ' + sec }), x, TOP);
  hline(x, TOP + 44, COLW, '분류 선', 'ink', 1.5);
  let y = TOP + 64;
  items.forEach(([k, t, subs], j) => {
    put(T(k, { w: 'Bold', size: 19, color: 'blue', ls: 0, name: '목차 ' + k }), x, y);
    put(T(t, { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, width: COLW - 64, name: '목차 제목 ' + k }), x + 64, y);
    y += 30;
    for (const [sk, st] of subs || []) {
      put(T(st + ' (' + k + ' 이어서)', { w: 'Medium', size: 16, color: 'gray400', ls: -0.4, width: COLW - 64, name: '목차 이어서 ' + sk }), x + 64, y + 2);
      y += 28;
    }
    if (j < items.length - 1) hline(x, y + 8, COLW, '목차 선');
    y += 22;
  });
  out.bottom.push(y);
});
finish(G);
await png(sl, 'apx_div', 0.6);
}
return out;
