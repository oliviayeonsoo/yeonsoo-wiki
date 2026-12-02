// [브리지 작업] 13장 의심 대응: 규제 ("은행이 이걸 해도 되나요?") (2026.12.2)
// 사용자가 12장(6071:3985)을 복제해 두었다. 같은 디자인(남색, 모서리 글, 가운데 큰 문장, 아래 행성 곡선과 태그)을 그대로 두고
// 글만 바꾸고, 가운데 본문은 레이아웃을 바꿔도 된다고 했다.
// 본문: 피치 총정리 13장 '화면' 지시 그대로 "돈과 정보가 지나는 길 그림. 화살표마다 조문 하나."
//   사장님 → 은행: 개인정보 보호법 제26조 (급여 처리 위탁)
//   은행 → 직원: 근로기준법 제48조② (전자 명세서)
//   기록 → 대출 심사: 신용정보법 제33조① 1호 (사장님이 신청한 대출)
//   은행 서비스 전체: 은행법 제27조의2 부수업무, 시작 7일 전 신고
// 근거: docs/contest-2bank-regulation.md 표와 각 절. 아래 한 줄은 대본 "은행은 체불을 판정하지 않고, 최종 확인은 사장님이 합니다."
// 복제된 12장 그림은 지우지 않고 비교 부분만 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SRC12 = '6071:3985', G12 = 'IR 12 AI 의심 대응 그림', G13 = 'IR 13 규제 의심 대응 그림', P = '규제 본문 ';
const F = 'Pretendard', PAPER = { family: 'Paperlogy', style: '7 Bold' };
await Promise.all([...['Regular', 'Medium', 'SemiBold', 'Bold'].map((st) => figma.loadFontAsync({ family: F, style: st })), figma.loadFontAsync(PAPER)]);
const C = { yellow: ['#FFE300', '브랜드/yellow-400'], ink: ['#1E1E1E', '뉴트럴/ink'], navy: ['#0B1F4F', null], navy900: ['#071433', null] };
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
const W = (o) => raw('#FFFFFF', o);
function T(str, o = {}) {
  const t = figma.createText();
  t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
  t.characters = str;
  t.fontSize = o.size || 18;
  t.fills = o.rawFill || W(1);
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = P + (o.name || str.slice(0, 20));
  return t;
}
function emph(t, word, fills, style) {
  const i = t.characters.indexOf(word);
  if (i < 0) throw new Error('강조할 말이 없음: ' + word);
  if (fills) t.setRangeFills(i, i + word.length, fills);
  if (style) t.setRangeFontName(i, i + word.length, style);
}

// ---------- 복제된 장 찾기 ----------
const flat = figma.getSlideGrid().flat();
const findG = (sl, name) => sl.children.find((ch) => ch.type === 'GROUP' && ch.name === name);
let sl = flat.find((x) => findG(x, G13));
if (!sl) {
  const cands = flat.filter((x) => x.id !== SRC12 && findG(x, G12));
  if (cands.length === 0) throw new Error('복제된 12장을 찾지 못함');
  const i12 = flat.findIndex((x) => x.id === SRC12);
  cands.sort((a, b) => Math.abs(flat.indexOf(a) - i12) - Math.abs(flat.indexOf(b) - i12));
  sl = cands[0];
  findG(sl, G12).name = G13;
}
const g = findG(sl, G13);
const kids = () => g.findAll(() => true);
const byName = (n) => g.findOne((x) => x.name === n);

// 다시 실행하면 이전 본문 숨기기
for (const n of g.children) if (n.name.startsWith(P) && n.visible) n.visible = false;
// 12장의 비교 부분 숨기기
let hid = 0;
for (const n of g.children) {
  if (/^(열 이름|왼쪽 알약|오른쪽 알약|빨간 점|화살표|왼쪽 마지막 줄|오른쪽 마지막 줄)/.test(n.name) && n.visible) { n.visible = false; hid++; }
}

