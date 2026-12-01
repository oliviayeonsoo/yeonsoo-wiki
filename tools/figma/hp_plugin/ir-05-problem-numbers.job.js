// [브리지 작업] IR 덱 문제 파트를 5페이지 한 장으로 (2026.12.1 결정)
// - 6페이지 '특히 외국인 직원을 둔 사장님에게는…'(1:355)은 지우지 않고 건너뛰기(부록용).
// - 5페이지 달력 장면(2159:406) 오른쪽 아래 두 줄 문단('…"덜 받았다"는 오해가…')을 숨기고,
//   그 자리에 한 줄 리드 + 출처 있는 숫자 3개를 작게 얹는다. "누가 나쁜가"가 아니라 "둘 다 어렵다".
//   직원: E-9 한국어 읽기 '잘함' 20.8% (2025 이민자체류실태 및 고용조사)
//   사장님: 외국인과 일할 때 가장 큰 어려움 '의사소통' 60.2% (중기중앙회 2026 조사, 1,204곳, 복수 응답)
//   현장: 직원이 있는 인터뷰 사업장 12곳 모두 명세서를 이체와 따로 보냄 (소상공인 인터뷰 14곳, 2026.10.9)
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);

const S5 = '2159:406', S6 = '1:355', PARA = '2159:459', GROUP = 'IR 문제 숫자';
const s5 = await figma.getNodeByIdAsync(S5);
const t5 = s5 && s5.findOne((n) => n.type === 'TEXT' && n.characters.startsWith('직원이 한 명이라도 있으면'));
if (!s5 || s5.type !== 'SLIDE' || !t5) throw new Error('5페이지(직원이 한 명이라도…)를 찾지 못함');
const s6 = await figma.getNodeByIdAsync(S6);
if (!s6 || !s6.findOne((n) => n.type === 'TEXT' && n.characters.startsWith('특히 외국인 직원을 둔'))) throw new Error('6페이지를 찾지 못함');

const F = 'Pretendard';
await Promise.all(['Regular', 'Medium', 'SemiBold'].map((s) => figma.loadFontAsync({ family: F, style: s })));
const C = {
  blue: ['#0114A7', '브랜드/blue-700'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
  gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'],
};
const bank = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === '2bank 컬러');
const V = {};
if (bank) for (const id of bank.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) V[v.name] = v; }
const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
function paint(key) {
  const [hex, vname] = C[key];
  let p = { type: 'SOLID', color: rgb(hex) };
  if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
  return [p];
}
function T(s, o = {}) {
  const t = figma.createText();
  t.fontName = { family: F, style: o.w || 'Regular' };
  t.characters = s;
  t.fontSize = o.size || 15;
  t.fills = paint(o.color || 'ink');
  t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1 : o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || s.slice(0, 24);
  return t;
}

// 다시 실행하면 이전 결과는 숨긴다
for (const ch of s5.children) if (ch.name === GROUP) { ch.visible = false; ch.name = GROUP + ' (이전)'; }
const para = await figma.getNodeByIdAsync(PARA);
if (para && para.parent && para.parent.id === S5) para.visible = false; // 지우지 않고 숨김

const nodes = [];
const put = (n, x, y) => { s5.appendChild(n); n.x = x; n.y = y; nodes.push(n); return n; };

// 영역: 캐릭터 그림 오른쪽, 타임라인 아래 (x 940~1860, y 840~1010)
const X0 = 940, COLW = 310;
const lead = T('직원은 읽기 어렵고, 사장님은 설명하기 어렵습니다.', { w: 'Medium', size: 24, color: 'ink', name: '리드' });
put(lead, X0, 846);

const stats = [
  ['직원 쪽', 'E-9 근로자 중 한국어를 "잘" 읽는 사람', '20.8%'],
  ['사장님 쪽', '외국인과 일할 때 가장 큰 어려움 "의사소통"', '60.2%'],
  ['현장', '직원이 있는 12곳 중\n명세서를 이체와 따로 보내는 곳', '12곳 모두'],
];
stats.forEach(([tag, label, num], i) => {
  const x = X0 + COLW * i;
  if (i > 0) { const r = figma.createRectangle(); r.name = '구분선'; r.resize(1, 104); r.fills = paint('line'); put(r, x - 22, 904); }
  put(T(tag, { w: 'SemiBold', size: 14, color: 'blue', ls: 0, name: '구분 ' + tag }), x, 904);
  const l = T(label, { w: 'Medium', size: 15, color: 'gray600', lh: 21, ls: -0.5, name: '설명 ' + tag });
  put(l, x, 926);
  l.resize(270, l.height);
  l.textAutoResize = 'HEIGHT';
  put(T(num, { w: 'Medium', size: 40, color: 'blue', ls: -1, name: '숫자 ' + tag }), x, 970);
});

put(T('자료: 2025 이민자체류실태 및 고용조사(E-9 한국어 읽기), 중소기업중앙회 2026년 외국인력 고용 관련 종합애로 실태조사(외국인 고용 중소기업 1,204곳, 2026.11.16 발표, 복수 응답), 소상공인 인터뷰 14곳(2026.10.9)', {
  size: 12, color: 'gray400', ls: 0, name: '출처',
}), 940, 1034);
// 왼쪽 캐릭터 그림 위로 지나가지 않게, 오른쪽 영역 안에서 두 줄로 접는다
{ const srcT = nodes[nodes.length - 1]; srcT.resize(860, srcT.height); srcT.textAutoResize = 'HEIGHT'; }

const g = figma.group(nodes, s5);
g.name = GROUP;

// 6페이지는 부록용으로 건너뛰기
s6.isSkippedSlide = true;

const sb = s5.absoluteBoundingBox;
const bounds = nodes.map((n) => { const b = n.absoluteBoundingBox; return [n.name, Math.round(b.x - sb.x), Math.round(b.y - sb.y), Math.round(b.width), Math.round(b.height)]; });
return { group: g.id, hiddenPara: !!(para && !para.visible), skipped6: s6.isSkippedSlide, bounds };
