// A8 이어서: 체류자격별 수요. 출처: tools/market/data/processed/demand_by_visa.csv (2025 이민자체류실태및고용조사에서 옮김)
const sl = await apxAfter('A8-2', 'A8', '시장'), G = 'IR 부록 A8 체류자격별 수요';
begin(sl, G);
header('체류자격별 수요', '한국어 명세서를 잘 읽지 못하는 외국인 임금근로자는 약 60만 명이고, 가장 큰 층이 E-9입니다.');
// [체류자격, 임금근로자(천 명), 잘함%, 보통%, 못함%, 잘함 아닌 사람(천 명)]
const D = [
  ['비전문취업(E-9)', 321.0, 20.8, 34.4, 44.8, 254.2],
  ['기타', 135.9, 23.4, 16.7, 59.9, 104.1],
  ['재외동포(F-4)', 238.9, 71.8, 14.2, 14.1, 67.4],
  ['전문인력(E-1~7)', 77.4, 30.7, 31.2, 38.1, 53.6],
  ['결혼이민(F-6)', 72.7, 43.6, 30.5, 25.9, 41.0],
  ['유학생(D-2, D-4-1, D-4-7)', 52.9, 35.8, 41.3, 22.9, 33.9],
  ['영주(F-5)', 116.1, 77.5, 14.7, 7.8, 26.1],
  ['방문취업(H-2)', 51.0, 60.7, 15.6, 23.7, 20.0],
];
const X0 = 470, SC = 1000 / 350, TOP = 262, RH = 70, BH = 34;
// 범례
let lx = 1220;
put(T('한국어 읽기', { w: 'Bold', size: 15, color: 'ink', ls: -0.3, name: '범례 제목' }), lx - 100, 214);
for (const [k, l] of [['blue', '못함'], ['blue200', '보통'], ['line', '잘함']]) { const t = swatch(lx, 214, k, l); lx += 24 + t.width + 26; }
D.forEach(([v, wage, good, mid, bad, need], i) => {
  const y = TOP + i * RH;
  if (i === 0) put(rect('E-9 강조 바탕', 1640, RH - 8, paint('blue50'), 10), 140, y - 4);
  put(T(v, { w: i === 0 ? 'Bold' : 'SemiBold', size: 18, color: i === 0 ? 'blue' : 'ink', ls: -0.5, width: 300, name: '자격 ' + v }), 160, y + (RH - 8) / 2 - 16);
  let x = X0;
  for (const [pct, k] of [[bad, 'blue'], [mid, 'blue200'], [good, 'line']]) {
    const w = Math.max(1, wage * pct / 100 * SC);
    put(rect('막대 ' + v + ' ' + k, w, BH, paint(k)), x, y + (RH - 8) / 2 - BH / 2 - 4);
    x += w;
  }
  const lab = put(T((need / 10).toFixed(1) + '만 명 (' + Math.round(100 - good) + '%)', { w: 'Bold', size: 18, color: i === 0 ? 'blue' : 'ink', ls: -0.3, name: '값 ' + v }), x + 14, y + (RH - 8) / 2 - 16);
});
const ay = TOP + D.length * RH + 6;
hline(X0, ay, 1000, '축');
for (const t of [0, 100, 200, 300]) put(T(t ? (t / 10) + '만' : '0', { size: 13, color: 'gray400', ls: 0, name: '눈금 ' + t }), X0 + t * SC - 6, ay + 8);
put(T('막대 길이 = 임금근로자 수(2025.5), 오른쪽 숫자 = 한국어 읽기 "잘함"이 아닌 사람(보통 + 못함)과 그 비율', { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '읽는 법 막대' }), X0, ay + 32);
const r = put(T('모두 더하면 약 60만 명, "못함"만 세면 약 34만 명입니다. 페이체크는 그중 가장 크고, 일하는 사업장이 정해져 있는 E-9(고용허가제 사업장 63,422곳)부터 시작합니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, 900);
emph(r, '약 60만 명', 'blue', 'Bold'); emph(r, 'E-9(고용허가제 사업장 63,422곳)부터', 'ink', 'Bold');
source('자료: 2025 이민자체류실태및고용조사(국가데이터처, 법무부), 체류자격별 취업자와 한국어 읽기 수준. 체류자격별 임금근로자 수는 공표되지 않아 전체 임금근로자 비율(94.4%)을 곱해 추정했고, E-9는 전원 임금근로자로 봤습니다. 고용허가제 사업장: 고용행정통계(고용24) 2026년 3분기.');
finish(G);
await png(sl, 'apx_A8-2', 0.6);
out['A8-2'] = sl.id;