// ---------- 위쪽 글 바꾸기 ----------
function setText(name, str, size) {
  const t = byName(name);
  if (!t || t.type !== 'TEXT') throw new Error('글을 찾지 못함: ' + name);
  const cx = t.x + t.width / 2;
  const font = t.getRangeFontName(0, 1), fills = t.getRangeFills(0, 1);
  t.characters = str;
  t.setRangeFontName(0, str.length, font);
  t.setRangeFills(0, str.length, fills);
  if (size) t.fontSize = size;
  return { t, cx };
}
setText('왼쪽 위 글', '의심 대응 02');
{ const { t, cx } = setText('질문', '“은행이 이걸 해도 되나요?”'); t.x = Math.round(cx - t.width / 2); }
{ const { t, cx } = setText('큰 문장', '새 규제 없이 지금 법으로 됩니다'); t.fills = W(1); emph(t, '지금 법으로', paint('yellow')); t.x = Math.round(cx - t.width / 2); }
{
  const { t, cx } = setText('둘째 문장', '돈과 정보가 지나는 길마다 조문 하나로 답합니다.');
  t.fontName = { family: F, style: 'Regular' }; t.fills = W(0.88);
  emph(t, '조문 하나', null, { family: F, style: 'Bold' });
  t.x = Math.round(cx - t.width / 2);
}

// ---------- 아래 태그 말 바꾸기 (자리와 기울기는 그대로) ----------
const tagWords = {
  '태그 모국어 명세서': '근로기준법', '태그 개인정보 보호': '개인정보 보호법', '태그 이체 기록': '위탁 약정',
  '태그 교부 증빙': '전자 명세서', '태그 최저임금 점검': '은행법', '태그 고용노동부 번역본': '부수업무 신고',
  '태그 대출 심사 자료': '신용정보법', '태그 급여 통장': '사장님 확정',
};
for (const [oldName, word] of Object.entries(tagWords)) {
  const f = byName(oldName);
  if (!f) continue;
  const [[c, s0, x], [, , y]] = f.relativeTransform;
  const cx = x + c * f.width / 2 + s0 * f.height / 2, cy = y - s0 * f.width / 2 + c * f.height / 2;
  const t = f.findOne((n) => n.type === 'TEXT');
  t.characters = word;
  const w = f.width, h = f.height;
  f.relativeTransform = [[c, s0, cx - (c * w / 2 + s0 * h / 2)], [-s0, c, cy - (-s0 * w / 2 + c * h / 2)]];
  f.name = '태그 ' + word;
}

// ---------- 가운데 본문: 돈과 정보가 지나는 길 ----------
const add = (n, x, y) => { g.appendChild(n); n.x = x; n.y = y; return n; };
function pillNode(txt, o) {
  const f = figma.createFrame(); f.name = P + (o.name || txt);
  f.layoutMode = 'HORIZONTAL'; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.counterAxisAlignItems = 'CENTER'; f.primaryAxisAlignItems = 'CENTER';
  f.paddingLeft = f.paddingRight = o.padX || 22; f.paddingTop = f.paddingBottom = o.padY || 10;
  f.cornerRadius = 999; f.fills = o.fill || [];
  if (o.stroke) { f.strokes = o.stroke; f.strokeWeight = o.strokeW || 1.5; f.strokeAlign = 'INSIDE'; }
  const t = T(txt, { w: o.w || 'SemiBold', size: o.size || 20, rawFill: o.textFill, ls: -0.5 });
  f.appendChild(t);
  if (o.minW) { f.primaryAxisSizingMode = 'FIXED'; f.resize(Math.max(o.minW, f.width), f.height); }
  sl.appendChild(f); g.appendChild(f);
  return f;
}
const placeC = (n, cx, cy) => { n.x = Math.round(cx - n.width / 2); n.y = Math.round(cy - n.height / 2); return n; };
function arrow(x0, y0, x1, y1, name) {
  // 직선 화살표 (가로 또는 세로)
  const v = figma.createVector(); v.name = P + name;
  if (y0 === y1) {
    const len = x1 - x0;
    v.vectorPaths = [{ windingRule: 'NONE', data: `M 0 7 L ${len} 7 M ${len - 11} 0 L ${len} 7 L ${len - 11} 14` }];
    v.strokes = W(0.55); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
    add(v, x0, y0 - 7);
  } else {
    const len = y1 - y0;
    v.vectorPaths = [{ windingRule: 'NONE', data: `M 7 0 L 7 ${len} M 0 ${len - 11} L 7 ${len} L 14 ${len - 11}` }];
    v.strokes = W(0.55); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
    add(v, x0 - 7, y0);
  }
}
const lawPill = (txt) => pillNode(txt, { fill: paint('yellow'), textFill: paint('ink'), w: 'Bold', size: 20, padX: 18, padY: 9, name: '조문 ' + txt });
const caption = (txt) => { const t = T(txt, { w: 'Medium', size: 18, rawFill: W(0.7), ls: -0.5, name: '설명 ' + txt }); g.appendChild(t); return t; };

