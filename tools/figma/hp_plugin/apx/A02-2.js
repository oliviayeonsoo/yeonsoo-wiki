// A2 이어서: 사업장 1곳 연 수익 최대치. 출처: tools/market/data/processed/unit_revenue.csv (revenue_model.py), 직원 수 = E-9 286,884 ÷ 63,422곳
const sl = await apxAfter('A2-2', 'A2', '수익과 비용'), G = 'IR 부록 A2 수익 최대치';
begin(sl, G);
header('사업장 1곳 연 수익 최대치', '직원 전부가 급여 통장과 송금을 옮기고 모든 국가에 직접 보낼 때의 위쪽 끝입니다. 본전 계산(A2)에는 진한 두 칸만 씁니다.');
const PS = 286884 / 63422;
const W = (v) => Math.round(v * PS);
// [항목, 카카오뱅크, 케이뱅크, 색, 계산]
const ITEMS = [
  ['사업자 대출 이익 (떼일 돈 뺀 값)', 17816, 11396, 'blue', '사업장 단위'],
  ['사업자 급여 계좌 예치 이익', 9314, 11250, 'blue500', '사업장 단위'],
  ['직원 급여 통장 예치 이익', W(2059), W(2487), 'blue200', '직원 1명 2,059원(카카오뱅크), 2,487원(케이뱅크) × 4.52명'],
  ['송금 수수료', W(20051), W(14322), 'gray400', '직원 1명 20,051원(카카오뱅크), 14,322원(케이뱅크) × 4.52명'],
  ['송금 환전 스프레드', W(23018), W(23018), 'line', '직원 1명 23,018원 × 4.52명'],
];
const BANKS = ['카카오뱅크', '케이뱅크'];
const tot = [0, 1].map((b) => ITEMS.reduce((s, it) => s + it[1 + b], 0));
const X0 = 360, SC = 1180 / 240000, TOP = 262, BH = 52;
[0, 1].forEach((b) => {
  const y = TOP + b * 92;
  put(T(BANKS[b], { w: 'Bold', size: 20, color: 'ink', ls: -0.5, name: '은행 ' + BANKS[b] }), 160, y + BH / 2 - 13);
  let x = X0;
  ITEMS.forEach((it, i) => {
    const w = it[1 + b] * SC;
    const r = put(rect('막대 ' + BANKS[b] + ' ' + it[0], w, BH, paint(it[3])), x, y);
    if (i < 5) { r.strokes = paint('white'); r.strokeWeight = 2; r.strokeAlign = 'INSIDE'; }
    if (b === 0 && i === 1) { // 본전 계산에 쓰는 두 칸 표시
      const bw = x + w - X0;
      put(rect('본전 칸 선', bw, 2, paint('blue')), X0, y - 14);
      put(rect('본전 칸 선 왼', 2, 10, paint('blue')), X0, y - 14);
      put(rect('본전 칸 선 오른', 2, 10, paint('blue')), X0 + bw - 2, y - 14);
      put(T('본전 계산에 쓰는 부분', { w: 'Bold', size: 14, color: 'blue', ls: -0.3, name: '본전 칸 글' }), X0, y - 40);
    }
    x += w;
  });
  put(T((tot[b] / 10000).toFixed(1) + '만 원', { w: 'Bold', size: 22, color: 'ink', ls: -0.3, name: '합계 ' + BANKS[b] }), x + 16, y + BH / 2 - 15);
});
// 범례
let lx = X0, ly = TOP + 92 + BH + 26;
ITEMS.forEach((it) => { const t = swatch(lx, ly, it[3], it[0]); lx += 24 + t.width + 30; });
// 표
const rows = ITEMS.map((it) => [it[0], comma(it[1]) + '원', comma(it[2]) + '원', it[4]]);
rows.push([{ t: '합계 (비용 빼기 전)', w: 'Bold', color: 'ink' }, { t: comma(tot[0]) + '원', w: 'Bold', color: 'ink' }, { t: comma(tot[1]) + '원', w: 'Bold', color: 'ink' }, '비용(알림톡, 기계 번역)은 사업장 1곳 연 2,153원(직원 476원 × 4.52명)']);
table(150, ly + 56, [{ w: 470, head: '항목 (사업장 1곳, 1년)' }, { w: 200, head: '카카오뱅크', align: 'RIGHT' }, { w: 200, head: '케이뱅크', align: 'RIGHT' }, { w: 750, head: '계산' }], rows, { size: 17, lh: 24, pad: 10, headSize: 14, hi: [0, 1], hiFill: 'blue50' });
source('자료: 페이체크 수익 모델 계산(입력값 출처는 A2, A19). 직원 수 4.52명 = E-9 근로자 286,884명 ÷ 고용허가제 사업장 63,422곳(고용행정통계 2026년 3분기). 송금 두 칸은 직원 전부가 은행 앱으로 송금을 옮기고 모든 국가에 직접 보낸다는 최대 가정이라 본전 계산에 넣지 않습니다.');
finish(G);
await png(sl, 'apx_A2-2', 0.6);
out['A2-2'] = sl.id;
