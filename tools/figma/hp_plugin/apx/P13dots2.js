// 새 13쪽(6122:101, 옛 6036:388은 건너뜀): 왼쪽 TAM, SAM, SOM 네모와 오른쪽 차트 꼬리표를 점선으로 잇는다. 색은 꼬리표 색(TAM 회색, SAM 파랑, SOM 노랑).
// 네모 오른쪽 끝에서 꼬리표 가운데 높이로 가로선. 시작점에 작은 점. 기존 요소는 그대로.
const sl = await figma.getNodeByIdAsync('6122:101');
const rel = (n) => { const a = n.absoluteBoundingBox, b = sl.absoluteBoundingBox; return { x: a.x - b.x, y: a.y - b.y, w: a.width, h: a.height }; };
const P = [['TAM', '6122:919', '6122:842', 'gray400'], ['SAM', '6122:922', '6122:870', 'blue'], ['SOM', '6122:925', '6122:899', 'yellow']];
const G = 'TAM SAM SOM 점선';
begin(sl, G);
out.lines = [];
for (const [k, boxId, tagId, col] of P) {
  const box = await figma.getNodeByIdAsync(boxId), tag = await figma.getNodeByIdAsync(tagId);
  if (!box || !tag || !box.visible || !tag.visible) throw new Error(k + ' 네모나 꼬리표가 없음');
  const b = rel(box), t = rel(tag);
  const y = Math.round(t.y + t.h / 2), x0 = Math.round(b.x + b.w) + 6, x1 = Math.round(t.x) - 6;
  const ln = figma.createLine(); ln.name = '점선 ' + k;
  ln.resize(x1 - x0, 0); ln.strokes = paint(col); ln.strokeWeight = 3; ln.strokeCap = 'ROUND'; ln.dashPattern = [0.1, 8];
  put(ln, x0, y);
  const d = figma.createEllipse(); d.name = '점 ' + k; d.resize(10, 10); d.fills = paint(col); d.strokes = paint('white'); d.strokeWeight = 2;
  put(d, x0 - 11, y - 5);
  out.lines.push([k, x0, x1, y]);
}
finish(G);
await png(sl, 'p13_new_dots', 1);
