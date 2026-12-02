// 1차 인터뷰 장(2162:698): 사용자가 직접 손볼 수 있게, 보이는 새 그룹 두 개를 풀어 낱개 레이어로 둔다. 숨긴 그룹은 그대로.
// figma.ungroup이 이 환경에서 실패해서, 자식을 그룹 자리에 슬라이드로 옮긴다(빈 그룹은 Figma가 지운다). 그룹 좌표는 부모 기준이라 위치는 그대로.
const sl = await figma.getNodeByIdAsync('2162:698');
const NAMES = ['IR 1차 인터뷰 카드 질문과 곳 수', 'IR 1차 인터뷰 인용 출처'];
out.ungrouped = [];
for (const g of sl.children.filter((n) => n.type === 'GROUP' && n.visible && NAMES.includes(n.name))) {
  const name = g.name, kids = [...g.children];
  let idx = sl.children.indexOf(g);
  for (const k of kids) { const x = k.x, y = k.y; sl.insertChild(idx++, k); k.x = x; k.y = y; }
  out.ungrouped.push({ name, count: kids.length });
}
await png(sl, 'p10_after', 0.6);
