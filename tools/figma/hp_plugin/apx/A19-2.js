// A19 출처 목록 (2/2): 본편 장마다 적힌 출처를 덱에서 그대로 모은다(새로 쓰지 않음)
const sl = await apxSlide('A19-2'), G = 'IR 부록 A19 본편 장별 출처';
begin(sl, G);
header('본편 장별 출처', '본편 각 장 아래에 적힌 출처를 그대로 모았습니다. 부록 장의 출처는 각 장 아래에 있습니다.');

const flat = figma.getSlideGrid().flat();
const ci = flat.findIndex((s) => s.id === '4018:41');
const main = flat.slice(0, ci + 1).filter((s) => !s.isSkippedSlide);
const rows = [];
main.forEach((s, i) => {
  const seen = new Set();
  const txts = s.findAll((n) => n.type === 'TEXT' && n.visible && /^(\s*)(자료|출처|※|계산과 입력값 출처|각 서비스의 공개 자료)/.test(n.characters))
    .filter((n) => { let p = n.parent; while (p && p.type !== 'SLIDE') { if (!p.visible) return false; p = p.parent; } return true; })
    .map((n) => n.characters.replace(/\s*\n\s*/g, ' ').trim())
    .filter((t) => { if (seen.has(t)) return false; seen.add(t); return true; });
  if (txts.length) rows.push([(i + 1) + '쪽', txts.join('  /  ')]);
});
const end = table(150, 230, [{ w: 90, head: '본편' }, { w: 1530, head: '출처 (장에 적힌 그대로)' }], rows, { size: 13, lh: 18, pad: 6, headSize: 13 });
out['A19-2'] = sl.id; out.rows = rows.length; out.end = end;
finish(G);
await png(sl, 'apx_A19-2', 0.6);
