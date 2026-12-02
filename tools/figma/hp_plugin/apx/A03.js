// A3 손익분기 단계표. 숫자 출처: docs/contest-2bank-revenue-model.md 5절(단계별 손익분기, 비용 10배), loan-preference.md 5절(우대 후)
const sl = await apxSlide('A3'), G = 'IR 부록 A3 손익분기';
begin(sl, G);
header('손익분기 단계표', '확실한 수익부터 하나씩 더했습니다. 대출까지만 쳐도 사업장 2% 안쪽이면 본전입니다.');

const X = 150, TOP = 236;
// 범례
[['yellow', '카카오뱅크'], ['blue', '케이뱅크']].reduce((lx, [k, nm]) => {
  put(rect('범례 ' + nm, 16, 16, paint(k), 4), lx, TOP + 6);
  const t = put(T(nm, { w: 'SemiBold', size: 15, color: 'gray600', name: '범례 ' + nm }), lx + 24, TOP + 3);
  return lx + 24 + t.width + 26;
}, X);
put(T('막대 길이는 본전 사업장 수. 짧을수록 적은 곳만 써도 본전입니다', { w: 'Medium', size: 15, color: 'gray400', ls: -0.3, name: '막대 설명' }), X + 330, TOP + 3);

const rows = [
  ['A', '급여 계좌 예치만', '급여가 이 은행 사업자 통장에서 나감', [3234, 2546], ['5.1%', '4.0%'], '32,344곳', false],
  ['B', '+ 새 사장님 대출', '페이체크로 온 사장님이 대출도 받을 때', [927, 1130], ['1.5%', '1.8%'], '9,273곳', true],
  ['B+', '+ 금리 우대 0.2%p', '모든 사업장에 우대를 줄 때 (A1)', [1145, 1471], ['1.8%', '2.3%'], '', false],
  ['C', '+ 송금 (제휴, 은행 몫 0.1%)', '직원 절반이 옮기고 제휴사가 보낼 때', [578, 634], ['0.9%', '1.0%'], '5,783곳', false],
  ['C', '+ 송금 (제휴, 은행 몫 0.3%)', '', [380, 404], ['0.6%', '0.6%'], '3,805곳', false],
  ['C', '+ 상위 5개국 직접 경로', '은행이 네팔 등 5개국 경로를 열 때 (제안)', [250, 287], ['0.4%', '0.5%'], '2,500곳', false],
  ['C', '+ 모든 나라 직접', '', [182, 209], ['0.3%', '0.3%'], '1,823곳', false],
  ['C', '최대 (직원 전부, 모든 나라 직접)', '', [101, 115], ['0.2%', '0.2%'], '1,011곳', false],
];
const HY = TOP + 50;
put(T('단계', { w: 'Bold', size: 15, color: 'gray400', name: '머리 단계' }), X, HY);
put(T('본전 사업장 (고용허가제 사업장 63,422곳 중)', { w: 'Bold', size: 15, color: 'gray400', name: '머리 본전' }), 760, HY);
put(T('비용이 10배면 (카카오뱅크)', { w: 'Bold', size: 15, color: 'gray400', name: '머리 10배' }), 1560, HY);
hline(X, HY + 30, 1620, '머리 선', 'ink', 1.5);
const BX = 760, BMAX = 560, MAX = 3234, RH = 74;
rows.forEach(([k, nm, desc, v, p, x10, main], i) => {
  const y = HY + 44 + i * RH;
  if (main) put(rect('강조 바탕', 1644, RH - 6, paint('blue50'), 10), X - 12, y - 8);
  put(T(k, { w: 'Bold', size: 17, color: main ? 'blue' : 'gray400', ls: 0, name: '단계 ' + k }), X, y + 4);
  put(T(nm, { w: main ? 'Bold' : 'SemiBold', size: 19, color: main ? 'blue' : 'ink', ls: -0.5, name: '단계 이름 ' + nm }), X + 56, y + 2);
  if (desc) put(T(desc, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '단계 설명' }), X + 56, y + 32);
  v.forEach((n, j) => {
    const by = y + j * 28, w = Math.max(4, Math.round(BMAX * n / MAX));
    put(rect('막대 ' + (j ? '케이뱅크' : '카카오뱅크'), w, 20, paint(j ? 'blue' : 'yellow'), 5), BX, by + 2);
    const t = put(T(comma(n) + '곳', { w: main ? 'Bold' : 'SemiBold', size: 17, color: main ? 'blue' : 'ink', ls: -0.3, name: '본전 값' }), BX + w + 10, by);
    put(T(p[j], { w: 'Medium', size: 14, color: 'gray400', ls: 0, name: '본전 비율' }), BX + w + 10 + t.width + 8, by + 2);
  });
  if (x10) put(T(x10, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.3, name: '10배 값' }), 1560, y + 2);
  else put(T('계산 안 함', { w: 'Medium', size: 15, color: 'gray400', name: '10배 값 없음' }), 1560, y + 3);
  if (i < rows.length - 1) hline(X, y + RH - 14, 1620, '행 선');
});

source('본전 = 연 유지관리비 2,316만 원(구축비 1억 5,440만 원의 15%) ÷ 사업장 1곳 연수익. 괄호 비율은 고용허가제 사업장 63,422곳(고용행정통계 2026년 3분기) 대비. 유지관리 요율을 10%로 잡으면 본전은 3분의 2로 줄어듭니다(카카오뱅크 A 2,156곳, B 618곳). 두 은행이 받는 개인사업자가 사업장의 절반이면 곳 수는 그대로, 비율은 두 배(카카오뱅크 B 2.9%). 자료: 페이체크 수익 추산(2026.11.29), 대출 우대 기준(2026.11.30).');
finish(G);
await png(sl, 'apx_A3', 0.6);
out.A3 = sl.id;
