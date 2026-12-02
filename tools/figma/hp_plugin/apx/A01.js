// A1 금리 우대 0.2%p. 숫자와 문장 출처: docs/contest-2bank-loan-preference.md (2, 3, 4, 5절)
const sl = await apxSlide('A1'), G = 'IR 부록 A1 금리 우대';
begin(sl, G);
header('금리 우대 0.2%p', '정부는 임금을 안 준 기록으로 대출을 막습니다. 페이체크는 제때 준 기록으로 금리를 낮춥니다.');

// 왼쪽 위: 지금과 제안 (같은 급여 기록, 반대 방향)
const LX = 150, LW = 760;
sectionTitle('같은 급여 기록, 방향만 반대로', LX, 236);
function flowRow(y, label, labelKey, steps, lastKey, note) {
  put(pill(label, { fill: paint(labelKey === 'blue' ? 'blue' : 'border'), color: labelKey === 'blue' ? 'white' : 'gray600', size: 15, name: '줄 이름 ' + label }), LX, y);
  const SW = 220, GAP = 50, X0 = LX;
  steps.forEach((s, i) => {
    const x = X0 + i * (SW + GAP);
    const t = put(T(s, { w: i === steps.length - 1 ? 'Bold' : 'SemiBold', size: 18, lh: 26, color: i === steps.length - 1 ? lastKey : 'ink', width: SW, name: '단계 ' + s.slice(0, 10) }), x, y + 44);
    if (i < steps.length - 1) arrowR(x + SW + 10, y + 57, x + SW + GAP - 10, 'gray400', '화살표');
  });
  put(T(note, { w: 'Medium', size: 14, lh: 20, color: 'gray400', ls: -0.3, width: LW, name: '줄 근거' }), LX, y + 128);
}
flowRow(286, '지금, 정부', 'gray', ['임금 체불\n(1년간 3개월분 이상 등)', '신용정보기관에\n체불 정보 통보', '대출과 이자율에서\n불이익'], 'red',
  '개정 근로기준법 2025.10.23 시행. 2026년 11월 고용노동부가 상습체불사업주 777명에게 신용제재를 결정');
hline(LX, 456, LW, '줄 사이 선');
flowRow(480, '제안, 페이체크', 'blue', ['페이체크로\n급여를 제때 이체', '은행이 처음부터\n급여로 기록', '사장님 신용대출\n연 0.2%p 우대'], 'blue',
  '페이체크 안에서 급여가 나가 급여 코드와 적요가 붙습니다. 은행이 이미 쓰는 급여이체 판정 방식과 같습니다');

// 왼쪽 아래: 0.2%p는 새로 만든 숫자가 아님
sectionTitle('0.2%p는 두 은행이 이미 주는 폭입니다', LX, 680);
const pre = [
  [KAKAO_SVG, '카카오뱅크', '소상공인 컨설팅 프로그램 수료 후 3년 안에 개인사업자 신용대출을 새로 받으면 최대 연 0.2%p 우대 (2025.11.18)'],
  [KBANK_SVG, '케이뱅크', '사장님 경영컨설팅 프로그램을 하나만 수료해도 사장님 신용대출 0.2%p 우대 (2025.12.2)'],
];
pre.forEach(([svg, nm, txt], i) => {
  const y = 728 + i * 92;
  put(svgIcon(svg, 28, nm + ' 로고'), LX, y);
  const t = put(T(nm + '  ' + txt, { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: LW - 44, name: '선례 ' + nm }), LX + 44, y + 1);
  emph(t, nm, 'ink', 'Bold'); emph(t, '0.2%p', 'blue', 'Bold');
});

// 오른쪽: 우대 설계표
const RX = 1000, RW = 770;
sectionTitle('우대 설계 (제안)', RX, 236);
const TBD = (s) => ({ t: s, w: 'Bold', color: 'amber' });
const yEnd = table(RX, 280, [{ w: 170, head: '항목' }, { w: 300, head: '제안' }, { w: 300, head: '근거' }], [
  ['대상 상품', '사장님(개인사업자) 신용대출', '두 은행의 0.2%p 우대 선례가 이 상품'],
  ['우대 폭', { t: '연 0.2%p', w: 'Bold', color: 'blue' }, '두 은행이 컨설팅 수료에 주는 폭과 같음'],
  ['급여 인정 방식', '페이체크로 이체한 급여 (급여 코드, 적요가 자동으로 붙음)', '하나은행 급여이체 판정 방식 2, 3번'],
  ['판정 주기', '매월', '은행의 급여이체 실적은 매월 판정'],
  ['제외 대상', '상습체불사업주로 신용제재를 받은 사장님', '개정 근로기준법'],
  ['몇 달 연속 제때', TBD('정해야 할 값'), '1개월(은행의 매월 판정) 또는 12개월(법이 체불을 보는 "최근 1년")'],
  ['얼마나 유지', TBD('정해야 할 값'), '참고: 카카오뱅크 컨설팅 우대 "이수일로부터 3년"'],
], { size: 16, lh: 23, pad: 11 });

// 오른쪽 아래: 은행 비용
const CY = Math.max(yEnd + 34, 760);
sectionTitle('모든 사업장에 우대를 줘도 본전 (대출까지)', RX, CY);
[[KAKAO_SVG, '카카오뱅크', '927곳', '1,145곳', '1.8%'], [KBANK_SVG, '케이뱅크', '1,130곳', '1,471곳', '2.3%']].forEach(([svg, nm, a, b, p], i) => {
  const x = RX + i * 390, y = CY + 46;
  put(svgIcon(svg, 22, nm + ' 로고'), x, y + 8);
  put(T(nm, { w: 'SemiBold', size: 16, color: 'gray600', name: nm }), x + 32, y + 9);
  const t1 = put(T(a, { paper: true, size: 22, color: 'gray400', name: '우대 전 ' + nm }), x, y + 44);
  arrowR(x + t1.width + 12, y + 60, x + t1.width + 52, 'gray400');
  const t2 = put(T(b, { paper: true, size: 30, color: 'blue', name: '우대 후 ' + nm }), x + t1.width + 62, y + 36);
  put(T(p, { w: 'Medium', size: 15, color: 'gray400', ls: 0, name: '비율 ' + nm }), x + t1.width + 62 + t2.width + 10, y + 50);
});

source('자료: 카카오 보도자료 2025.11.18, 헤럴드경제 2025.12.2(케이뱅크 컨설팅 우대), 하나은행 가계대출 금리감면 추가약정서, 헤럴드경제 2026.9.21(금감원 급여이체 감면 사례), 헤럴드경제 2025.10.22(개정 근로기준법), SBS Biz 2026.11.3(777명 신용제재). 본전은 고용허가제 사업장 63,422곳 대비, 사업자 1곳 평균 대출 237만 원 × (NIM − 개인사업자 대손비용률 − 우대 0.2%p)로 계산(페이체크 수익 추산).');
finish(G);
await png(sl, 'apx_A1', 0.6);
out.A1 = sl.id;
