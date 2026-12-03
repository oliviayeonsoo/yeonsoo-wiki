// 목차 장(2242:234): 글자만 지금 덱 순서에 맞게 바꾼다. 줄 수(5개), 위치, 띠, 글꼴, 색은 그대로.
// 숫자 뒤 이름(파란 글씨)과 '|' 뒤 설명(남색 글씨)은 기존 글자 스타일을 이어받도록 끼워 넣고 옛 글을 지운다.
// 내용 근거(장 제목): 3-4 배경과 문제, 5-9 솔루션, 10-12 1차 인터뷰(14곳)와 2차 체험 설문(3곳), 13 고용허가제 사업장 63,422곳,
// 14 927곳이면 본전, 15-19 경쟁과 두 은행 시너지, 20-21 AI 반론, 22 클로징.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const NEW = {
  '1': ['문제인식', '이체와 명세서 사이의 틈이 분쟁이 된다'],
  '2': ['솔루션', '이체 한 번에 점검, 지급 확인, 모국어 명세서까지'],
  '3': ['현장 검증', '인터뷰 14곳, 체험 설문 3곳에서 확인했다'],
  '4': ['시장과 수익', '고용허가제 사업장 63,422곳, 927곳이면 본전'],
  '5': ['경쟁 우위', '사장님을 쥔 두 은행만의 시너지'],
};
const sl = await figma.getNodeByIdAsync('2242:234');
const items = sl.findAll((t) => t.type === 'TEXT' && t.visible && /^[1-5] .*\|/.test(t.characters));
out.items = [];
for (const t of items) {
  const k = t.characters[0], [label, desc] = NEW[k];
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  const before = t.characters, w0 = Math.round(t.width);
  // 설명: '| ' 뒤부터 끝(마지막 줄바꿈 제외)까지
  let s = t.characters.indexOf('|') + 2, e = t.characters.replace(/\n+$/, '').length;
  t.insertCharacters(s, desc, 'AFTER');
  t.deleteCharacters(s + desc.length, e + desc.length);
  // 이름: 'N ' 뒤부터 ' |' 앞까지
  const bar = t.characters.indexOf('|'), ls = 2, le = bar - 1;
  t.insertCharacters(ls, label, 'AFTER');
  t.deleteCharacters(ls + label.length, le + label.length);
  out.items.push({ id: t.id, before: before.trim(), after: t.characters.trim(), w0, w1: Math.round(t.width) });
}
await png(sl, 'toc_after', 0.6);
