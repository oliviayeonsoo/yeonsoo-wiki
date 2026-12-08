// 멘토링 1장 기대 효과 큰 수정 (2026.12.8). 수치를 빼고 As is → To be 전후 비교로. 기획 배경(x<600)은 건드리지 않는다.
// 직전 그룹과 출처는 지우지 않고 숨긴다. 단 설명 두 문장은 직전 슬라이드에서 그대로 읽는다.
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님');
const NEW = '멘토링 1장 기대 효과 (전후)';
if (s1.findOne((n) => n.name === NEW)) throw new Error('이미 있음');
const OLD = s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (다시)');
if (!OLD) throw new Error('직전 그룹 없음');
const d1 = OLD.findOne((n) => n.name === '단 설명 고객 관점').characters;
const d2 = OLD.findOne((n) => n.name === '단 설명 은행 관점').characters;
const scale = s1.findOne((n) => n.name === '결론 확장성').characters;
OLD.visible = false;
const src = s1.findOne((n) => n.name === '출처' && n.parent === s1); if (src) src.visible = false;
nodes = []; cur = s1;
const wrap = (str, o, maxW) => {
  const lines = []; let line = '';
  for (const w of str.split(' ')) {
    const test = line ? line + ' ' + w : w;
    const t = T(test, o); const tw = t.width; t.remove();
    if (tw > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines.join('\n');
};
const X1 = 690, W1 = 450, X2 = 1190, W2 = 650;
const colHead = (x0, n, title, desc) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, name: '단 설명 ' + title }), x0, 250);
};
// 전후 한 줄: 흰 상자(As is) → 파란 상자(To be)
const RY = 416, RH = 84, RG = 20;
const row = (tag, i, x, wa, wb, a, b) => {
  const y = RY + i * (RH + RG);
  const A = put(rect('As is 상자 ' + tag, wa, RH, paint('white'), 12), x, y); A.strokes = paint('border'); A.strokeWeight = 1.5;
  const oa = { w: 'Medium', size: 15, lh: 23, color: 'gray600', ls: -0.5 };
  const ta = put(T(wrap(a, oa, wa - 40), { ...oa, name: 'As is 글 ' + tag }), x + 20, 0); ta.y = Math.round(y + RH / 2 - ta.height / 2);
  arrowR(x + wa + 12, y + RH / 2, x + wa + 48, 'blue', '전후 화살표 ' + tag);
  const bx = x + wa + 60;
  put(rect('To be 상자 ' + tag, wb, RH, paint('blue'), 12), bx, y);
  const ob = { w: 'SemiBold', size: 16, lh: 24, color: 'white', ls: -0.5 };
  const tb = put(T(wrap(b, ob, wb - 36), { ...ob, align: 'CENTER', name: 'To be 글 ' + tag }), 0, 0); center(tb, bx + wb / 2); tb.y = Math.round(y + RH / 2 - tb.height / 2);
  return bx;
};
const heads = (x, bx) => {
  put(T('As is', { w: 'Bold', size: 16, color: 'gray400', ls: 0, name: 'As is 머리 ' + x }), x, RY - 34);
  put(T('To be', { w: 'Bold', size: 16, color: 'blue', ls: 0, name: 'To be 머리 ' + x }), bx, RY - 34);
};
// ---- 1 고객 ----
colHead(X1, 1, '고객 관점', d1);
const cust = [
  ['엑셀로 만들어 출력하고 서명받는다', '이체하면 모국어 명세서가 함께 나간다'],
  ['공제 실수를 송금한 뒤에 안다', '보내기 전에 실수를 잡는다'],
  ['직원이 금액 차이를 묻는다', '직원이 공제 이유를 모국어로 확인한다'],
];
let bx1; cust.forEach(([a, b], i) => { bx1 = row('고객 ' + (i + 1), i, X1, 190, W1 - 190 - 60, a, b); });
heads(X1, bx1);
// ---- 2 은행 ----
colHead(X2, 2, '은행 관점', d2);
const bank = [
  ['포지셔닝', '외국인 고객 유치를 광고에 기댄다', '외국인이 월급을 받는 자리를 먼저 차지한다'],
  ['생애 가치', '외국인 직원은 사장님 거래와 따로 있다', '사장님 한 명을 통해 직원들까지 매달 만난다'],
  ['락인', '명세서가 엑셀과 종이에 흩어진다', '쌓인 급여 기록이 분쟁 증빙과 소득 이력이 된다'],
];
const KW = 96;
let bx2; bank.forEach(([k, a, b], i) => {
  const y = RY + i * (RH + RG);
  const kt = put(T(k, { w: 'Bold', size: 18, color: 'blue', ls: -0.5, name: '가치 ' + k }), X2, 0); kt.y = Math.round(y + RH / 2 - kt.height / 2);
  bx2 = row('은행 ' + k, i, X2 + KW, 214, W2 - KW - 214 - 60, a, b);
});
heads(X2 + KW, bx2);
// 어떻게 가능한가: 이미 쓰는 이체 화면 + 모국어 명세서 → 광고비 없는 고객 접점
{
  const cy = 860;
  const circ = (x, d, fill, stroke, label, color, w, name) => {
    const c = put(figma.createEllipse(), x, cy - d / 2); c.resize(d, d); c.name = name; c.fills = fill; if (stroke) { c.strokes = stroke; c.strokeWeight = 1.5; }
    const t = put(T(label, { w, size: 16, lh: 23, color, ls: -0.5, align: 'CENTER', name: name + ' 글' }), 0, 0); center(t, x + d / 2); t.y = Math.round(cy - t.height / 2);
  };
  let x = X2;
  circ(x, 130, paint('white'), paint('border'), '이미 쓰는\n이체 화면', 'gray600', 'Medium', '원 이체 화면'); x += 130;
  const plus = put(T('+', { w: 'Medium', size: 28, color: 'gray400', ls: 0, name: '더하기' }), 0, 0); center(plus, x + 22); plus.y = Math.round(cy - plus.height / 2); x += 44;
  circ(x, 130, paint('blue50'), paint('blue200'), '모국어\n명세서', 'blue', 'SemiBold', '원 모국어 명세서'); x += 130;
  arrowR(x + 14, cy, x + 58, 'blue', '원 화살표'); x += 72;
  circ(x, 150, paint('blue'), null, '광고비 없는\n고객 접점', 'white', 'Bold', '원 고객 접점'); x += 150;
  const sx = x + 28;
  const pk = put(T('확장성', { w: 'Bold', size: 18, color: 'blue', ls: -0.5, name: '확장성 키' }), sx, cy - 40);
  put(T(wrap(scale, { w: 'Medium', size: 15, lh: 23, ls: -0.5 }, X2 + W2 - sx), { w: 'Medium', size: 15, lh: 23, color: 'gray600', ls: -0.5, name: '확장성 글' }), sx, pk.y + pk.height + 8);
}
finish(NEW);
const g = s1.findOne((n) => n.name === NEW);
out.box = [Math.round(g.x), Math.round(g.y), Math.round(g.x + g.width), Math.round(g.y + g.height)];
out.fit = g.findAll((n) => n.name.startsWith('As is 글') || n.name.startsWith('To be 글')).map((t) => [t.name, t.characters.split('\n').length]);
await png(s1, 'mentor_s1f', 1);
