// [브리지 작업] IR 덱 6페이지 '특히 외국인 직원을 둔 사장님에게는 급여 분쟁이…' (1:355)
// - 가운데 카드의 '어려워하는 이유' 3줄을 인터뷰(7페이지) 사실로 바꾼다.
// - 도넛을 'E-9 퇴사 사유 10.2%'에서 중기중앙회 조사 '외국인 관리 가장 큰 어려움: 의사소통 60.2%'로 바꾼다.
//   복수 응답이라 합이 100%를 넘으므로 파이처럼 쌓지 않고 고리 하나만 쓴다.
// - 맨 아래 출처 한 줄을 넣는다.
// 글자 스타일은 그대로 두고 내용만 바꾼다. 바꾸기 전 글자는 결과(old)에 남긴다.
// 출처: 중소기업중앙회 '2026년 외국인력 고용 관련 종합애로 실태조사'(1,204개사, 2026.11.16 발표)
//       https://www.sidae.com/article/2026111614003314441
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const SLIDE = '1:355';
const slide = await figma.getNodeByIdAsync(SLIDE);
const title = slide && slide.findOne((n) => n.type === 'TEXT' && n.characters.startsWith('특히 외국인 직원을 둔 사장님에게는'));
if (!slide || slide.type !== 'SLIDE' || !title) throw new Error('6페이지(특히 외국인 직원을 둔…)를 찾지 못함');

const old = {};
async function setText(id, s) {
  const t = await figma.getNodeByIdAsync(id);
  if (!t || t.type !== 'TEXT') throw new Error('글자를 찾지 못함: ' + id);
  await Promise.all(t.getStyledTextSegments(['fontName']).map((g) => figma.loadFontAsync(g.fontName)));
  old[id] = t.characters;
  t.characters = s;
  return t;
}
// 도넛 가운데 정렬 기준
const ring = await figma.getNodeByIdAsync('2242:426');
const CX = ring.x + ring.width / 2;
const center = (n) => { n.x = Math.round(CX - n.width / 2); };

// ---------- 카드: 인터뷰 사실 ----------
await setText('2242:388', '인터뷰한 사장님들의 답 (소상공인 14곳, 2026.10.9)');
await setText('2242:392', '직원이 있는 12곳 모두 명세서를 이체와 따로 보내요');
await setText('2242:396', '13곳 중 6곳이 주휴수당과 공제 설명을 가장 어려워해요');
await setText('2242:400', '13곳 중 12곳이 급여를 은행 앱으로 이체해요');

// ---------- 도넛: 의사소통 60.2% ----------
const top = -Math.PI / 2;
const arcMain = await figma.getNodeByIdAsync('2242:428'); // 진한 색 고리
const arcSub = await figma.getNodeByIdAsync('2242:427'); // 연한 색 고리 (쓰지 않음)
old.arcMain = JSON.stringify(arcMain.arcData);
arcMain.arcData = { startingAngle: top, endingAngle: top + Math.PI * 2 * 0.602, innerRadius: arcMain.arcData.innerRadius };
arcMain.name = '의사소통 60.2%';
arcSub.visible = false; // 지우지 않고 숨김
center(await setText('2242:430', '외국인 관리, 가장 큰 어려움'));
center(await setText('2242:431', '60.2%'));
await setText('2242:433', '“의사소통”');
const pill = await figma.getNodeByIdAsync('2242:432');
pill.name = 'pill “의사소통”';
center(pill);
center(await setText('2242:434', '인건비 부담 28.2%'));

// ---------- 출처 한 줄 ----------
const GROUP = 'IR 문제 출처';
for (const ch of slide.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }
await figma.loadFontAsync({ family: 'Pretendard', style: 'Regular' });
const src = figma.createText();
src.fontName = { family: 'Pretendard', style: 'Regular' };
src.characters = '자료: 고용노동부 노동포털(외국인 체불), 국정감사 자료(30인 미만 89%), 중소기업중앙회 2026년 외국인력 고용 관련 종합애로 실태조사(외국인 고용 중소기업 1,204곳, 2026.11.16 발표, 복수 응답), 소상공인 인터뷰 14곳(2026.10.9)';
src.fontSize = 12;
let srcPaint = { type: 'SOLID', color: { r: 0xA3 / 255, g: 0xA3 / 255, b: 0xA3 / 255 } };
const bank = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
if (bank) {
  for (const id of bank.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    if (v && v.name === '뉴트럴/gray-400') srcPaint = figma.variables.setBoundVariableForPaint(srcPaint, 'color', v);
  }
}
src.fills = [srcPaint];
src.name = '출처';
slide.appendChild(src);
src.x = 162; src.y = 1046;
const g = figma.group([src], slide);
g.name = GROUP;

return { old, source: g.id, donutCenter: Math.round(CX) };
