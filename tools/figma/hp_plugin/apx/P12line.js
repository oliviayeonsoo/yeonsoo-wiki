// 12쪽 설문 동의 카드: 서명선 길이를 124로 맞추고 오른쪽 끝을 가지런히.
const sl = await figma.getNodeByIdAsync('6077:2066');
const g = sl.children.find((c) => c.name === '설문 동의 증명 카드 (정리)' && c.visible);
if (!g) throw new Error('정리한 카드 그룹 없음');
const card = g.children.find((c) => c.name === '카드');
const right = card.x + card.width - 22;
for (const l of g.children.filter((c) => c.name === '서명선')) { l.resize(124, 1); l.x = right - 124; }
await png(sl, 'p12_card2', 1);
