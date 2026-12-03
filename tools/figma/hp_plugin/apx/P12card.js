// 12쪽(6077:2066) 사용자가 넣은 설문 동의 증명 카드(6111:1927)를 덱 스타일로 다시 놓는다. 원래 그룹은 숨긴다.
// 제목은 위 단계 태그(1, 2)와 같은 파란 태그, 카드는 폰 화면과 같은 흰 카드(모서리, 테두리, 그림자 복사).
// 줄마다 왼쪽 상호(작은 회색)와 이름(굵게), 오른쪽 서명(원래 그림 복제)과 서명선. 아래 출처 줄에 동의 문장을 붙인다.
const sl = await figma.getNodeByIdAsync('6077:2066');
const old = await figma.getNodeByIdAsync('6111:1927');
if (!old || !old.visible) throw new Error('설문 동의 카드 그룹이 없거나 이미 숨김');
const phone = await figma.getNodeByIdAsync('6077:2315');
const src = await figma.getNodeByIdAsync('6077:2381');
if (!src || !src.characters.startsWith('자료: 페이체크 체험 설문')) throw new Error('출처 줄이 예상과 다름');
// 그림 이름이 NFD(맥 파일명)일 수 있어 NFC로 맞춰 찾고, 못 찾으면 위에서부터 순서로 잡는다.
const imgs = old.children.filter((c) => c.type === 'RECTANGLE' && c.fills && c.fills[0] && c.fills[0].type === 'IMAGE').sort((a, b) => a.y - b.y);
const sig = (p, i) => old.children.find((c) => c.name.normalize('NFC').startsWith(p)) || imgs[i];
// 앞선 실패한 작업이 남긴 조각이 있으면 지운다(이 작업이 만든 이름만).
for (const ch of [...sl.children]) if (['카드', '서명선', '태그', '태그 글'].includes(ch.name) || /^(상호|이름|서명) /.test(ch.name)) ch.remove();
const ROWS = [['제주연고집', '지유근 사장님', sig('제주연고집', 0)], ['메가커피내포 중앙점', '박신요 사장님', sig('메가커피', 1)], ['HBC Coffee 성수점', '임준엽 사장님', sig('에이치비씨', 2)]];
if (ROWS.some((r) => !r[2])) throw new Error('서명 그림을 찾지 못함: ' + old.children.map((c) => c.name).join('/'));
const G = '설문 동의 증명 카드 (정리)';
begin(sl, G);
const X = 132, Y = 712, W = 282, RH = 60, TOP = 38, H = TOP + RH * 3 + 10;
const card = put(rect('카드', W, H, paint('white'), 26.5), X, Y);
card.strokes = paint('border'); card.strokeWeight = 1; card.strokeAlign = 'INSIDE';
card.effects = phone.effects.map((e) => ({ ...e }));
ROWS.forEach(([store, who, s], i) => {
  const ry = Y + TOP + i * RH;
  put(T(store, { size: 12, color: 'gray600', ls: -0.3, name: '상호 ' + store }), X + 22, ry + 8);
  put(T(who, { w: 'SemiBold', size: 15, color: 'ink', ls: -0.5, name: '이름 ' + who }), X + 22, ry + 26);
  const c = s.clone(); c.name = '서명 ' + store;
  const sw = Math.round(c.width), sh = Math.round(c.height);
  put(c, X + W - 22 - sw, ry + 44 - sh);
  put(rect('서명선', sw + 12, 1, paint('line')), X + W - 28 - sw, ry + 46);
});
// 제목 태그: 위 단계 태그와 같은 모양(파란 사각형, 연한 글)
const tt = T('설문에 참여해 주신 사장님', { w: 'SemiBold', size: 15.29, rawFill: paint('blue50'), ls: 0, name: '태그 글' });
const tag = put(rect('태그', Math.round(tt.width) + 26, 38, paint('blue')), X - 11, Y - 22);
put(tt, tag.x + 13, tag.y + 10);
finish(G);
old.visible = false;
// 출처 줄에 동의 문장 붙이기
await figma.loadFontAsync(src.fontName);
const add = ' 설문에 참여한 사장님 3곳께는 상호, 이름, 서명 사용에 대한 동의를 받았습니다.';
src.insertCharacters(src.characters.length, add, 'BEFORE');
out.src = src.characters;
await png(sl, 'p12_card', 1);
