// 2차 설문 장: 그룹이 풀려 맨 위에 흩어진 이전 판(198) 요소를 한 그룹으로 묶어 숨긴다(지우지 않음)
const sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('ir') === 'survey2');
const loose = sl.children.filter((c) => !(c.type === 'GROUP' && c.name.startsWith('IR 2차 체험 설문')));
out.n = loose.length;
if (loose.length) { const g = figma.group(loose, sl); g.name = 'IR 2차 체험 설문 (이전, 풀린 요소)'; g.visible = false; }
out.children = sl.children.map((c) => c.name + ' | ' + (c.visible ? 'on' : 'off'));
await png(sl, 'main_survey2', 0.6);
