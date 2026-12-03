// 읽기만: 슬라이드 노드에서 발표자 메모를 플러그인으로 읽을 수 있는지 본다(쓰지 않음).
out.file = figma.root.name;
const s = await figma.getNodeByIdAsync('2350:1185');
const keys = [];
for (const k in s) if (/note/i.test(k)) keys.push(k);
out.keys = keys;
out.has = 'speakerNotes' in s;
try { out.val = s.speakerNotes; } catch (e) { out.err = String(e); }
