// 읽기만: 본편 19쪽(6069:3512)과 부록 A13(6056:2410), A13 이어서(6069:3904)의 보이는 글을 읽어 겹치는지 본다.
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
out.slides = {};
for (const id of ['6069:3512', '6056:2410', '6069:3904']) {
  const s = await figma.getNodeByIdAsync(id);
  out.slides[id] = { skipped: s.isSkippedSlide, texts: s.findAll((t) => t.type === 'TEXT' && vis(s, t)).map((t) => t.characters.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 1) };
}
