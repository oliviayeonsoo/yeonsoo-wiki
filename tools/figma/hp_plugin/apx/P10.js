// 본편 1차 인터뷰 장(2162:698) 글자 밀도 줄이기: Q&A 카드 6개와 긴 인용 박스를 숨기고(지우지 않음),
// 사장님 아바타가 붙은 짧은 카드 4개 + 한 줄 인용 박스를 새 그룹으로 넣는다. 제목, 부제, 캐릭터, 사진, 노란 언덕은 그대로.
// 숫자와 말은 지금 장에 적힌 것(2026.12.2 읽음)을 그대로 줄여 쓴다.
const sl = await figma.getNodeByIdAsync('2162:698');
if (!sl) throw new Error('1차 인터뷰 장 없음');
const G = 'IR 1차 인터뷰 간결 카드';
const HIDE = ['2162:700', '2319:377', '2162:715', '2162:716', '2162:717', '2319:375', '2322:127', '2322:129', '2326:126',
  '2319:388', '2319:390', '2319:391', '2319:392', '2319:393', '2319:394', '2319:396', '2319:400', '2319:401', '2319:402',
  '2319:404', '2319:408', '2319:409', '2319:410', '2326:131', '2319:379', '2319:383', '2319:384', '2319:385',
  '2380:152', '2380:153', '2380:155', '2380:156', '2380:158', '2380:159', '2380:161', '2380:162', '2162:760', '2326:150'];
// 아래 인용 박스의 말과 누가 한 말인지는 기존 그룹에서 그대로 가져온다
const oldQ = await figma.getNodeByIdAsync('2326:150');
const qTexts = oldQ ? oldQ.findAll((n) => n.type === 'TEXT').map((n) => n.characters.trim()) : [];
const headline = qTexts.find((t) => /^[“"]/.test(t) && t.length < 40);
// 누가 한 말인지는 긴 인용 글의 마지막 줄(사장님 소개)에 들어 있다
const who = qTexts.flatMap((t) => t.split('\n')).map((l) => l.trim()).find((l) => /사장님/.test(l) && !/^[“"]/.test(l) && !/^※/.test(l) && l.length < 60);
const noteNode = oldQ ? oldQ.findAll((n) => n.type === 'TEXT' && /^\s*※/.test(n.characters))[0] : null;
out.texts = qTexts.map((t) => t.slice(0, 50));
out.headline = headline; out.who = who;
if (!headline) throw new Error('인용 한 줄을 찾지 못함: ' + JSON.stringify(qTexts));
out.hidden = [];
for (const id of HIDE) {
  const n = await figma.getNodeByIdAsync(id);
  if (n && n.visible) { n.visible = false; n.name = '[숨김·간결화 전] ' + n.name; out.hidden.push(id); }
}
begin(sl, G);
let QF = { family: 'HS산토끼체 2.0', style: 'Regular' };
try { await figma.loadFontAsync(QF); } catch (e) { QF = null; }
const SH = (a, y, r) => [{ type: 'DROP_SHADOW', color: { r: 1 / 255, g: 20 / 255, b: 167 / 255, a }, offset: { x: 0, y }, radius: r, spread: 0, visible: true, blendMode: 'NORMAL' }];
const PERSON = '<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4.2" fill="#0114A7"/><path d="M3.5 21c0-4.4 3.8-7.4 8.5-7.4s8.5 3 8.5 7.4z" fill="#0114A7"/></svg>';
function card(x, y, w, label, quote) {
  const r = rect('카드 ' + label, w, 112, paint('white'), 18); r.effects = SH(0.08, 10, 28); put(r, x, y);
  const av = rect('아바타 ' + label, 56, 56, paint('blue50'), 28); av.strokes = paint('white'); av.strokeWeight = 3; av.effects = SH(0.12, 4, 10); put(av, x - 20, y - 22);
  put(svgIcon(PERSON, 28, '사장님 아이콘'), x - 6, y - 8);
  put(T(label, { w: 'Bold', size: 19, color: 'blue', ls: -0.4, name: '카드 숫자 ' + label }), x + 48, y + 24);
  put(T(quote, { w: 'Medium', size: 21, color: 'ink', ls: -0.6, name: '카드 말 ' + label }), x + 48, y + 58);
}
card(110, 310, 470, '직원 있는 12곳 모두', '“명세서는 이체와 따로 보내요”');
card(170, 480, 470, '13곳 중 12곳', '“급여는 은행 앱으로 주로 이체하죠”');
card(90, 650, 540, '실수령액, 주휴수당 질문', '“금액 차이를 묻는 외국인 직원들이 있더라고요”');
card(1250, 330, 520, '13곳 중 6곳', '“주휴수당과 공제 설명이 가장 어려워요”');
card(1205, 560, 540, '13곳 중 9곳', '“이체와 명세서가 함께 되면 쓸 것 같아요”');
// 아래 한 줄 인용
const BW = 640, BX = 960 - BW / 2, BY = 850;
const hl = T(headline, { size: 26, color: 'white', align: 'CENTER', ls: 0, name: '인용 한 줄' });
if (QF) hl.fontName = QF;
const wt = who ? T(who, { w: 'Medium', size: 15, color: 'blue200', align: 'CENTER', ls: -0.3, name: '누가' }) : null;
const BH = 26 + hl.height + (wt ? 10 + wt.height : 0) + 24;
const box = rect('인용 박스', BW, BH, paint('blue'), 22); box.effects = SH(0.22, 12, 30); put(box, BX, BY);
center(put(hl, 0, BY + 26), 960);
if (wt) center(put(wt, 0, BY + 26 + hl.height + 10), 960);
// 사진 속 인물 안내문(※)은 기존 글을 그대로 복제해 같은 자리에 둔다
if (noteNode) {
  const c = noteNode.clone(); c.visible = true; c.name = '안내문 (복제)';
  const sx = sl.absoluteTransform[0][2], sy = sl.absoluteTransform[1][2];
  put(c, noteNode.absoluteTransform[0][2] - sx, noteNode.absoluteTransform[1][2] - sy);
  out.note = c.characters.slice(0, 40);
}
finish(G);
await png(sl, 'p10_after', 0.6);
