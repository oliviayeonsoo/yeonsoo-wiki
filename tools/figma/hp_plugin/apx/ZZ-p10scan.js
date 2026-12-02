// 읽기 전용: 1차 인터뷰 장(2162:698) 맨 위 레이어와 그 안 글자
const sl = await figma.getNodeByIdAsync('2162:698');
const R = (n) => { const b = n.absoluteBoundingBox, s = sl.absoluteBoundingBox; return b ? [Math.round(b.x - s.x), Math.round(b.y - s.y), Math.round(b.width), Math.round(b.height)] : null; };
out.children = sl.children.map((c) => ({
  id: c.id, t: c.type, n: c.name, v: c.visible, r: R(c),
  txt: c.visible ? (c.type === 'TEXT' ? [c.characters] : (c.findAll ? c.findAll((x) => x.type === 'TEXT' && x.visible).map((x) => x.characters.slice(0, 90)) : [])).slice(0, 8) : [],
  img: c.findAll ? c.findAll((x) => x.fills && Array.isArray(x.fills) && x.fills.some((f) => f.type === 'IMAGE')).length : 0,
}));
await png(sl, 'p10_before', 0.6);
