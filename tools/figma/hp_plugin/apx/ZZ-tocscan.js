// 읽기만: 본편 장 순서와 각 장 제목, 그리고 목차 장(2번째 보이는 장)의 글을 모두 읽는다.
out.file = figma.root.name;
const slides = figma.getSlideGrid().flat();
out.deck = [];
let toc = null, n = 0;
for (const s of slides) {
  if (s.isSkippedSlide) { out.deck.push({ id: s.id, skipped: true }); continue; }
  n++;
  const texts = s.findAll((t) => t.type === 'TEXT' && t.visible && (() => { let p = t.parent; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; })());
  const big = texts.filter((t) => typeof t.fontSize === 'number' && t.fontSize >= 28).sort((a, b) => a.y - b.y)[0];
  out.deck.push({ n, id: s.id, apx: s.getPluginData('apx') || undefined, title: big ? big.characters.slice(0, 70) : (texts[0] ? texts[0].characters.slice(0, 50) : '') });
  if (n === 2) toc = s;
}
if (toc) {
  const sx = toc.absoluteTransform[0][2], sy = toc.absoluteTransform[1][2];
  out.toc = toc.findAll((t) => t.type === 'TEXT').map((t) => {
    let p = t.parent, vis = t.visible; while (p && p.id !== toc.id) { if (!p.visible) vis = false; p = p.parent; }
    return { id: t.id, vis, name: t.name.slice(0, 30), txt: t.characters, x: Math.round(t.absoluteTransform[0][2] - sx), y: Math.round(t.absoluteTransform[1][2] - sy), w: Math.round(t.width), size: t.fontSize, font: t.fontName, auto: t.textAutoResize, parent: t.parent.id + ' ' + t.parent.name.slice(0, 25) };
  }).filter((o) => o.vis);
  await png(toc, 'toc_before', 0.6);
}
