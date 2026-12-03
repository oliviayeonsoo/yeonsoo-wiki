// 본편 규제 질문 장(6072:4061, "Q. 법에는 안 걸리나요?")의 그림을 부록 A11 이어서로 옮기고, 본편 장은 건너뛰기로 숨긴다(2026.12.3 사용자 요청).
// 본편 장을 복제해 A11(규제 11개 표, 6073:54) 바로 뒤에 둔다. 복제본에서는 쪽 번호만 숨기고 번호표를 단다. 그림과 글은 그대로.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
{
  const all = () => figma.getSlideGrid().flat();
  if (all().some((s) => s.getPluginData('apx') === 'A11-2')) throw new Error('A11 이어서 장이 이미 있음');
  const orig = await figma.getNodeByIdAsync('6072:4061');
  const a11 = all().find((s) => s.getPluginData('apx') === 'A11');
  if (!orig || !a11) throw new Error('규제 질문 장 또는 A11 장 없음');
  const sl = orig.clone();
  sl.setPluginData('apx', 'A11-2');
  out.reg = { id: sl.id };
  for (const n of sl.children) if (n.visible && n.type === 'TEXT' && /^\d\d$/.test(n.characters.trim())) n.visible = false; // 쪽 번호
  const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
  let placed = false;
  for (const row of grid) { const i = row.findIndex((s) => s.id === a11.id); if (i >= 0) { row.splice(i + 1, 0, sl); placed = true; break; } }
  if (!placed) throw new Error('A11 자리를 찾지 못함');
  figma.setSlideGrid(grid.filter((r) => r.length));
  sl.isSkippedSlide = a11.isSkippedSlide; // 다른 부록 장과 같게
  nodes = []; cur = sl;
  const tag = put(pill('A11 이어서', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 A11-2' }), 80, 52);
  put(T('경쟁과 두 은행', { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
  const g = figma.group(nodes, sl); g.name = 'IR 부록 번호표';
  // 본편 장은 건너뛰기
  orig.isSkippedSlide = true;
  out.reg.origSkipped = orig.isSkippedSlide;
  const seq = all().map((s) => s.getPluginData('apx')).filter(Boolean);
  out.reg.around = seq.slice(Math.max(0, seq.indexOf('A11-2') - 2), seq.indexOf('A11-2') + 3);
  await new Promise((r) => setTimeout(r, 800));
  await png(sl, 'a11_2', 0.6);
}
