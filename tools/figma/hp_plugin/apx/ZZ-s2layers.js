// 읽기 전용: 2차 설문 장의 맨 위 레이어 목록
const sl = figma.getSlideGrid().flat().find((s) => s.getPluginData('ir') === 'survey2');
out.children = sl.children.map((c) => c.id + ' | ' + c.type + ' | ' + c.name + ' | ' + (c.visible ? 'on' : 'off') + ' | ' + (c.children ? c.children.length : 0));
