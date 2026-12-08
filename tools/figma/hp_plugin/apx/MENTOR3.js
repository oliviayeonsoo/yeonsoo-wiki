// 멘토링 2장을 덱 맨 끝에서 2, 3번째 자리(표지 바로 뒤)로 옮긴다. 건너뛰기 상태는 그대로.
out.file = figma.root.name;
const flat = figma.getSlideGrid().flat();
const m1 = flat.find((s) => s.getPluginData('mentor') === '1'), m2 = flat.find((s) => s.getPluginData('mentor') === '2');
if (!m1 || !m2) throw new Error('멘토링 장 없음');
const g = figma.getSlideGrid().map((r) => r.filter((s) => s.id !== m1.id && s.id !== m2.id)).filter((r) => r.length);
g[0].splice(1, 0, m1, m2);
figma.setSlideGrid(g);
out.first4 = figma.getSlideGrid()[0].slice(0, 4).map((s) => [s.id, s.name.slice(0, 20), s.isSkippedSlide]);
