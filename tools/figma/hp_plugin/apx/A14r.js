// 부록 A14(현장 검증 원자료)를 다시 만든다. 사용자가 A14 장을 지웠다(2026.12.3).
// 처음처럼 본편 1차 인터뷰 장(2162:698)을 복제하고, 복제본에서만 간결 카드 요소를 숨기고 예전 상세 Q&A("[숨김·간결화 전]")를 다시 켠다.
// 본편 장은 건드리지 않는다. 자리는 A13 이어서(6069:3904) 바로 뒤, 건너뛰기 장, 왼쪽 위 번호표 A14.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const all = () => figma.getSlideGrid().flat();
if (all().some((s) => s.getPluginData('apx') === 'A14')) throw new Error('A14 장이 이미 있음');
const orig = await figma.getNodeByIdAsync('2162:698');
const after = await figma.getNodeByIdAsync('6069:3904');
if (!orig || !after) throw new Error('원본 장 또는 A13 이어서 장 없음');
const sl = orig.clone();
sl.setPluginData('apx', 'A14');
out.id = sl.id;
// 간결 카드 요소 숨기기 (복제본만)
const NEWP = /^(카드|아바타|사장님 아이콘|질문 |곳 수 |인용 박스|인용 한 줄|누가|IR 1차 인터뷰)/;
out.hid = 0; out.shown = 0;
for (const n of sl.children) {
  if (n.visible && NEWP.test(n.name)) { n.visible = false; out.hid++; }
  if (n.visible && n.type === 'TEXT' && /^\d\d$/.test(n.characters.trim())) n.visible = false; // 쪽 번호
}
// 예전 상세 Q&A 다시 켜기
for (const n of sl.findAll((x) => x.name.startsWith('[숨김·간결화 전] '))) {
  n.visible = true; n.name = n.name.replace('[숨김·간결화 전] ', ''); out.shown++;
}
// 자리: A13 이어서 바로 뒤
const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
let placed = false;
for (const row of grid) { const i = row.findIndex((s) => s.id === after.id); if (i >= 0) { row.splice(i + 1, 0, sl); placed = true; break; } }
if (!placed) throw new Error('A13 이어서 자리를 찾지 못함');
figma.setSlideGrid(grid.filter((r) => r.length));
sl.isSkippedSlide = true;
// 번호표
nodes = []; cur = sl;
const tag = put(pill('A14', { fill: paint('blue'), color: 'white', size: 20, padX: 16, padY: 6, name: '번호 A14' }), 80, 52);
put(T('서비스와 현장', { w: 'SemiBold', size: 16, color: 'gray400', ls: -0.3, name: '번호 분류' }), 80 + tag.width + 12, 60);
const g = figma.group(nodes, sl); g.name = 'IR 부록 번호표';
const seq = all().map((s) => s.getPluginData('apx')).filter(Boolean);
out.around = seq.slice(Math.max(0, seq.indexOf('A14') - 2), seq.indexOf('A14') + 3);
await new Promise((r) => setTimeout(r, 800));
await png(sl, 'a14', 0.6);
