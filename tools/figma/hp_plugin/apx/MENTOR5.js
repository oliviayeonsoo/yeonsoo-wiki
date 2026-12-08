// 멘토링 1장 기대 효과 다시 배치 (2026.12.8). 기획 배경(x<600)은 건드리지 않는다.
// 슬라이드는 사용자가 그룹을 풀고 손봤다. 글자는 모두 지금 슬라이드에서 읽어 그대로 쓴다(줄바꿈만 새 폭에 맞춤).
// 이전 오른쪽 요소는 지우지 않고 숨긴다.
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님: ' + figma.root.name);
if (s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (다시)')) throw new Error('이미 있음');
const get = (name) => { const n = s1.findOne((m) => m.name === name && m.type === 'TEXT'); if (!n) throw new Error('없음: ' + name); return n.characters; };
const txt = {
  d1: get('단 설명 고객 관점'), d2: get('단 설명 은행 관점'),
  c1: get('도표 제목 급여일 전후 비교'), c1s: get('도표 출처 급여일 전후 비교'),
  c2: get('도표 제목 고객을 만나는 데 드는 비용'), c2s: get('도표 출처 고객을 만나는 데 드는 비용'),
  r: ['급여 처리', '공제 실수 확인'].map((k) => [get('전후 항목 ' + k), get('전 값 ' + k), get('후 값 ' + k)]),
  u: get('전후 항목 공제 이유를 이해한 외국인 직원 (38명 중)'),
  uA: get('전 값 공제 이유를 이해한 외국인 직원 (38명 중)'), uB: get('후 값 공제 이유를 이해한 외국인 직원 (38명 중)'),
  k: [0, 1].map((i) => [get('비용 항목 ' + i), get('비용 값 ' + i)]),
  n: get('직원 수'), nd: get('직원 수 설명'),
  v: ['포지셔닝', '생애 가치', '락인', '비용', '확장성'].map((k) => [get('결론 키 ' + k), get('결론 ' + k)]),
};
// 고객 설명: 좁은 폭에 맞게 줄만 바꾼다. 글자가 달라지면 원래 것을 쓴다.
const flat = (s) => s.replace(/\s*\n\s*/g, ' ');
const d1b = '사장님은 이체 한 번으로\n모국어 명세서 발송까지 끝내고,\n직원은 공제 이유를 모국어로 바로 확인합니다.';
const d1 = flat(d1b) === flat(txt.d1) ? d1b : txt.d1;
out.d1same = d1 === d1b;
const keep = new Set(['기대 효과 바탕', '머리 기대 효과', '머리 선 기대 효과', '출처']);
let hid = 0;
for (const n of s1.children) if (n.x >= 600 && n.visible && !keep.has(n.name)) { n.visible = false; hid++; }
out.hid = hid;
nodes = []; cur = s1;
const X1 = 690, W1 = 420, X2 = 1170, W2 = 670;
const colHead = (x0, n, title, desc, w) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  return put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, name: '단 설명 ' + title }), x0, 250);
};
const subTitle = (x0, title, src, y) => {
  put(T(title, { w: 'Bold', size: 20, ls: -0.5, name: '도표 제목 ' + title }), x0, y);
  put(T(src, { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '도표 출처 ' + title }), x0, y + 30);
};
// ---- 1 고객 (좁게) ----
colHead(X1, 1, '고객 관점', d1);
subTitle(X1, txt.c1, txt.c1s, 400);
txt.r.forEach(([lab, a, b], i) => {
  const y = 474 + i * 106;
  put(T(lab, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '전후 항목 ' + lab }), X1, y);
  const bx = put(rect('전 ' + lab, 140, 52, paint('white'), 12), X1, y + 30); bx.strokes = paint('border'); bx.strokeWeight = 1.5;
  const ta = put(T(a, { w: 'Bold', size: 22, color: 'gray400', ls: -1, name: '전 값 ' + lab }), 0, 0); center(ta, X1 + 70); ta.y = Math.round(y + 56 - ta.height / 2);
  arrowR(X1 + 156, y + 56, X1 + 206, 'blue', '전후 화살표 ' + lab);
  put(rect('후 ' + lab, 198, 52, paint('blue'), 12), X1 + 222, y + 30);
  const tb = put(T(b, { w: 'Bold', size: 22, color: 'white', ls: -1, name: '후 값 ' + lab }), 0, 0); center(tb, X1 + 222 + 99); tb.y = Math.round(y + 56 - tb.height / 2);
});
{ // 38명 점 그림
  const y = 690;
  put(T(txt.u, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '이해 항목' }), X1, y);
  const grid = (yy, filled, key, label, val, valKey) => {
    put(T(label, { w: 'SemiBold', size: 14, color: 'gray600', ls: -0.3, name: '점 이름 ' + label }), X1, yy);
    const v = put(T(val, { w: 'Bold', size: 22, color: valKey, ls: -1, name: '점 값 ' + label }), 0, 0); v.x = X1 + W1 - v.width; v.y = yy - 6;
    for (let i = 0; i < 38; i++) dot(X1 + (i % 19) * 21.5, yy + 26 + Math.floor(i / 19) * 21, 15, i < filled ? key : 'line', '점 ' + label + ' ' + (i + 1));
  };
  grid(y + 36, parseInt(txt.uA, 10), 'gray400', '한국어 명세서', txt.uA, 'gray400');
  grid(y + 126, parseInt(txt.uB, 10), 'blue', '모국어 명세서', txt.uB, 'blue');
}
// ---- 2 은행 (넓게) ----
colHead(X2, 2, '은행 관점', txt.d2);
subTitle(X2, txt.c2, txt.c2s, 400);
const costs = [17253, 2153];
txt.k.forEach(([lab, val], i) => {
  const y = 474 + i * 62;
  put(T(lab, { w: 'Medium', size: 14, color: 'gray600', ls: -0.5, name: '비용 항목 ' + i }), X2, y);
  const w = Math.max(24, Math.round(270 * costs[i] / costs[0]));
  put(rect('비용 막대 ' + i, w, 24, paint(i ? 'blue' : 'gray400'), 6), X2, y + 24);
  const tv = put(T(val, { w: 'Bold', size: 18, color: i ? 'blue' : 'ink', ls: -0.5, name: '비용 값 ' + i }), X2 + w + 12, 0); tv.y = y + 36 - Math.round(tv.height / 2);
});
{ // 사장님 1명 → 직원 약 4.5명 (오른쪽)
  const x = X2 + 410, y = 478;
  dot(x, y, 44, 'blue', '사장님 점');
  const bt = put(T('사장님', { w: 'Bold', size: 11, color: 'white', ls: -0.5, name: '사장님 글' }), 0, 0); center(bt, x + 22); bt.y = y + 22 - Math.round(bt.height / 2);
  arrowR(x + 52, y + 22, x + 82, 'blue', '사장님 직원 화살표');
  for (let i = 0; i < 5; i++) { const d = dot(x + 92 + i * 30, y + 8, 28, 'blue500', '직원 점 ' + (i + 1)); if (i === 4) d.opacity = 0.45; }
  const nn = put(T(txt.n, { w: 'Bold', size: 32, color: 'blue', ls: -2, name: '직원 수' }), x, y + 58);
  put(T(txt.nd, { w: 'Medium', size: 13, lh: 20, color: 'gray600', ls: -0.5, name: '직원 수 설명' }), x, nn.y + nn.height + 4);
}
// 은행이 얻는 것: 다섯 가치. 앞 셋(포지셔닝, 생애 가치, 락인)을 크게.
put(T('은행이 얻는 것', { w: 'Bold', size: 22, ls: -0.5, name: '핵심 가치 제목' }), X2, 668);
const card = (i, x, y, w, h, strong) => {
  const [k, v] = txt.v[i];
  const bg = put(rect('핵심 가치 바탕 ' + k, w, h, paint('white'), 18), x, y);
  bg.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.078, b: 0.655, a: strong ? 0.10 : 0.06 }, offset: { x: 0, y: 6 }, radius: 18, spread: 0, visible: true, blendMode: 'NORMAL' }];
  if (strong) { bg.strokes = paint('blue200'); bg.strokeWeight = 1.5; }
  dot(x + 20, y + 20, 34, strong ? 'blue' : 'blue50', '핵심 가치 배지 ' + k);
  const bn = put(T(String(i + 1), { w: 'Bold', size: 16, color: strong ? 'white' : 'blue', ls: 0, name: '핵심 가치 번호 ' + k }), 0, 0); center(bn, x + 37); bn.y = y + 37 - Math.round(bn.height / 2);
  const kt = put(T(k, { w: 'Bold', size: strong ? 24 : 20, color: strong ? 'blue' : 'ink', ls: -1, name: '핵심 가치 ' + k }), x + 66, 0); kt.y = y + 37 - Math.round(kt.height / 2);
  put(T(v, { w: 'Medium', size: 15, lh: 23, color: strong ? 'ink' : 'gray600', ls: -0.5, width: w - 40, name: '핵심 가치 설명 ' + k }), x + 20, y + 68);
};
const cw3 = Math.floor((W2 - 2 * 14) / 3), cw2 = Math.floor((W2 - 14) / 2);
for (let i = 0; i < 3; i++) card(i, X2 + i * (cw3 + 14), 706, cw3, 152, true);
for (let i = 0; i < 2; i++) card(3 + i, X2 + i * (cw2 + 14), 872, cw2, 118, false);
finish('멘토링 1장 기대 효과 (다시)');
out.over = s1.findAll((n) => n.name.startsWith('핵심 가치 설명 ')).map((t) => { const k = t.name.slice(9); const bg = s1.findOne((m) => m.name === '핵심 가치 바탕 ' + k); return [k, Math.round(bg.y + bg.height - (t.y + t.height))]; });
const right = (nm) => { const n = s1.findOne((m) => m.name === nm && m.visible); return n ? Math.round(n.x + n.width) : null; };
out.rightEdges = { d1: right('단 설명 고객 관점'), d2: right('단 설명 은행 관점'), nd: right('직원 수 설명'), k1: right('비용 값 0'), p: right('직원 점 5'), u: right('이해 항목') };
await png(s1, 'mentor_s1d', 1);
