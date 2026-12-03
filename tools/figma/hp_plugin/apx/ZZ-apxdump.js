// 읽기만: 부록 장(apx 키가 있는 장)과 본편 장의 보이는 글을 모두 뽑는다. 논지 교차 검토용.
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const flat = figma.getSlideGrid().flat();
out.main = []; out.apx = [];
let n = 0;
for (const s of flat) {
  const key = s.getPluginData('apx');
  const texts = s.findAll((t) => t.type === 'TEXT' && vis(s, t)).map((t) => t.characters.replace(/\s+/g, ' ').trim()).filter((x) => x.length > 1 && !/^\d{1,2}$/.test(x));
  if (key) out.apx.push({ key, id: s.id, skipped: s.isSkippedSlide, texts });
  else if (!s.isSkippedSlide) { n++; out.main.push({ n, id: s.id, texts }); }
}
