// 부록 3차 수정: 중간점을 쉼표로 바꾸며 어색해진 A5 '원, 달러'를 '원달러 환율'로.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const E = [
  ['A5', '원, 달러 1,333.6원', '원달러 환율 1,333.6원'],
];
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const slides = {};
for (const s of figma.getSlideGrid().flat()) { const k = s.getPluginData('apx'); if (k) slides[k] = s; }
const rx = (o) => new RegExp(o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s+'), 'g');
const find = (key, old) => {
  const s = slides[key]; if (!s) return { err: '장 없음' };
  const hits = [];
  for (const t of s.findAll((n) => n.type === 'TEXT' && vis(s, n))) for (const m of t.characters.matchAll(rx(old))) hits.push({ t, i: m.index, len: m[0].length, nl: m[0].includes('\n') });
  return hits.length === 1 ? hits[0] : { err: '맞는 곳 ' + hits.length + '개' };
};
const bad = [];
for (const [k, o] of E) { const h = find(k, o); if (h.err) bad.push([k, o.slice(0, 30), h.err]); }
if (bad.length) throw new Error('맞지 않는 곳이 있어 아무것도 바꾸지 않음: ' + JSON.stringify(bad));
out.done = []; const touched = new Set();
for (const [k, o, n] of E) {
  const h = find(k, o), t = h.t;
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  if (n) t.insertCharacters(h.i, n, 'AFTER');
  t.deleteCharacters(h.i + n.length, h.i + n.length + h.len);
  touched.add(k); out.done.push([k, o.slice(0, 20), t.characters.slice(0, 60)]);
}
for (const k of touched) await png(slides[k], 'fix3_' + k, 0.6);
