// 14쪽: "월급 통장 예치" → "급여 계좌 예치"(사업자 통장 예치라서), "상위 5개국 직접 경로까지" → "모든 나라 직접 경로까지"(10만 원은 모든 나라 직접 값).
// 부록 장 오른쪽 아래 옛 쪽 번호(본편에서 옮겨 온 장에 남은 숫자)는 숨긴다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const flat = figma.getSlideGrid().flat();
const main = flat.filter((s) => !s.getPluginData('apx') && !s.isSkippedSlide);
const texts = (s) => s.findAll((n) => n.type === 'TEXT' && vis(s, n));
const cand = main.filter((s) => texts(s).some((t) => t.characters.includes('월급 통장 예치')));
if (cand.length !== 1) throw new Error('14쪽 후보 ' + cand.length + '개: ' + cand.map((s) => s.id).join(','));
const sl = cand[0];
out.slide = { id: sl.id, n: main.indexOf(sl) + 1 };
const R = [['월급 통장 예치', '급여 계좌 예치'], ['상위 5개국 직접 경로까지', '모든 나라 직접 경로까지']];
out.done = [];
for (const [o, n] of R) {
  let cnt = 0;
  for (const t of texts(sl)) {
    let i;
    while ((i = t.characters.indexOf(o)) >= 0) {
      await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
      t.insertCharacters(i, n, 'AFTER'); t.deleteCharacters(i + n.length, i + n.length + o.length); cnt++;
    }
  }
  if (!cnt) throw new Error('못 찾음: ' + o);
  out.done.push([o, cnt]);
}
await png(sl, 'p14_fix', 1);
// 부록 옛 쪽 번호 숨기기: 오른쪽 아래(x 1700 넘고 y 990 넘는 곳)의 1~2자리 숫자만
out.pg = [];
for (const s of flat.filter((s) => s.getPluginData('apx'))) {
  const b = s.absoluteBoundingBox;
  for (const t of texts(s)) {
    const a = t.absoluteBoundingBox;
    if (/^\s*\d{1,2}\s*$/.test(t.characters) && a.x - b.x > 1700 && a.y - b.y > 990) { t.visible = false; out.pg.push([s.getPluginData('apx'), t.characters.trim()]); }
  }
}
const a16 = flat.find((s) => s.getPluginData('apx') === 'A16');
await png(a16, 'a16_pg', 0.6);
