// 14쪽(6036:1207) 제목 '약 950 곳' → '약 1,000곳'(두 은행 평균 약 1,030곳, 사용자 요청). 그리고 17쪽 읽기(트리, 그림).
const vis0 = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
{
  const s14 = await figma.getNodeByIdAsync('6036:1207');
  const hits = s14.findAll((n) => n.type === 'TEXT' && vis0(s14, n) && n.characters.includes('약 950 곳'));
  if (hits.length !== 1) throw new Error('14쪽 제목 후보 ' + hits.length);
  const t = hits[0], o = '약 950 곳', nw = '약 1,000곳', i = t.characters.indexOf(o);
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  t.insertCharacters(i, nw, 'AFTER'); t.deleteCharacters(i + nw.length, i + nw.length + o.length);
  out.title14 = t.characters;
}
const flat17 = figma.getSlideGrid().flat().filter((s) => !s.getPluginData('apx') && !s.isSkippedSlide);
const sl = flat17[16]; out.id17 = sl.id;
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
await png(sl, 'p17_now', 1);
