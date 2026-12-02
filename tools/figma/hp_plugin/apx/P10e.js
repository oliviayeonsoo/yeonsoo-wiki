// 1차 인터뷰 장(2162:698): 사용자가 직접 손볼 수 있게, 보이는 새 그룹 두 개를 풀어 낱개 레이어로 둔다. 숨긴 그룹은 그대로.
const sl = await figma.getNodeByIdAsync('2162:698');
const NAMES = ['IR 1차 인터뷰 카드 질문과 곳 수', 'IR 1차 인터뷰 인용 출처'];
out.ungrouped = [];
for (const g of sl.children.filter((n) => n.type === 'GROUP' && n.visible && NAMES.includes(n.name))) {
  const kids = figma.ungroup(g);
  out.ungrouped.push({ name: g.name, count: kids.length });
}
