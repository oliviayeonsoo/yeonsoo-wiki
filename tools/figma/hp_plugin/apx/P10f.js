// 1차 인터뷰 장(2162:698): '곳 수' 알약은 오토레이아웃 프레임이라 묶여 보인다.
// 같은 자리, 같은 크기로 둥근 사각형 + 글자 낱개 레이어를 만들고, 예전 프레임은 숨긴다(지우지 않음). 그룹은 만들지 않는다.
const sl = await figma.getNodeByIdAsync('2162:698');
const pills = sl.children.filter((n) => n.type === 'FRAME' && n.visible && n.name.startsWith('곳 수 '));
out.done = [];
for (const f of pills) {
  const t = f.children.find((c) => c.type === 'TEXT');
  if (!t) continue;
  let idx = sl.children.indexOf(f);
  const r = figma.createRectangle(); r.name = f.name + ' 바탕';
  r.resize(f.width, f.height); r.cornerRadius = f.height / 2; r.fills = JSON.parse(JSON.stringify(f.fills));
  if (f.strokes && f.strokes.length) { r.strokes = JSON.parse(JSON.stringify(f.strokes)); r.strokeWeight = f.strokeWeight; }
  sl.insertChild(idx + 1, r); r.x = f.x; r.y = f.y;
  const tx = t.clone(); tx.name = f.name;
  sl.insertChild(idx + 2, tx); tx.x = f.x + t.x; tx.y = f.y + t.y;
  f.visible = false; f.name = '[숨김·낱개로 바꿈] ' + f.name;
  out.done.push(tx.characters);
}
await png(sl, 'p10_after', 0.6);
