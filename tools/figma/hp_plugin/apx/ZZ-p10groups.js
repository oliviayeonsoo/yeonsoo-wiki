// 읽기만: 1차 인터뷰 장(2162:698)의 그룹과, 질문, 곳 수, 출처 줄이 어디에 들어 있는지 본다.
const sl = await figma.getNodeByIdAsync('2162:698');
out.groups = sl.children.filter((n) => n.type === 'GROUP').map((n) => ({ id: n.id, name: n.name, vis: n.visible, kids: n.children.length }));
out.items = sl.findAll((n) => /^(질문 |곳 수 |누가)/.test(n.name)).map((n) => ({ id: n.id, name: n.name, vis: n.visible, parent: n.parent.id + ' ' + n.parent.name }));