// 은행 서비스 전체를 감싸는 테두리 (은행법 부수업무)
const BOX = { x: 250, y: 318, w: 1420, h: 372 };
{
  const r = figma.createRectangle(); r.name = P + '은행 서비스 테두리'; r.resize(BOX.w, BOX.h); r.cornerRadius = 36;
  r.fills = W(0.04); r.strokes = W(0.3); r.strokeWeight = 1.5; r.dashPattern = [8, 8];
  add(r, BOX.x, BOX.y);
  const lab = pillNode('은행 서비스 전체', { fill: paint('navy'), stroke: W(0.3), textFill: W(0.85), w: 'SemiBold', size: 17, padX: 16, padY: 7, name: '테두리 이름' });
  lab.x = BOX.x + 40; lab.y = BOX.y - lab.height / 2;
  const law = lawPill('은행법 제27조의2 부수업무'); law.x = lab.x + lab.width + 12; law.y = BOX.y - law.height / 2;
  const cap = caption('시작 7일 전 금융위원회 신고'); cap.x = law.x + law.width + 14; cap.y = BOX.y - cap.height / 2;
  // 테두리 선이 글 뒤로 지나가지 않게 이름 뒤에 남색 바탕
  const bg = figma.createRectangle(); bg.name = P + '테두리 이름 바탕'; bg.resize(cap.x + cap.width - lab.x + 24, 50); bg.fills = paint('navy');
  add(bg, lab.x - 12, BOX.y - 25);
  for (const n of [lab, law, cap]) g.appendChild(n);
}

// 세 주인공
const NY = 452;
const actor = (txt, cx, main) => placeC(pillNode(txt, main
  ? { fill: W(1), textFill: paint('navy'), w: 'Bold', size: 28, padX: 40, padY: 18, minW: 230, name: '주인공 ' + txt }
  : { fill: W(0.06), stroke: W(0.5), strokeW: 2, textFill: W(1), w: 'Bold', size: 28, padX: 40, padY: 18, minW: 230, name: '주인공 ' + txt }), cx, NY);
const aOwner = actor('사장님', 430, false), aBank = actor('은행', 960, true), aWorker = actor('직원', 1490, false);

// 사장님 → 은행
{
  const x0 = aOwner.x + aOwner.width + 20, x1 = aBank.x - 20;
  arrow(x0, NY, x1, NY, '화살표 사장님 은행');
  const law = lawPill('개인정보 보호법 제26조'); placeC(law, (x0 + x1) / 2, NY - 46);
  const cap = caption('급여 처리를 맡기는 위탁'); placeC(cap, (x0 + x1) / 2, NY + 36);
}
// 은행 → 직원
{
  const x0 = aBank.x + aBank.width + 20, x1 = aWorker.x - 20;
  arrow(x0, NY, x1, NY, '화살표 은행 직원');
  const law = lawPill('근로기준법 제48조②'); placeC(law, (x0 + x1) / 2, NY - 46);
  const cap = caption('전자 명세서로 교부'); placeC(cap, (x0 + x1) / 2, NY + 36);
}
// 기록 → 대출 심사
const LY = 610;
{
  const y0 = aBank.y + aBank.height + 14;
  const target = placeC(pillNode('대출 심사', { fill: W(0.06), stroke: W(0.5), strokeW: 2, textFill: W(1), w: 'Bold', size: 24, padX: 34, padY: 14, minW: 200, name: '주인공 대출 심사' }), 960, LY);
  arrow(960, y0, 960, target.y - 12, '화살표 기록 대출');
  const law = lawPill('신용정보법 제33조① 1호'); law.x = 990; law.y = Math.round((y0 + target.y) / 2 - law.height / 2 - 2);
  const cap = caption('급여 기록을 사장님이 신청한 대출 심사에'); cap.x = law.x + law.width + 14; cap.y = law.y + (law.height - cap.height) / 2;
}

// 본문 아래 한 줄 (대본)
{
  const t = T('은행은 체불을 판정하지 않습니다. 최종 확인은 사장님이 합니다.', { w: 'Medium', size: 22, rawFill: W(0.75), ls: -0.5, name: '아래 한 줄' });
  emph(t, '최종 확인은 사장님이 합니다.', paint('yellow'), { family: F, style: 'Bold' });
  g.appendChild(t); placeC(t, 960, 740);
}

await png(sl, 'ir13_reg', 0.8);
const pos = figma.getSlideGrid().flat().findIndex((x) => x.id === sl.id) + 1;
return { slide: sl.id, group: g.id, hiddenFrom12: hid, pos };
