// [브리지 작업] 부록 2장 추가: 두 은행 수익 구조, 두 은행 운영 방식과 알림톡 질문 (2026.12.2)
// 사용자 요청: 팔로업 답(각 은행이 어떻게 버나, 두 은행이 같이 하나, 케이뱅크만 써도 톡이 오나)을 부록에 자세히, 두 장.
// 숫자 출처: docs/contest-2bank-revenue-model.md 1절(이익률), 3절(사업장 1곳 연수익), 5절(손익분기), 4절(유지관리비)
//            docs/contest-2bank-two-bank-plan.md 3~5절(두 은행 연결점), docs/contest-2bank-plan.md(알림톡 발송: 받는 쪽 은행 상관없음)
// 스타일은 기존 부록 장(6056:2410)과 같게: 회색 배경, 부록 라벨, 파랑 제목, 은행 색 구역. 건너뛰기 장으로 6056:2410 바로 뒤에 둔다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const AFTER = '6056:2410';
const KAKAO_SVG = "<svg width=\"36.738\" height=\"36.738\" viewBox=\"0 0 36.738 36.738\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"m33.289 36.738h-29.84c-1.9058 0-3.4492-1.5448-3.4492-3.4492v-29.84c0-1.9058 1.5434-3.4492 3.4492-3.4492h29.84c1.9044 0 3.4492 1.5434 3.4492 3.4492v29.84c0 1.9044-1.5448 3.4492-3.4492 3.4492\" fill=\"#FFE300\"/><path d=\"m19.547 23.421h-1.9031v-10.104h1.9031zm4.9747-5.0519c1.6412-1.0818 2.7244-2.9394 2.7244-5.0519 0-3.339-2.7078-6.0455-6.0468-6.0455h-10.134c-0.19431 0-0.35002 0.15572-0.35002 0.35002v21.495c0 0.1943 0.15572 0.3514 0.35002 0.3514h10.134c3.339 0 6.0468-2.7065 6.0468-6.0468 0-2.1125-1.0831-3.9715-2.7244-5.0519\" fill=\"#1C1C1C\"/></svg>";
const KBANK_SVG = "<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3.1,0h9.8C14.6,0,16,1.4,16,3.1v9.8c0,1.7-1.4,3.1-3.1,3.1H3.1C1.4,16,0,14.6,0,12.9V3.1C0,1.4,1.4,0,3.1,0z\" fill=\"#0114A7\"/><path d=\"M9.7,3.8L6.4,7.6V3.8H4.7v8.5h1.7V8.4l3.4,3.8H12L8.2,8l3.7-4.2H9.7z\" fill=\"#FFFFFF\"/></svg>";
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
  yellow: ['#FFE300', '브랜드/yellow-400'], yellow50: ['#FFF7CC', '옐로/yellow-50'], yellow900: ['#5E4D00', '옐로/yellow-900'], amber: ['#B58A00', '상태/amber-600'],
  ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'], gray400: ['#A3A3A3', '뉴트럴/gray-400'],
  line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'], bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', null],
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
  if (o.width) { t.resize(o.width, t.height); t.textAutoResize = 'HEIGHT'; }
  t.name = o.name || str.slice(0, 24);
  return t;
}
function emph(t, word, key, w) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  if (key) t.setRangeFills(i, i + word.length, paint(key));
  if (w) t.setRangeFontName(i, i + word.length, { family: F, style: w });
}
function svgIcon(svg, size, name) { const n = figma.createNodeFromSvg(svg); n.rescale(size / n.width); n.name = name; return n; }

let nodes = [], cur = null;
const put = (n, x, y) => { cur.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };
const center = (n, cx) => { n.x = Math.round(cx - n.width / 2); return n; };
function rect(name, w, h, fills, radius) { const r = figma.createRectangle(); r.name = name; r.resize(w, h); r.fills = fills; if (radius) r.cornerRadius = radius; return r; }
function chip(txt, bg, fg, size, name) {
  const f = figma.createFrame(); f.name = name;
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.paddingLeft = f.paddingRight = 14; f.paddingTop = f.paddingBottom = 6; f.cornerRadius = 999; f.fills = paint(bg);
  cur.appendChild(f); f.appendChild(T(txt, { w: 'Bold', size, color: fg, ls: -0.5 }));
  nodes.push(f); return f;
}
function hline(x, y, w, name) { return put(rect(name, w, 1, paint('line')), x, y); }

