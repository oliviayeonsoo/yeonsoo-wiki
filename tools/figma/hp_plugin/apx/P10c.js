// 1차 인터뷰 장(2162:698): 사용자가 카드 그룹을 풀고 직접 고친 상태(생각하는 캐릭터, 넓힌 인용 박스)를 살린다.
// 206번 작업이 그 위에 겹쳐 만든 그룹 6077:2526은 숨기고, 사용자가 고친 인용 박스 아래에 '누가 한 말' 한 줄만 더한다.
const sl = await figma.getNodeByIdAsync('2162:698');
const dup = await figma.getNodeByIdAsync('6077:2526');
if (dup && dup.visible) { dup.visible = false; dup.name = '[숨김·중복] ' + dup.name; }
const box = await figma.getNodeByIdAsync('6077:2484');
const hl = await figma.getNodeByIdAsync('6077:2483');
if (!box || !hl) throw new Error('사용자가 고친 인용 박스를 찾지 못함');
const sx = sl.absoluteTransform[0][2], sy = sl.absoluteTransform[1][2];
const bx = box.absoluteTransform[0][2] - sx, by = box.absoluteTransform[1][2] - sy;
const hy = hl.absoluteTransform[1][2] - sy;
begin(sl, 'IR 1차 인터뷰 인용 출처');
const wt = T('베트남 직원 2명을 둔 한식 음식점 사장님', { w: 'Medium', size: 15, color: 'blue200', align: 'CENTER', ls: -0.3, name: '누가' });
center(put(wt, 0, hy + hl.height + 8), bx + box.width / 2);
const top = hy - by;
box.resize(box.width, Math.round(hy + hl.height + 8 + wt.height + top - 4 - by));
finish('IR 1차 인터뷰 인용 출처');
out.box = { y: Math.round(by), h: Math.round(box.height) };
await png(sl, 'p10_after', 0.6);
