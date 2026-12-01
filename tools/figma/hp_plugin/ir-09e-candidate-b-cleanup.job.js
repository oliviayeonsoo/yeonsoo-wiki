// [브리지 작업] 후보 B 장(6049:2119) 정리 (2026.12.1)
// 처음 만든 흰 배경 후보 B 요소들이 그룹이 풀린 채 남아 새 '빛' 그림 뒤로 비친다.
// 지우지 않고 한 그룹 'IR 경쟁 우위 후보 B 그림 (이전, 흰 배경)'으로 묶어 숨긴다.
// 또 빛 그림의 토스뱅크 막대(흰색)가 밝은 빛 위에서 안 보여서 회색 #8C98B8로 바꾼다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const s = await figma.getNodeByIdAsync('6049:2119');
if (!s || s.type !== 'SLIDE') throw new Error('후보 B 장을 찾지 못함');
const OLD = ['6049:2120', '6049:2121', '6049:2122', '6049:2123', '6049:2124', '6049:2125', '6049:2126', '6049:2127', '6049:2129', '6049:2130', '6049:2131',
  '6049:2132', '6049:2133', '6049:2136', '6049:2139', '6049:2140', '6049:2142', '6049:2143', '6049:2144', '6049:2145', '6049:2146', '6049:2147', '6049:2148', '6049:2149', '6049:2150', '6049:2151'];
const olds = [];
for (const id of OLD) { const n = await figma.getNodeByIdAsync(id); if (n && n.parent && n.parent.id === s.id) olds.push(n); }
let gid = null;
if (olds.length) { const g = figma.group(olds, s, 0); g.name = 'IR 경쟁 우위 후보 B 그림 (이전, 흰 배경)'; g.visible = false; gid = g.id; }
const glow = s.children.find((c) => c.name === 'IR 경쟁 우위 후보 B 그림 (빛)' && c.visible);
let bar = null;
if (glow) { bar = glow.findOne((n) => n.name === '막대 토스뱅크'); if (bar) bar.fills = [{ type: 'SOLID', color: { r: 0x8C / 255, g: 0x98 / 255, b: 0xB8 / 255 } }]; }
return { hiddenGroup: gid, moved: olds.length, bar: bar && bar.id };
