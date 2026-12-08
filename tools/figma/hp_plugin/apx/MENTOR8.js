// 멘토링 1장 (2026.12.8 팀원 피드백): 고객 관점 To be 아래에 숫자 칩. 은행 관점은 그대로.
// 왼쪽 기존 서비스의 더존 NAHAGO 줄을 세무사 기장으로 바꾼다(원래 글은 숨김).
const s1 = await figma.getNodeByIdAsync('6144:648');
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱 아님');
const G = s1.findOne((n) => n.name === '멘토링 1장 기대 효과 (전후)');
if (!G) throw new Error('전후 그룹 없음');
if (G.findOne((n) => n.name.startsWith('고객 숫자'))) throw new Error('이미 있음');
const by = (nm) => { const n = G.findOne((m) => m.name === nm); if (!n) throw new Error('없음: ' + nm); return n; };
// 1) 고객 줄 간격을 넓혀 숫자 칩 자리를 만든다 (고객 열 아래는 비어 있었다)
const PITCH_OLD = 104, PITCH = 146;
const parts = ['As is 상자 ', 'As is 글 ', '전후 화살표 ', 'To be 상자 ', 'To be 글 '];
for (let i = 1; i < 3; i++) for (const p of parts) by(p + '고객 ' + (i + 1)).y += (PITCH - PITCH_OLD) * i;
const nums = ['급여 처리 월 3번 → 1번', '사장님 12명 중 10명이 혼자 고침', '공제 이해 38명 중 9명 → 38명'];
nodes = []; cur = s1;
nums.forEach((s, i) => {
  const box = by('To be 상자 고객 ' + (i + 1));
  const p = pill(s, { fill: paint('blue50'), color: 'blue', size: 14, padX: 14, padY: 5, name: '고객 숫자 ' + (i + 1) });
  s1.appendChild(p); nodes.push(p);
  p.x = Math.round(box.x + box.width / 2 - p.width / 2); p.y = Math.round(box.y + box.height + 10);
});
const last = s1.findOne((n) => n.name === '고객 숫자 3');
const cs = T('자료: 1차 인터뷰(2026.10.9), PoC 체험(사장님 12명, 외국인 38명)', { w: 'Medium', size: 13, color: 'gray400', ls: 0, name: '고객 숫자 출처' });
s1.appendChild(cs); nodes.push(cs); cs.x = 690; cs.y = 1030;
for (const n of nodes) G.appendChild(n);
// 2) 왼쪽: 더존 NAHAGO → 세무사 기장
const sv = s1.findOne((n) => n.name === '서비스 더존 NAHAGO' && n.parent === s1);
const mt = s1.findOne((n) => n.name === '방식 더존 NAHAGO' && n.parent === s1);
if (!sv || !mt) throw new Error('더존 글 없음');
await figma.loadFontAsync(sv.fontName); await figma.loadFontAsync(mt.fontName);
const right = mt.x + mt.width;
const sv2 = sv.clone(); sv2.name = '서비스 세무사 기장'; sv2.characters = '세무사 기장 대행';
const mt2 = mt.clone(); mt2.name = '방식 세무사 기장'; mt2.characters = '세무사가 계산, 월 7.7만~11만 원'; mt2.x = Math.round(right - mt2.width);
sv.visible = false; mt.visible = false;
const ls = T('세무사 기장료: 찾아줘세무사 개인사업자 월 기장료 집계(세무사 1,324명, 가운데 절반 7.7만~11만 원)', { w: 'Medium', size: 12, lh: 18, color: 'gray400', ls: 0, width: 440, name: '기장료 출처' });
s1.appendChild(ls); ls.x = 84; ls.y = 1008;
out.chips = nodes.filter((n) => n.type === 'FRAME').map((n) => [n.name, Math.round(n.x), Math.round(n.y), Math.round(n.x + n.width), Math.round(n.y + n.height)]);
out.left = [Math.round(mt2.x), Math.round(ls.y + ls.height)];
await png(s1, 'mentor_s1g', 1);
