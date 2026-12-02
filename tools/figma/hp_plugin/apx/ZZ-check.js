// 확인용: 클로징부터 부록 끝까지 장마다 작은 그림을 뽑고 순서를 돌려준다
const flatAll = figma.getSlideGrid().flat();
const start = flatAll.findIndex((s) => s.id === '4018:41');
const tail = flatAll.slice(start);
out.check = [];
for (let i = 0; i < tail.length; i++) {
  const s = tail[i];
  const key = s.getPluginData('apx') || s.id;
  out.check.push((start + i + 1) + (s.isSkippedSlide ? '*' : '') + ' ' + key);
  await png(s, 'chk_' + String(i).padStart(2, '0'), 0.25);
}
