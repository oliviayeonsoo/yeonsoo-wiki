// 읽기만: 12쪽(6036:388) 보이는 요소 트리, 위치, 글, 채움. TAM, SAM, SOM 글과 차트 위치를 찾는다.
// 건너뛴 옛 13쪽(6036:388)에 단 점선 그룹은 숨기고, 그 바로 다음 장을 읽는다.
const oldS = await figma.getNodeByIdAsync('6036:388');
for (const c of oldS.children) if (c.name === 'TAM SAM SOM 점선' && c.visible) c.visible = false;
const flat = figma.getSlideGrid().flat();
const sl = flat[flat.findIndex((s) => s.id === '6036:388') + 1];
out.slide = { id: sl.id, skipped: sl.isSkippedSlide, oldSkipped: oldS.isSkippedSlide };
const B = sl.absoluteBoundingBox;
const fill = (n) => { try { const f = n.fills && n.fills[0]; if (!f) return ''; if (f.type === 'SOLID') return '#' + [f.color.r, f.color.g, f.color.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('') + (f.opacity < 1 ? '@' + f.opacity.toFixed(2) : ''); return f.type; } catch (e) { return '?'; } };
const walk = (n, d) => {
  if (!n.visible) return null;
  const b = n.absoluteBoundingBox || { x: 0, y: 0, width: 0, height: 0 };
  const o = { id: n.id, t: n.type, name: n.name, x: Math.round(b.x - B.x), y: Math.round(b.y - B.y), w: Math.round(b.width), h: Math.round(b.height), fill: fill(n) };
  if (n.type === 'TEXT') { o.text = n.characters.replace(/\s+/g, ' ').slice(0, 120); o.font = n.fontName === figma.mixed ? 'mixed' : n.fontName.family + ' ' + n.fontName.style; o.size = n.fontSize === figma.mixed ? 'mixed' : n.fontSize; }
  if (n.cornerRadius && n.cornerRadius !== figma.mixed) o.r = n.cornerRadius;
  if (n.strokes && n.strokes.length) o.stroke = fill({ fills: n.strokes });
  if (n.effects && n.effects.length) o.fx = n.effects.map((e) => e.type).join(',');
  if ('children' in n && d < 6) o.c = n.children.map((c) => walk(c, d + 1)).filter(Boolean);
  return o;
};
out.tree = sl.children.map((c) => walk(c, 0)).filter(Boolean);
await png(sl, 'p13_new', 1);
