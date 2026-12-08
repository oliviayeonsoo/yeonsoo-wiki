// 읽기만: 멘토링 2장 준비. A16 구조, 10쪽과 12쪽 글, 마지막 장 위치.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const grid = figma.getSlideGrid();
const flat = grid.flat();
out.rows = grid.map((r) => r.length);
out.last = flat.slice(-3).map((s) => [s.id, s.name, s.getPluginData('apx'), s.isSkippedSlide]);
const a16 = flat.find((s) => s.getPluginData('apx') === 'A16');
out.a16 = a16.id;
const dump = (n, d) => {
  const r = { id: n.id, t: n.type, nm: n.name.normalize('NFC').slice(0, 40), v: n.visible, x: Math.round(n.x), y: Math.round(n.y), w: Math.round(n.width), h: Math.round(n.height) };
  if (n.type === 'TEXT') { r.c = n.characters.slice(0, 120); r.f = typeof n.fontName === 'object' ? n.fontName.family + ' ' + n.fontName.style : 'mixed'; r.fs = n.fontSize; r.ar = n.textAutoResize; r.al = n.textAlignHorizontal; }
  if (d < 2 && 'children' in n && n.type !== 'INSTANCE') r.k = n.children.map((c) => dump(c, d + 1));
  return r;
};
out.a16tree = a16.children.map((c) => dump(c, 0));
for (const id of ['2162:698', '6077:2066']) {
  const s = await figma.getNodeByIdAsync(id);
  out['t' + id] = s.findAll((t) => t.type === 'TEXT' && vis(s, t)).map((t) => t.characters.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 1);
  await png(s, 'mentor_' + id.replace(':', '_'), 0.6);
}
await png(a16, 'mentor_a16', 0.6);
