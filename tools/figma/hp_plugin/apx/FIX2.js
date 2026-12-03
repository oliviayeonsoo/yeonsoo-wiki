// 부록 2차 수정(2026.12.3): A9, A15 말투(사용자 확인), 부록 전체 중간점(·, ㆍ, ∙)을 쉼표로. 정보, 배치는 그대로.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const E = [
  ['A9', '한국은 이미 다문화국가가 되었습니다. ', ''],
  ['A9', '곳은 서비스업으로 다방면으로 넓어지고', '곳이 서비스업으로 넓어지고'],
  ['A15', '명세서를 보내는 데에서만 멈추는 기존서비스와 다르다는 차별점이 여기서 보여요.', '명세서 발송에서 멈추는 기존 서비스와 여기서 달라져요.'],
  ['A15', '저희는 그 사각지대로부터 벗어나는 길을 동행하고자 합니다.', '저희는 그 사각지대를 벗어나는 길에 함께합니다.'],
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
// 중간점: 앞뒤 공백까지 묶어 ', '로. 줄 끝이면 지우기만.
out.dots = []; out.bullets = [];
for (const [k, s] of Object.entries(slides)) {
  for (const t of s.findAll((n) => n.type === 'TEXT' && vis(s, n))) {
    if (/[•◦▪]/.test(t.characters)) out.bullets.push([k, t.characters.replace(/\s+/g, ' ').slice(0, 60)]);
    let m;
    while ((m = /[ \t]*[·ㆍ∙][ \t]*/.exec(t.characters))) {
      await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
      const a = m.index, b = a + m[0].length, ctx = t.characters.slice(Math.max(0, a - 12), b + 12).replace(/\s+/g, ' ');
      const end = b >= t.characters.length || t.characters[b] === '\n' || a === 0 || t.characters[a - 1] === '\n';
      const rep = end ? '' : ', ';
      if (rep) t.insertCharacters(a, rep, 'BEFORE');
      t.deleteCharacters(a + rep.length, b + rep.length);
      out.dots.push([k, ctx, t.characters.slice(Math.max(0, a - 12), a + rep.length + 12).replace(/\s+/g, ' ')]);
      touched.add(k);
    }
  }
}
for (const k of touched) await png(slides[k], 'fix2_' + k, 0.6);
