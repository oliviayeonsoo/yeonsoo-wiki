// A12 개인정보 흐름. 출처: docs/contest-2bank-regulation.md 2절 ③, ④, ⑧, ⑪
const sl = await apxSlide('A12'), G = 'IR 부록 A12 개인정보 흐름';
begin(sl, G);
header('개인정보 흐름', '직원 정보는 사장님이 급여 처리를 은행에 맡기는 위탁입니다. 맡긴 일 밖으로는 쓰지 못합니다.');

// 위: 세 주체와 화살표
const CY = 330, R = 64;
const actors = [[360, '외국인 직원', 'blue50', 'blue'], [960, '사장님', 'blue50', 'blue'], [1560, '은행', 'blue', 'white']];
actors.forEach(([cx, nm, fill, txt]) => {
  dot(cx - R, CY - R, R * 2, fill, '주체 원 ' + nm);
  const t = T(nm, { w: 'Bold', size: 22, color: txt, ls: -0.5, name: '주체 ' + nm });
  put(t, 0, CY - 15); center(t, cx);
});
function law(txt, cx, y, sub) {
  const p = put(pill(txt, { fill: paint('yellow'), color: 'ink', size: 16, padX: 14, padY: 6, name: '조문 ' + txt }), 0, y); center(p, cx);
  if (sub) { const s = put(T(sub, { w: 'Medium', size: 15, color: 'gray600', ls: -0.4, align: 'CENTER', name: '조문 설명' }), 0, y + 42); center(s, cx); }
}
arrowR(360 + R + 16, CY, 960 - R - 16, 'gray400', '직원에서 사장님');
law('근로계약, 급여 지급', 660, CY - 74, null);
put(T('급여 지급은 계약 이행, 명세서는 법정 의무\n개인정보 보호법 제15조① 2호, 4호', { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, align: 'CENTER', name: '수집 근거' }), 520, CY + 18);
arrowR(960 + R + 16, CY, 1560 - R - 16, 'blue', '사장님에서 은행');
law('위탁 약정 (제26조①)', 1260, CY - 74, null);
put(T('페이체크를 켤 때 문서로 맺음\n사장이지 근태 정보도 이 범위 안', { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, align: 'CENTER', name: '위탁 설명' }), 1140, CY + 18);
// 은행 -> 직원: 위탁 공개 (아래로 돌아가는 선)
const LY = CY + R + 90;
put(rect('공개 선 오른쪽', 2, LY - (CY + R) - 10, paint('blue200')), 1559, CY + R + 10);
put(rect('공개 선 가로', 1200, 2, paint('blue200')), 360, LY);
{
  const len = LY - (CY + R + 10);
  const v = figma.createVector(); v.name = '공개 화살표 위로';
  v.vectorPaths = [{ windingRule: 'NONE', data: `M 7 ${len} L 7 0 M 1 9 L 7 0 L 13 9` }];
  v.strokes = paint('blue200'); v.strokeWeight = 2; v.fills = []; v.strokeCap = 'ROUND'; v.strokeJoin = 'ROUND';
  put(v, 353, CY + R + 10);
}
const lp = put(pill('직원에게 위탁 사실 공개 (제26조②)', { fill: paint('white'), color: 'blue', size: 15, stroke: paint('blue200'), name: '위탁 공개' }), 0, LY - 17); center(lp, 960);

// 아래: 받는 것, 받지 않는 것, 쓰는 곳
const TY = 590, CW = 520, CX = [150, 700, 1250];
const cols = [
  ['은행이 받는 것', 'blue', [['성명, 생년월일, 사원번호', '근로자 특정은 이 셋으로 충분 (근로기준법 시행령 제27조의2)'], ['급여, 공제 내역', '명세서 법정 기재사항'], ['근태 정보', '사장이지 연동을 켤 때만, 위탁 범위 안']]],
  ['받지 않는 것', 'red', [['외국인등록번호', '고유식별정보(개인정보 보호법 제24조)라 받지 않음. 직원이 은행 계좌를 열 때의 실명 확인은 은행의 기존 절차를 그대로 씀']]],
  ['쓸 수 있는 곳', 'ink', [['급여, 명세서, 지급 확인만', '맡은 업무 밖 사용과 제3자 제공 금지 (제26조⑤)'], ['마케팅, 직원 대출', '직원 본인의 별도 동의가 있을 때만'], ['사장님 대출 심사', '사장님이 신청한 대출에 사장님 본인 기록만 (신용정보법 제33조① 1호)']]],
];
cols.forEach(([h, key, items], i) => {
  const x = CX[i];
  put(T(h, { w: 'Bold', size: 21, color: key, ls: -1, name: '열 ' + h }), x, TY);
  hline(x, TY + 40, CW, '열 선', key === 'red' ? 'red' : key === 'blue' ? 'blue' : 'ink', 2);
  let y = TY + 60;
  items.forEach(([a, b], j) => {
    put(T(a, { w: 'Bold', size: 18, color: 'ink', ls: -0.5, width: CW, name: '항목 ' + a }), x, y);
    const t = put(T(b, { w: 'Medium', size: 15, lh: 22, color: 'gray600', ls: -0.4, width: CW, name: '항목 설명 ' + a }), x, y + 30);
    y += 30 + t.height + 26;
    if (j < items.length - 1) hline(x, y - 13, CW, '항목 선');
  });
});

source('조문 출처: 한국법제연구원 대한민국 영문법령(개인정보 보호법 법률 제19234호, 신용정보법 제20304호 기준), 고용노동부 서울서부지청 안내 2021(시행령 제27조의2 근로자 특정 정보), 법무법인 율촌 2025.12.23(급여 처리 외부 위탁은 제공이 아니라 위탁). 페이체크 규제 검토(2026.11.30).');
finish(G);
await png(sl, 'apx_A12', 0.6);
out.A12 = sl.id;
