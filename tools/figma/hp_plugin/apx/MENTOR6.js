// 멘토링 1장 핵심 가치 카드: 설명 줄바꿈을 낱말 단위로, 카드 높이 정리. 글자는 그대로(공백 대신 줄바꿈만).
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님');
const G = s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (다시)');
if (!G) throw new Error('그룹 없음');
const by = (nm) => G.findOne((n) => n.name === nm);
const wrap = (str, o, maxW) => {
  const words = str.replace(/\s*\n\s*/g, ' ').split(' ');
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    const t = T(test, o); const tw = t.width; t.remove();
    if (tw > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines.join('\n');
};
const keys = ['포지셔닝', '생애 가치', '락인', '비용', '확장성'];
out.lines = [];
keys.forEach((k, i) => {
  const strong = i < 3;
  const bg = by('핵심 가치 바탕 ' + k), d = by('핵심 가치 설명 ' + k);
  const o = { w: 'Medium', size: 15, lh: 23, ls: -0.5 };
  const s = wrap(d.characters, o, d.width - 2);
  d.characters = s; out.lines.push([k, s.split('\n').length]);
  const newH = strong ? 140 : 132, dy = strong ? 0 : -8;
  bg.resize(bg.width, newH);
  if (dy) for (const nm of ['핵심 가치 바탕 ', '핵심 가치 배지 ', '핵심 가치 번호 ', '핵심 가치 ', '핵심 가치 설명 ']) by(nm + k).y += dy;
});
out.over = keys.map((k) => { const bg = by('핵심 가치 바탕 ' + k), d = by('핵심 가치 설명 ' + k); return [k, Math.round(bg.y + bg.height - (d.y + d.height))]; });
await png(s1, 'mentor_s1e', 1);
