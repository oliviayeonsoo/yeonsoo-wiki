// 1차 인터뷰 장(2162:698) 카드: 위 줄(곳 수)을 질문으로 바꾸고, 곳 수는 답 옆 알약으로 옮긴다.
// 질문은 이 장에 원래 있던 질문 원문(숨긴 Q 글: 2162:717, 2319:383, 2319:375, 2319:392, 2319:400)을 그대로 쓴다.
// 사용자가 옮긴 카드 자리는 그대로 두고, 예전 위 줄은 숨긴다. 곳 수가 원문에 없는 카드(항의 질문)는 알약을 달지 않는다.
const sl = await figma.getNodeByIdAsync('2162:698');
const sx = sl.absoluteTransform[0][2], sy = sl.absoluteTransform[1][2];
const pos = (n) => ({ x: n.absoluteTransform[0][2] - sx, y: n.absoluteTransform[1][2] - sy });
const CARDS = [
  ['6077:2448', '6077:2453', '6077:2454', '명세서는 어떻게 주시나요?', '직원 있는 12곳 모두'],
  ['6077:2455', '6077:2460', '6077:2461', '급여는 어떻게 보내시나요?', '13곳 중 12곳'],
  ['6077:2462', '6077:2467', '6077:2468', '급여 관련 항의를 받은 적이 있나요?', null],
  ['6077:2469', '6077:2474', '6077:2475', '설명하기 어려운 항목은?', '13곳 중 6곳'],
  ['6077:2476', '6077:2481', '6077:2482', '이 기능이 있다면 쓰시겠어요?', '13곳 중 9곳'],
];
const G = 'IR 1차 인터뷰 카드 질문과 곳 수';
begin(sl, G);
out.cards = [];
for (const [rid, lid, aid, q, cnt] of CARDS) {
  const card = await figma.getNodeByIdAsync(rid), lab = await figma.getNodeByIdAsync(lid), ans = await figma.getNodeByIdAsync(aid);
  if (!card || !lab || !ans) throw new Error('카드 요소 없음: ' + rid);
  const lp = pos(lab), ap = pos(ans), cp = pos(card);
  if (lab.visible) { lab.visible = false; lab.name = '[숨김·질문으로 바꿈] ' + lab.name; }
  const qt = put(T('Q. ' + q, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.3, name: '질문 ' + q }), lp.x, lp.y + 2);
  emph(qt, 'Q.', 'blue', 'Bold');
  let right = ap.x + ans.width;
  if (cnt) {
    const pl = put(pill(cnt, { fill: paint('blue50'), color: 'blue', size: 14, padX: 10, padY: 4, name: '곳 수 ' + cnt }), 0, 0);
    pl.x = Math.round(ap.x + ans.width + 12); pl.y = Math.round(ap.y + ans.height / 2 - pl.height / 2);
    right = pl.x + pl.width;
  }
  right = Math.max(right, qt.x + qt.width);
  const need = Math.round(right + 26 - cp.x);
  if (need > card.width) card.resize(need, card.height);
  out.cards.push({ q, cnt, w: Math.round(card.width) });
}
finish(G);
await png(sl, 'p10_after', 0.6);
