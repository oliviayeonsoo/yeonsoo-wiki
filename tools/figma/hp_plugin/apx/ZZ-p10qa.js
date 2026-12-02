// 읽기만: 1차 인터뷰 장(2162:698)의 숨긴 예전 Q&A 글(질문 원문)과 지금 보이는 카드 글을 읽는다.
const sl = await figma.getNodeByIdAsync('2162:698');
const sx = sl.absoluteTransform[0][2], sy = sl.absoluteTransform[1][2];
const pos = (n) => ({ x: Math.round(n.absoluteTransform[0][2] - sx), y: Math.round(n.absoluteTransform[1][2] - sy), w: Math.round(n.width), h: Math.round(n.height) });
out.old = sl.findAll((n) => n.type === 'TEXT' && n.name.startsWith('[숨김·간결화 전]')).map((n) => ({ id: n.id, txt: n.characters, ...pos(n) }));
out.cur = sl.children.filter((n) => n.visible && /^(카드|아바타|사장님 아이콘)/.test(n.name)).map((n) => ({ id: n.id, type: n.type, name: n.name, txt: n.type === 'TEXT' ? n.characters : undefined, ...pos(n) }));
