// 읽기만: 본편 규제 질문 장(6072:4061)과 부록 A11(6073:54), A12(6073:55)의 보이는 글을 읽어 겹치는지 본다.
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
out.slides = {};
for (const id of ['6072:4061', '6073:54', '6073:55']) {
  const s = await figma.getNodeByIdAsync(id);
  out.slides[id] = { skipped: s.isSkippedSlide, texts: s.findAll((t) => t.type === 'TEXT' && vis(s, t)).map((t) => t.characters.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 1) };
}
