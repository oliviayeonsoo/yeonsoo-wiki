// 읽기 전용: 차트 10개(tools/market/charts)의 대표 숫자가 덱 어느 장에 보이는지 찾는다
const MARK = {
  '1_체류자격별': ['254천', '비전문취업(E-9)', '약 60만 명', '60만 명'],
  '2_E9추이': ['21.8만', '35.1만'],
  '3_사업장규모': ['30인 미만', '68%', '+19%', '+21%'],
  '4_업종별사업장': ['42,040', '10,963', '6,955'],
  '5_교차검증': ['104.7', '61.1', '45.9', '34.1', '4.8조', '4.82조', '8.7조'],
  '6_사업장수익_최대치': ['20.3만', '23.1만'],
  '7_손익분기': ['2,546', '3,234', '1,130', '8,322', '927곳', '578곳'],
  '8_사장님대출3사': ['3.69조', '3.30조', '1.34조', '1.63조'],
  '9_고객데려오는방식': ['4.52명', '한 명씩'],
  '10_토스비교표': ['무담보', '50개국', '0원 이벤트'],
};
const flat = figma.getSlideGrid().flat();
const vis = (n) => { let p = n; while (p && p.type !== 'SLIDE') { if (!p.visible) return false; p = p.parent; } return true; };
const pages = flat.map((s, i) => {
  const txt = s.findAll((n) => n.type === 'TEXT').filter(vis).map((n) => n.characters).join(' | ');
  return { i: i + 1, key: (s.getPluginData('apx') || s.id) + (s.isSkippedSlide ? '*' : ''), txt };
});
out.hits = {};
for (const [k, ms] of Object.entries(MARK)) {
  out.hits[k] = pages.filter((p) => ms.some((m) => p.txt.includes(m))).map((p) => p.i + ' ' + p.key + ' [' + ms.filter((m) => p.txt.includes(m)).join(',') + ']');
}
out.n = flat.length;
