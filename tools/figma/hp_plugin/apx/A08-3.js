// A8 이어서(2): 업종별 고용허가 사업장. 출처: tools/market/data/processed/eps_sites_by_industry_2026Q3.csv (고용행정통계 외국인고용 사업장현황)
const sl = await apxAfter('A8-3', 'A8-2', '시장'), G = 'IR 부록 A8 업종별 사업장';
begin(sl, G);
header('업종별 고용허가 사업장', '고용허가제(E-9, H-2) 사업장 63,422곳 가운데 3곳 중 2곳이 제조업입니다.');
const TOTAL = 63422;
const D = [['제조업', 42040], ['농축산업', 10963], ['어업', 6955], ['서비스업', 2885], ['건설업', 535], ['임업', 31], ['광업', 13]];
const X0 = 380, SC = 1150 / 45000, TOP = 250, RH = 78, BH = 40;
D.forEach(([k, n], i) => {
  const y = TOP + i * RH, hi = i === 0;
  put(T(k, { w: hi ? 'Bold' : 'SemiBold', size: 20, color: hi ? 'blue' : 'ink', ls: -0.5, name: '업종 ' + k }), 160, y + BH / 2 - 13);
  const w = Math.max(2, n * SC);
  put(rect('막대 ' + k, w, BH, paint(hi ? 'blue' : 'blue200'), 0), X0, y);
  const p = n / TOTAL * 100;
  put(T(comma(n) + '곳 (' + (p < 0.5 ? '0.1% 미만' : Math.round(p) + '%') + ')', { w: 'Bold', size: 19, color: hi ? 'blue' : 'ink', ls: -0.3, name: '값 ' + k }), X0 + w + 14, y + BH / 2 - 13);
});
const ay = TOP + D.length * RH - 20;
hline(X0, ay, 1150, '축');
for (const t of [0, 10000, 20000, 30000, 40000]) put(T(comma(t), { size: 13, color: 'gray400', ls: 0, name: '눈금 ' + t }), X0 + t * SC - 10, ay + 8);
const r = put(T('제조업 42,040곳 가운데 40,786곳이 E-9 근로자를 받는 일반고용허가 사업장입니다. 나머지는 농축산업, 어업, 서비스업 순입니다.', { w: 'Medium', size: 18, lh: 28, color: 'gray600', ls: -0.5, width: 1620, name: '읽는 법' }), 150, ay + 80);
emph(r, '제조업 42,040곳', 'blue', 'Bold');
source('자료: 고용행정통계(고용24) 외국인고용 사업장현황, 2026년 3분기. 업종별 사업장 전체(일반고용허가, 특례고용허가, 일반과 특례 함께 포함). 비율은 63,422곳 대비.');
finish(G);
await png(sl, 'apx_A8-3', 0.6);
out['A8-3'] = sl.id;
