// 17쪽(6069:3512)을 복제해 바로 뒤에 두고(건너뛰기), 복제본에서만 넓이/깊이/표준 구조로 글을 바꾼다. 원본은 그대로.
// 배치, 패널, 번호, 연결선, 폰 화면은 그대로. 은행 이름 옆에 한 단어 칩(넓이, 깊이)만 더한다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const orig = await figma.getNodeByIdAsync('6069:3512');
if (!orig || !orig.findOne((n) => n.type === 'TEXT' && n.characters.includes('카카오뱅크와 케이뱅크만이'))) throw new Error('17쪽이 예상과 다름');
const sl = orig.clone();
const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== sl.id));
let placed = false;
for (const row of grid) { const i = row.findIndex((s) => s.id === orig.id); if (i >= 0) { row.splice(i + 1, 0, sl); placed = true; break; } }
if (!placed) throw new Error('17쪽 자리를 찾지 못함');
figma.setSlideGrid(grid.filter((r) => r.length));
sl.isSkippedSlide = true;
out.copy = sl.id;
const byName = (nm) => { const a = sl.findAll((n) => n.type === 'TEXT' && n.visible && n.name.startsWith(nm)); if (a.length !== 1) throw new Error(nm + ' ' + a.length + '개'); return a[0]; };
const setText = async (t, s) => {
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  const L = t.characters.length; t.insertCharacters(0, s, 'AFTER'); t.deleteCharacters(s.length, s.length + L);
};
const E = [
  ['패널 제목 카카오톡으로 명세서', '명세서에서 외국인 통장으로'],
  ['패널 설명 카카오톡으로 명세서', '카톡 명세서 바로 아래에서 5분 개설'],
  ['패널 제목 외국인 통장으로 월급', '고향 송금까지'],
  ['패널 설명 외국인 통장으로 월급', '한패스 제휴로 약 200개국'],
  ['패널 설명 사장님통장에서 이체', '근태부터 지급까지 KT 그룹 안에서'],
];
for (const [nm] of E) byName(nm); // 먼저 모두 있는지 확인
for (const [nm, s] of E) await setText(byName(nm), s);
// 부제: 바꾸고 가운데 다시 맞추기
const sub = byName('카카오뱅크는 카카오톡 명세서로');
await setText(sub, '카카오뱅크는 직원 쪽으로 넓히고, 케이뱅크는 사장님 쪽으로 깊게 들어갑니다. 두 은행이 같은 기능을 쓰면 외국인 급여명세서의 표준이 됩니다.');
if (sub.textAutoResize === 'WIDTH_AND_HEIGHT') sub.x = Math.round(960 - sub.width / 2);
out.sub = [sub.textAutoResize, Math.round(sub.x), Math.round(sub.width), Math.round(sub.height)];
// 한 단어 칩
const G = '시너지 키워드 칩';
begin(sl, G);
const chip = (word, nameNode, bg, fg) => {
  const t = T(word, { w: 'Bold', size: 16, rawFill: paint(fg), ls: 0, name: '칩 글 ' + word });
  const h = 30, w = Math.round(t.width) + 28;
  const x = nameNode.x + nameNode.width + 14, y = Math.round(nameNode.y + nameNode.height / 2 - h / 2);
  put(rect('칩 ' + word, w, h, paint(bg), 15), x, y);
  put(t, x + 14, Math.round(y + (h - t.height) / 2));
};
chip('넓이', byName('카카오뱅크 이름'), 'white', 'yellow900');
chip('깊이', byName('케이뱅크 이름'), 'blue50', 'blue');
finish(G);
await png(sl, 'p17_syn', 1);
