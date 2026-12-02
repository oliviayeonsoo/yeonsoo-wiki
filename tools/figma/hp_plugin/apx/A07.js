// A7 송금 세 경로. 출처: docs/contest-2bank-revenue-model.md 3-1절
const sl = await apxSlide('A7'), G = 'IR 부록 A7 송금 세 경로';
begin(sl, G);
header('송금 세 경로', 'E-9 근로자가 가장 많이 보내는 다섯 나라로 두 은행은 아직 직접 보내지 못합니다. 그래서 세 경우로 나눠 계산했습니다.');

// 왼쪽: 어느 나라로
const LX = 150, LW = 560;
sectionTitle('E-9 근로자는 어느 나라 사람인가 (2026년 3분기)', LX, 236);
const nat = [['네팔', 48250, 16.8], ['캄보디아', 40020, 13.9], ['베트남', 34609, 12.1], ['인도네시아', 33607, 11.7], ['미얀마', 29139, 10.2]];
nat.forEach(([n, v, p], i) => {
  const y = 286 + i * 44;
  put(T(n, { w: 'SemiBold', size: 17, color: 'ink', ls: -0.5, name: '국가 ' + n }), LX, y);
  const w = Math.round(300 * p / 16.8);
  put(rect('막대 ' + n, w, 22, paint('blue'), 5), LX + 110, y + 1);
  put(T(p + '%  ' + comma(v) + '명', { w: 'Medium', size: 15, color: 'gray600', ls: -0.3, name: '값 ' + n }), LX + 110 + w + 10, y + 1);
});
const ty = 286 + 5 * 44 + 6;
hline(LX, ty, LW, '합계 선', 'ink', 1.5);
const tt = put(T('상위 5개국 합계 64.7%', { w: 'Bold', size: 19, color: 'blue', ls: -0.5, name: '상위 5개국' }), LX, ty + 14);
put(T('필리핀, 태국, 스리랑카, 방글라데시, 우즈베키스탄 30.0%, 나머지 7개국 5.3%', { w: 'Medium', size: 15, lh: 21, color: 'gray400', ls: -0.3, width: LW, name: '나머지 나라' }), LX, ty + 48);

// 왼쪽 아래: 은행이 보낼 수 있나
sectionTitle('두 은행 모두 지금은 제휴사를 거칩니다', LX, 650);
[[KAKAO_SVG, '카카오뱅크', '해외계좌송금(4,900원)은 주로 선진국. 2026년 10월 외국인 통장을 내면서 한패스와 제휴해 약 200개국'],
 [KBANK_SVG, '케이뱅크', '해외계좌송금(3,500원, 환율 50% 우대)은 19개국, E-9 상위 10개국은 없음. 나머지는 머니그램(4달러)']].forEach(([svg, nm, txt], i) => {
  const y = 698 + i * 96;
  put(svgIcon(svg, 26, nm + ' 로고'), LX, y);
  const t = put(T(nm + '  ' + txt, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: LW - 40, name: '송금 ' + nm }), LX + 40, y + 1);
  emph(t, nm, 'ink', 'Bold');
});

// 오른쪽 위: 누가 버나
const RX = 820, RW = 950;
sectionTitle('지금 이 돈은 누가 가져가나', RX, 236);
const MK = [['송금 회사 시장', '약 18조 원', '한패스 송금액 2조 9,490억 ÷ 점유율 16.3%'], ['은행 경유 외국인 근로자 송금', '4.82조 원', '한국은행, 2025']];
MK.forEach(([k, v, s], i) => {
  const x = RX + i * 470;
  put(T(k, { w: 'SemiBold', size: 16, color: 'gray600', ls: -0.5, name: '시장 ' + k }), x, 284);
  put(T(v, { paper: true, size: 36, color: i ? 'ink' : 'blue', ls: -1, name: '시장 값 ' + k }), x, 312);
  put(T(s, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '시장 근거 ' + k }), x, 364);
});
const m = put(T('한패스는 송금액의 1.79%를 법니다(송금 매출 529억 ÷ 2조 9,490억). 은행이 직접 보내면 카카오뱅크 0.94%, 케이뱅크 0.81%라 직원에게는 은행이 더 쌉니다. 다만 한패스는 2026년 상반기에 영업적자로 돌아섰습니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '마진' }), RX, 402);
emph(m, '1.79%', 'ink', 'Bold');

// 오른쪽 아래: 세 경로 표
sectionTitle('세 경로의 수익과 본전 (직원 절반이 옮길 때)', RX, 520);
const end = table(RX, 564, [{ w: 300, head: '경로' }, { w: 210, head: '직원 1명 연 송금 수익 (카카오뱅크)', align: 'RIGHT' }, { w: 110, head: '송금액 대비', align: 'RIGHT' }, { w: 160, head: '본전 카카오뱅크', align: 'RIGHT' }, { w: 170, head: '본전 케이뱅크', align: 'RIGHT' }], [
  ['제휴, 은행 몫 0.1% (기본)', '4,604원', '0.10%', '578곳', '634곳'],
  ['제휴, 은행 몫 0.3%', '13,811원', '0.30%', '380곳', '404곳'],
  [{ t: '상위 5개국 직접 (제안)', w: 'Bold', color: 'blue' }, { t: '27,866원', w: 'Bold', color: 'blue' }, { t: '0.61%', w: 'Bold', color: 'blue' }, { t: '250곳', w: 'Bold', color: 'blue' }, { t: '287곳', w: 'Bold', color: 'blue' }],
  ['모든 나라 직접 (최대)', '43,069원', '0.94%', '182곳', '209곳'],
], { size: 16, lh: 22, pad: 10, hi: [2], headSize: 13 });
const q = put(T('은행 몫이 얼마면 되나: 대출까지만으로 927곳이 본전이라, 1,000곳 넘게 쓰면 송금 몫이 0이어도 됩니다. 500곳이면 송금액의 0.16%(케이뱅크 0.19%), 200곳이면 0.83%(0.86%)가 필요합니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW, name: '필요한 몫' }), RX, end + 24);
emph(q, '은행 몫이 얼마면 되나:', 'ink', 'Bold');

source('자료: 고용행정통계 2026년 3분기(E-9 국적별 인원), 케이뱅크 해외송금 안내(2026.4.21), SBS Biz 2026.4.27(두 은행 해외송금 수수료), 시대일보 2026.10.12(카카오뱅크와 한패스 제휴), 팝콘뉴스(한패스 송금액, 점유율 16.3%), 한패스 2025 실적(송금 매출 529억), 딜사이트(한패스 2026년 상반기 영업적자), 한국은행 국회 제출자료(2025 은행 경유 해외송금). 제휴 송금의 은행 몫은 공개되지 않아 0.1%, 0.3%로 나눠 계산했습니다.');
finish(G);
await png(sl, 'apx_A7', 0.6);
out.A7 = sl.id;