// 부록 장 만들기(있으면 다시 쓰기), AFTER 다음 자리에 차례로 넣기
let insertAfter = AFTER;
function slideNamed(name) {
  let sl = figma.getSlideGrid().flat().find((x) => x.name === name);
  if (!sl) { sl = figma.createSlide(); sl.name = name; }
  sl.fills = paint('bg');
  const grid = figma.getSlideGrid().map((row) => row.filter((x) => x.id !== sl.id));
  let ri = -1, ci = -1;
  grid.forEach((row, r) => row.forEach((x, c) => { if (x.id === insertAfter) { ri = r; ci = c; } }));
  if (ri < 0) throw new Error('앞 장을 찾지 못함: ' + insertAfter);
  grid[ri].splice(ci + 1, 0, sl);
  figma.setSlideGrid(grid.filter((row) => row.length));
  sl.isSkippedSlide = true;
  insertAfter = sl.id;
  return sl;
}
function start(sl, groupName, title, sub) {
  for (const ch of sl.children) if (ch.visible && ch.name.startsWith(groupName)) { ch.visible = false; ch.name = groupName + ' (이전)'; }
  nodes = []; cur = sl;
  center(put(T('부록', { w: 'Bold', size: 18, color: 'blue500', ls: 0, name: '부록 라벨' }), 0, 70), 960);
  center(put(T(title, { paper: true, size: 32, color: 'blue', align: 'CENTER', name: '제목' }), 0, 100), 960);
  center(put(T(sub, { w: 'Medium', size: 24, lh: 50, rawFill: raw('#0B1F4F', 0.6), align: 'CENTER', name: '부제목' }), 0, 148), 960);
}
function finish(sl, groupName) { const g = figma.group(nodes, sl); g.name = groupName; return g; }
function bankHead(logo, name, x, y, size) {
  put(svgIcon(logo, size, name + ' 로고'), x, y);
  put(T(name, { paper: true, size: Math.round(size * 0.6), color: 'ink', ls: -1, name: name + ' 이름' }), x + size + 12, y + size * 0.14);
}

const out = {};

