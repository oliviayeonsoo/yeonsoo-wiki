// 읽기만: 본편 장 순서와 건너뛰기 여부, 첫 글 한 줄.
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
out.grid = []; let i = 0;
for (const s of figma.getSlideGrid().flat()) {
  i++; if (s.getPluginData('apx')) continue;
  const t = s.findAll((n) => n.type === 'TEXT' && vis(s, n)).map((n) => n.characters.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 6);
  out.grid.push([i, s.id, s.isSkippedSlide ? 'SKIP' : '', (t[0] || '').slice(0, 40)]);
}
