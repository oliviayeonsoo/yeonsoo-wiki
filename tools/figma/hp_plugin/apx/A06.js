// A6 확장 시나리오 (카카오뱅크). 출처: docs/contest-2bank-revenue-model.md 6절
const sl = await apxSlide('A6'), G = 'IR 부록 A6 확장 시나리오';
begin(sl, G);
header('확장 시나리오', '공개 점유율과 인터뷰 응답만 곱했을 때 카카오뱅크가 얻는 규모입니다. 발표에서는 본전 숫자를 앞에 둡니다.');

// 위: 곱셈 한 줄
const Y = 250;
const parts = [
  ['고용허가제 사업장', '63,422곳', '고용행정통계 2026년 3분기'],
  ['카카오뱅크 개인사업자 점유율', '19.0%', '170만 ÷ 개인사업자 897만'],
  ['인터뷰 사용 의향', '69.2%', '13곳 중 9곳'],
  ['이용 사업장', '8,322곳', '외국인 직원 3만 7,644명'],
];
const PW = [330, 330, 290, 330], GAPW = 70;
let x = 150;
parts.forEach(([k, v, s], i) => {
  const last = i === parts.length - 1;
  put(T(k, { w: 'SemiBold', size: 17, color: 'gray600', ls: -0.5, name: '곱 ' + k }), x, Y);
  put(T(v, { paper: true, size: last ? 52 : 44, color: last ? 'blue' : 'ink', ls: -1, name: '곱 값 ' + k }), x, Y + 32);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '곱 근거 ' + k }), x, Y + (last ? 104 : 96));
  if (i < parts.length - 1) {
    const sym = i === parts.length - 2 ? '=' : '×';
    put(T(sym, { w: 'Medium', size: 40, color: 'gray400', ls: 0, name: '기호' }), x + PW[i] - 10, Y + 34);
  }
  x += PW[i] + GAPW - 20;
});

// 가운데: 단계별 표
const TY = 430;
sectionTitle('8,322곳이 쓰면 (유지관리비 15%를 뺀 영업이익과 구축비 1.5억 회수 기간)', 150, TY);
table(150, TY + 46, [{ w: 520, head: '단계' }, { w: 330, head: '연 수익', align: 'RIGHT' }, { w: 360, head: '연 영업이익', align: 'RIGHT' }, { w: 410, head: '구축비 회수', align: 'RIGHT' }], [
  ['A 급여 계좌 예치', '0.60억 원', '0.36억 원', '4.2년'],
  [{ t: 'B + 새 사장님 대출', w: 'Bold', color: 'blue' }, { t: '2.08억 원', w: 'Bold', color: 'blue' }, { t: '1.85억 원', w: 'Bold', color: 'blue' }, { t: '약 10개월', w: 'Bold', color: 'blue' }],
  ['C + 송금 (제휴, 은행 몫 0.1%)', '3.33억 원', '3.10억 원', '약 6개월'],
  ['C + 송금 (제휴, 은행 몫 0.3%)', '5.07억 원', '4.83억 원', '약 4개월'],
  ['C + 상위 5개국 직접 경로', '7.71억 원', '7.48억 원', '약 2.5개월'],
  ['C + 모든 나라 직접', '10.57억 원', '10.34억 원', '약 2개월'],
  ['C 최대 (직원 전부, 모든 나라 직접)', '19.07억 원', '18.83억 원', '약 1개월'],
], { size: 17, lh: 23, pad: 9, hi: [1] });

// 아래: 주의
const ny = 900;
put(pill('주의', { fill: paint('yellow'), color: 'ink', size: 15, name: '주의 칩' }), 150, ny);
const t = put(T('이 시나리오는 두 가정에 기댑니다. 고용허가제 사업장의 카카오뱅크 이용률이 전체 개인사업자와 같다는 것, 인터뷰 응답(13곳)이 실제 사용으로 이어진다는 것입니다. 말로 한 사용 의향은 실제보다 높게 나오는 경향이 있어서, 본편에서는 손익분기(927곳)를 앞에 둡니다.', { w: 'Medium', size: 17, lh: 26, color: 'gray600', ls: -0.5, width: 1540, name: '주의 글' }), 230, ny + 1);

source('자료: 고용행정통계 2026년 3분기(고용허가제 사업장 63,422곳), 이코노미스트 2026.11.2(카카오뱅크 개인사업자 170만), 파이낸셜뉴스(2025년 가동사업자 1,032만)와 세정신문(개인 비중 86.9%)으로 개인사업자 약 897만, 팀 사장님 인터뷰(2026.10.9, 13곳 중 9곳). 페이체크 수익 추산(2026.11.29) 6절.');
finish(G);
await png(sl, 'apx_A6', 0.6);
out.A6 = sl.id;
