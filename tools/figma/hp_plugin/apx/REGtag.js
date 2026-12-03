// A11 이어서(6111:295)는 바탕이 파랑이라 파란 번호표가 묻힌다. 번호표를 흰 바탕 파란 글로, 분류 글은 blue200으로(00-order의 어두운 장 규칙).
const sl = await figma.getNodeByIdAsync('6111:295');
const g = sl.children.find((c) => c.name === 'IR 부록 번호표' && c.visible);
if (!g) throw new Error('번호표 그룹 없음');
const pl = g.findOne((n) => n.name === '번호 A11-2');
pl.fills = paint('white');
const tx = pl.findOne((n) => n.type === 'TEXT');
await figma.loadFontAsync(tx.fontName);
tx.fills = paint('blue');
const cat = g.findOne((n) => n.name === '번호 분류');
await figma.loadFontAsync(cat.fontName);
cat.fills = paint('blue200');
await png(sl, 'a11_2', 0.6);
