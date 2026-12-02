// 읽기만: 1차 인터뷰 장(2162:698)에서 ※ 안내문과 '사장님' 출처 줄이 어디 있는지 찾는다.
const sl = await figma.getNodeByIdAsync('2162:698');
const chain = (n) => { const a = []; let p = n.parent; while (p && p.id !== sl.id) { a.push(p.id + (p.visible ? '' : '(숨김)') + ' ' + p.name.slice(0, 30)); p = p.parent; } return a; };
out.found = sl.findAll((n) => n.type === 'TEXT' && /※|사장님|식별/.test(n.characters)).map((n) => ({
  id: n.id, vis: n.visible, name: n.name.slice(0, 40), txt: n.characters.slice(0, 80),
  x: Math.round(n.absoluteTransform[0][2] - sl.absoluteTransform[0][2]), y: Math.round(n.absoluteTransform[1][2] - sl.absoluteTransform[1][2]),
  size: n.fontSize, font: n.fontName, fill: n.fills && n.fills[0] && n.fills[0].color, parents: chain(n),
}));