// =====================================================================
// 부록 1: 두 은행은 이렇게 법니다
// =====================================================================
{
  const NAME = '부록: 두 은행은 이렇게 법니다', G = 'IR 부록 두 은행 수익 그림';
  const sl = slideNamed(NAME);
  start(sl, G, '두 은행은 이렇게 법니다', '사장님과 직원에게는 무료입니다. 은행은 예치, 대출, 송금으로 돌려받습니다.');

  // 범례와 머리
  put(T('사업장 1곳이 은행에 주는 1년 수익', { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '그래프 제목' }), 150, 246);
  put(T('외국인 직원 평균 4.52명 기준, 단계마다 앞 단계 수익을 더한 값', { w: 'Medium', size: 16, color: 'gray400', ls: -0.5, name: '그래프 설명' }), 150, 280);
  {
    let lx = 820;
    for (const [key, label] of [['yellow', '카카오뱅크'], ['blue', '케이뱅크']]) {
      put(rect('범례 ' + label, 18, 18, paint(key), 4), lx, 254);
      const t = put(T(label, { w: 'SemiBold', size: 16, color: 'gray600', ls: -0.5, name: '범례 글 ' + label }), lx + 26, 252);
      lx += 26 + t.width + 28;
    }
  }
  const BEX = 1420, BEW = 350;
  put(rect('본전 열 바탕', BEW, 470, paint('white'), 24), BEX, 236).strokes = paint('border');
  center(put(T('본전 사업장', { w: 'Bold', size: 20, color: 'ink', ls: -1, name: '본전 열 제목' }), 0, 254), BEX + BEW / 2);
  center(put(T('고용허가제 사업장 63,422곳 중', { w: 'Medium', size: 14, color: 'gray400', ls: -0.5, name: '본전 열 설명' }), 0, 284), BEX + BEW / 2);

  const MAX = 40045, BX = 520, BMAX = 640;
  const rows = [
    ['A', '급여 계좌 예치', '급여가 이 은행 사업자 통장에서 나갑니다.\n알림톡, 번역 비용(직원 1명 1년 476원)을 뺀 값', [7161, 9097], ['3,234곳', '2,546곳'], ['5.1%', '4.0%'], false],
    ['B', '+ 새 사장님 대출', '페이체크로 온 사장님이 대출도 받을 때\n(1곳 평균 대출 237.4만 원)', [24976, 20492], ['927곳', '1,130곳'], ['1.5%', '1.8%'], true],
    ['C', '+ 송금 (제휴)', '직원 절반이 통장을 옮기고, 제휴 송금에서\n은행 몫이 송금액의 0.1%일 때', [40045, 36530], ['578곳', '634곳'], ['0.9%', '1.0%'], false],
  ];
  rows.forEach(([k, title, desc, vals, be, pct, main], i) => {
    const y = 330 + i * 128;
    if (i > 0) hline(150, y - 14, 1240, '행 구분선');
    const c = figma.createEllipse(); c.name = '단계 원 ' + k; c.resize(36, 36); c.fills = main ? paint('blue') : paint('blue50'); put(c, 150, y + 4);
    center(put(T(k, { w: 'Bold', size: 18, color: main ? 'white' : 'blue', ls: 0, name: '단계 ' + k }), 0, y + 11), 168);
    put(T(title, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '단계 이름 ' + k }), 198, y + 6);
    put(T(desc, { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.5, width: 310, name: '단계 설명 ' + k }), 198, y + 42);
    vals.forEach((v, j) => {
      const by = y + 14 + j * 44, w = Math.round(BMAX * v / MAX);
      put(rect('막대 ' + k + (j ? ' 케이뱅크' : ' 카카오뱅크'), w, 32, paint(j ? 'blue' : 'yellow'), 8), BX, by);
      put(T(v.toLocaleString('en-US') + '원', { w: 'SemiBold', size: 18, color: 'ink', ls: -0.5, name: '값 ' + k + j }), BX + w + 12, by + 5);
      const n = T(be[j], { paper: true, size: main ? 30 : 24, color: main ? 'blue' : 'ink', ls: -1, name: '본전 ' + k + j });
      put(n, BEX + 40, by + (main ? -2 : 2));
      put(svgIcon(j ? KBANK_SVG : KAKAO_SVG, 20, '본전 로고'), BEX + 12, by + 7);
      put(T(pct[j], { w: 'Medium', size: 15, color: 'gray400', ls: 0, name: '본전 비율 ' + k + j }), BEX + 40 + n.width + 10, by + (main ? 10 : 9));
    });
  });

  // 아래: 왜 다른가 / 숫자에 넣지 않은 것
  hline(150, 730, 1620, '아래 구분선');
  const COLW = 760;
  put(T('두 은행 숫자가 다른 이유', { w: 'Bold', size: 21, color: 'ink', ls: -1, name: '이유 제목' }), 150, 756);
  const r1 = put(T('대출은 카카오뱅크가 더 법니다. 대출 이익률 0.75%(순이자마진 2.15% − 떼일 돈 1.40%), 케이뱅크는 0.48%(1.60% − 1.12%)입니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: COLW, name: '이유 대출' }), 150, 794);
  emph(r1, '대출은 카카오뱅크가 더 법니다.', 'ink', 'SemiBold');
  const r2 = put(T('예치는 케이뱅크가 더 법니다. 예금 이익률 2.15%(조달비용률 2.25% − 통장 금리 0.1%), 카카오뱅크는 1.78%(1.88% − 0.1%)입니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: COLW, name: '이유 예치' }), 150, 794 + r1.height + 14);
  emph(r2, '예치는 케이뱅크가 더 법니다.', 'ink', 'SemiBold');

  const RX = 1010;
  const h2 = put(T('숫자에 넣지 않은 것', { w: 'Bold', size: 21, color: 'ink', ls: -1, name: '넣지 않은 것 제목' }), RX, 756);
  { const m = chip('제안', 'yellow', 'ink', 13, '제안 칩'); m.x = RX + h2.width + 12; m.y = 757; }
  const q1 = put(T('카카오뱅크: 외국인 통장 고객이 늘어납니다. 사장님 1명이 쓰면 외국인 직원이 평균 4.52명 따라옵니다. 급여 기록은 미뤄 둔 외국인 대출의 신용평가 기반이 됩니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: COLW, name: '넣지 않은 것 카카오' }), RX, 794);
  emph(q1, '카카오뱅크:', 'ink', 'SemiBold');
  const q2 = put(T('케이뱅크: 사장님의 급여 통장이 옵니다. 급여 기록을 소상공인 신용평가(SCB)와 대출 금리 우대에 더할 수 있습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: COLW, name: '넣지 않은 것 케이' }), RX, 794 + q1.height + 14);
  emph(q2, '케이뱅크:', 'ink', 'SemiBold');

  put(T('본전 = 연 유지관리비 2,316만 원(구축비 1억 5,440만 원의 15%) ÷ 사업장 1곳 연수익.  자료: 페이체크 수익 추산(2026.11.29). 이익률은 두 은행 2026년 3분기 실적, 외국인 직원 수는 고용행정통계 2026년 3분기, 알림톡 단가는 공개 요금(알리고, 솔라피).', { size: 13, lh: 19, color: 'gray400', ls: 0, width: 1620, name: '출처' }), 150, 1010);
  const g = finish(sl, G);
  out.slide1 = sl.id; out.group1 = g.id;
  await png(sl, 'apx_revenue', 0.8);
}

// =====================================================================
// 부록 2: 같은 기능을 두 은행이 각자 운영합니다
// =====================================================================
{
  const NAME = '부록: 같은 기능을 두 은행이 각자 운영', G = 'IR 부록 두 은행 운영 그림';
  const sl = slideNamed(NAME);
  start(sl, G, '같은 기능을 두 은행이 각자 운영합니다', '한 번 만들어 각 은행 앱에 따로 붙입니다. 사장님은 쓰는 은행 하나에서만 씁니다.');

  const top = T('1~5단계와 기능 40개는 두 은행이 같습니다. 다른 건 아래 바깥 연결뿐입니다.', { w: 'SemiBold', size: 19, color: 'blue', ls: -0.5, name: '같은 것 한 줄' });
  center(put(top, 0, 214), 960);

  const LX = 150, KX = 500, BXX = 1150, CW = 620, ZT = 262, RH = 84, R0 = 350;
  put(rect('카카오뱅크 열', CW, 460, paint('yellow50'), 28), KX, ZT);
  put(rect('케이뱅크 열', CW, 460, paint('blue50'), 28), BXX, ZT);
  bankHead(KAKAO_SVG, '카카오뱅크', KX + 32, ZT + 22, 44);
  bankHead(KBANK_SVG, '케이뱅크', BXX + 32, ZT + 22, 44);
  const rows = [
    ['사장님이 쓰는 곳', '개인사업자 뱅킹 (이용 사업자 170만)', '사장님통장과 KT 사장이지 (가입 10만)', false],
    ['직원에게 보내는 길', '카카오톡 알림톡', '카카오톡 알림톡과 문자', false],
    ['직원이 이어지는 곳', '카카오뱅크 외국인 통장 (약 5분 개설)', '태국 근로자 계좌와 송금 준비 (카시콘은행 업무협약)', false],
    ['송금', '한패스 제휴, 약 200개국', '머니그램 70개국, 직접 해외계좌송금 19개국', false],
  ];
  rows.forEach(([label, a, b], i) => {
    const y = R0 + i * RH;
    if (i > 0) { hline(LX, y, 330, '행 구분선'); hline(KX + 24, y, CW - 48, '행 구분선'); hline(BXX + 24, y, CW - 48, '행 구분선'); }
    put(T(label, { w: 'Bold', size: 19, color: 'gray600', ls: -0.5, name: '행 ' + label }), LX, y + 28);
    put(T(a, { w: 'SemiBold', size: 19, color: 'ink', ls: -0.5, width: CW - 64, name: '카카오뱅크 ' + label }), KX + 32, y + 28);
    put(T(b, { w: 'SemiBold', size: 19, color: 'ink', ls: -0.5, width: CW - 64, name: '케이뱅크 ' + label }), BXX + 32, y + 28);
  });

  // Q&A
  const QY = 790;
  const qc = figma.createEllipse(); qc.name = 'Q 원'; qc.resize(44, 44); qc.fills = paint('blue'); put(qc, 150, QY);
  center(put(T('Q', { w: 'Bold', size: 22, color: 'white', ls: 0, name: 'Q' }), 0, QY + 9), 172);
  put(T('케이뱅크만 써도 직원에게 카카오톡이 가나요?', { w: 'Bold', size: 24, color: 'ink', ls: -1, name: '질문' }), 212, QY + 6);
  const ans = T('네. 알림톡은 카카오톡을 운영하는 카카오의 기업 메시지 서비스라 어느 은행이든 보낼 수 있고, 직원이 어느 은행을 쓰든 받습니다(건당 6.5~13원). 그래서 카카오뱅크만의 강점은 톡이 아니라, 명세서 바로 아래에서 외국인 통장을 열고 한패스로 송금까지 잇는 흐름입니다.', { w: 'Medium', size: 19, lh: 30, color: 'gray600', ls: -0.5, width: 1550, name: '답' });
  emph(ans, '명세서 바로 아래에서 외국인 통장을 열고 한패스로 송금까지 잇는 흐름', 'blue', 'Bold');
  put(ans, 212, QY + 52);

  put(T('자료: 이코노미스트 2026.11.2, 2026.10.12, 시대일보 2026.10.12, 전자신문 2026.5.11, 아시아경제 2026.2.3, 케이뱅크 해외송금 안내(2026.4.21), 블록미디어 2026.2.9, 알림톡 공개 요금(알리고, 솔라피)', { size: 13, lh: 19, color: 'gray400', ls: 0, width: 1620, name: '출처' }), 150, 1010);
  const g = finish(sl, G);
  out.slide2 = sl.id; out.group2 = g.id;
  await png(sl, 'apx_operate', 0.8);
}
const flat = figma.getSlideGrid().flat();
out.pos = [out.slide1, out.slide2].map((id) => flat.findIndex((x) => x.id === id) + 1);
return out;
