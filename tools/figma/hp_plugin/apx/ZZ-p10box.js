// 읽기만: 1차 인터뷰 장(2162:698) 아래쪽(y 760 이상)에 보이는 요소를 나열한다. 인용 박스가 두 개 겹쳐 보여서 확인.
const sl = await figma.getNodeByIdAsync('2162:698');
const sx = sl.absoluteTransform[0][2], sy = sl.absoluteTransform[1][2];
const box = (n) => ({ x: Math.round(n.absoluteTransform[0][2] - sx), y: Math.round(n.absoluteTransform[1][2] - sy), w: Math.round(n.width), h: Math.round(n.height) });
out.top = sl.children.filter((n) => n.visible).map((n) => ({ id: n.id, type: n.type, name: n.name.slice(0, 40), ...box(n) }));
out.low = sl.findAll((n) => n.visible && (n.type === 'RECTANGLE' || n.type === 'TEXT') && box(n).y > 760 && box(n).y < 1000).map((n) => {
  let p = n.parent, vis = true; while (p && p.id !== sl.id) { if (!p.visible) vis = false; p = p.parent; }
  return { id: n.id, type: n.type, name: n.name.slice(0, 40), parent: n.parent.id + ' ' + n.parent.name.slice(0, 30), shown: vis, ...box(n), txt: n.type === 'TEXT' ? n.characters.slice(0, 40) : undefined };
}).filter((o) => o.shown);
