// 멘토링 1장 기대 효과 다시 배치: 은행 관점에 공간을 더 주고, 아래쪽을 인포그래픽으로. 기획 배경(왼쪽)은 그대로.
// 이전 오른쪽 요소는 지우지 않고 숨긴다. 단 설명 문장은 글자 그대로, 줄바꿈만 새 폭에 맞춘다.
const s1 = await figma.getNodeByIdAsync('6144:648');
const G0 = s1.findOne((n) => n.name === '멘토링 1장');
if (!G0) throw new Error('멘토링 1장 그룹 없음');
const keep = new Set(['기대 효과 바탕', '머리 기대 효과', '머리 선 기대 효과', '출처']);
let hid = 0;
for (const n of G0.children) if (n.x >= 600 && n.visible && !keep.has(n.name)) { n.visible = false; hid++; }
out.hid = hid;
nodes = []; cur = s1;
const X1 = 690, W1 = 410, X2 = 1160, W2 = 680;
const colHead = (x0, n, title, desc) => {
  const num = put(T(String(n), { paper: true, size: 60, color: 'blue', ls: 0, name: '번호 ' + n }), x0, 150);
  const t = put(T(title, { w: 'Bold', size: 30, ls: -1, name: '단 제목 ' + title }), x0 + num.width + 14, 0); t.y = Math.round(num.y + num.height / 2 - t.height / 2 + 4);
  return put(T(desc, { w: 'Medium', size: 18, lh: 31, color: 'gray600', ls: -0.5, name: '단 설명 ' + title }), x0, 250);
};
const subTitle = (x0, title, src, y) => {
  put(T(title, { w: 'Bold', size: 20, ls: -0.5, name: '도표 제목 ' + title }), x0, y);
  put(T(src, { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '도표 출처 ' + title }), x0, y + 30);
};
// ---- 1단 고객 (좁게) ----
colHead(X1, 1, '고객 관점', '사장님은 이체 한 번으로\n모국어 명세서 발송까지 끝내고,\n직원은 공제 이유를 모국어로 바로 확인합니다.');
subTitle(X1, '급여일 전후 비교', '1차 인터뷰(2026.10.9), PoC 체험', 410);
[['급여 처리', '월 3회', '월 1회'], ['공제 실수 확인', '송금 후', '보내기 전']].forEach(([lab, a, b], i) => {
  const y = 492 + i * 110;
  put(T(lab, { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '전후 항목 ' + lab }), X1, y);
  const bx = put(rect('전 ' + lab, 150, 52, paint('white'), 12), X1, y + 30); bx.strokes = paint('border'); bx.strokeWeight = 1.5;
  const ta = put(T(a, { w: 'Bold', size: 22, color: 'gray400', ls: -1, name: '전 값 ' + lab }), 0, 0); center(ta, X1 + 75); ta.y = Math.round(y + 56 - ta.height / 2);
  arrowR(X1 + 166, y + 56, X1 + 222, 'blue', '전후 화살표 ' + lab);
  put(rect('후 ' + lab, 172, 52, paint('blue'), 12), X1 + 238, y + 30);
  const tb = put(T(b, { w: 'Bold', size: 22, color: 'white', ls: -1, name: '후 값 ' + lab }), 0, 0); center(tb, X1 + 238 + 86); tb.y = Math.round(y + 56 - tb.height / 2);
});
{ // 38명 점 그림
  const y = 712;
  put(T('공제 이유를 이해한 외국인 직원 (38명 중)', { w: 'Medium', size: 16, color: 'gray600', ls: -0.5, name: '이해 항목' }), X1, y);
  const grid = (yy, filled, key, label, val, valKey) => {
    put(T(label, { w: 'SemiBold', size: 14, color: 'gray600', ls: -0.3, name: '점 이름 ' + label }), X1, yy);
    const v = put(T(val, { w: 'Bold', size: 22, color: valKey, ls: -1, name: '점 값 ' + label }), 0, 0); v.x = X1 + W1 - v.width; v.y = yy - 6;
    for (let i = 0; i < 38; i++) dot(X1 + (i % 19) * 21.5, yy + 26 + Math.floor(i / 19) * 21, 15, i < filled ? key : 'line', '점 ' + label + ' ' + (i + 1));
  };
  grid(y + 36, 9, 'gray400', '한국어 명세서', '9명', 'gray400');
  grid(y + 126, 38, 'blue', '모국어 명세서', '38명', 'blue');
}
// ---- 2단 은행 (넓게) ----
colHead(X2, 2, '은행 관점', '은행은 광고비를 따로 쓰지 않고, 이미 고객인 사장님을 통해\n그 직원들까지 매달 급여 계좌 고객으로 이어질 접점을 만듭니다.');
subTitle(X2, '고객을 만나는 데 드는 비용', '카카오뱅크 IR 2025년, 페이체크 비용 모델', 410);
[['광고로 데려온 고객 1명', 17253, '약 1.7만 원', 'gray400', 'ink'], ['페이체크 사업장 1곳', 2153, '연 약 2천 원', 'blue', 'blue']].forEach(([lab, v, val, bk, vk], i) => {
  const y = 478 + i * 44;
  const t = put(T(lab, { w: 'Medium', size: 15, color: 'gray600', ls: -0.5, name: '비용 항목 ' + i }), X2, 0); t.y = y + 13 - Math.round(t.height / 2);
  const w = Math.max(26, Math.round(280 * v / 17253));
  put(rect('비용 막대 ' + i, w, 26, paint(bk), 6), X2 + 190, y);
  const tv = put(T(val, { w: 'Bold', size: 18, color: vk, ls: -0.5, name: '비용 값 ' + i }), X2 + 190 + w + 12, 0); tv.y = y + 13 - Math.round(tv.height / 2);
});
{ // 사장님 1명 → 직원 약 4.5명
  const y = 478, x = X2 + 440;
  const boss = dot(x, y + 4, 44, 'blue', '사장님 점');
  const bt = put(T('사장님', { w: 'Bold', size: 12, color: 'white', ls: -0.5, name: '사장님 글' }), 0, 0); center(bt, x + 22); bt.y = y + 26 - Math.round(bt.height / 2);
  arrowR(x + 52, y + 26, x + 86, 'blue', '사장님 직원 화살표');
  for (let i = 0; i < 5; i++) { const d = dot(x + 94 + i * 30, y + 12, 26, 'blue500', '직원 점 ' + (i + 1)); if (i === 4) d.opacity = 0.45; }
  put(T('직원 약 4.5명과 매달 만남', { w: 'SemiBold', size: 14, color: 'blue', ls: -0.5, name: '직원 수 글' }), x, y + 58);
}
// 핵심 가치 다섯
put(T('은행이 얻는 것', { w: 'Bold', size: 22, ls: -0.5, name: '핵심 가치 제목' }), X2, 600);
const vals = [
  ['포지셔닝', '외국인이 월급을 받는 자리, 사장님 쪽을 먼저 차지합니다'],
  ['고객 생애 가치', '월급은 매달 나갑니다. 사장님과 직원을 매달 다시 만납니다'],
  ['락인', '쌓인 급여 기록이 분쟁 증빙, 신용 자료, 소득 이력이 됩니다'],
  ['비용', '이미 쓰는 이체 화면에 붙어 광고비가 들지 않습니다'],
  ['확장성', '고용허가제 사업장 6만 3천여 곳에서 직원을 둔 모든 사업장으로'],
];
const card = (i, x, y, w, h, strong) => {
  const [k, v] = vals[i];
  const bg = put(rect('핵심 가치 바탕 ' + k, w, h, paint('white'), 18), x, y);
  bg.effects = [{ type: 'DROP_SHADOW', color: { r: 0.004, g: 0.078, b: 0.655, a: 0.07 }, offset: { x: 0, y: 6 }, radius: 18, spread: 0, visible: true, blendMode: 'NORMAL' }];
  const b = dot(x + 22, y + 22, 34, strong ? 'blue' : 'blue50', '핵심 가치 배지 ' + k);
  const bn = put(T(String(i + 1), { w: 'Bold', size: 16, color: strong ? 'white' : 'blue', ls: 0, name: '핵심 가치 번호 ' + k }), 0, 0); center(bn, x + 39); bn.y = y + 39 - Math.round(bn.height / 2);
  const kt = put(T(k, { w: 'Bold', size: 22, color: strong ? 'blue' : 'ink', ls: -1, name: '핵심 가치 ' + k }), x + 68, 0); kt.y = y + 39 - Math.round(kt.height / 2);
  put(T(v, { w: 'Medium', size: 15, lh: 23, color: 'gray600', ls: -0.5, width: w - 44, name: '핵심 가치 설명 ' + k }), x + 22, y + 72);
};
const cw3 = Math.floor((W2 - 2 * 14) / 3), cw2 = Math.floor((W2 - 14) / 2);
for (let i = 0; i < 3; i++) card(i, X2 + i * (cw3 + 14), 646, cw3, 158, true);
for (let i = 0; i < 2; i++) card(3 + i, X2 + i * (cw2 + 14), 818, cw2, 128, false);
finish('멘토링 1장 기대 효과 (다시)');
// 겹침 점검: 설명 글이 카드 밖으로 나가는지
out.over = s1.findAll((n) => n.name.startsWith('핵심 가치 설명 ')).map((t) => { const bg = s1.findOne((m) => m.name === '핵심 가치 바탕 ' + t.name.slice(9)); return [t.name.slice(9), Math.round(bg.y + bg.height - (t.y + t.height))]; });
await png(s1, 'mentor_s1c', 1);
