// A10 토스 비교 전체 (2/2): 개인사업자 대출 3사, 왜 압도적이 될 수 있나. 출처: docs/contest-2bank-why-not-toss.md 2-②, 3, 6절
const sl = await apxSlide('A10-2'), G = 'IR 부록 A10 토스가 따라 하면';
begin(sl, G);
header('토스가 따라 하면?', '토스가 가장 약한 곳이 사장님입니다. 그리고 급여 기록은 먼저 시작한 은행에만 쌓입니다.');

// 왼쪽: 대출 3사
const LX = 150, LW = 700;
sectionTitle('인터넷은행 개인사업자 대출 잔액 (2026년 6월 말)', LX, 236);
const bars = [['카카오뱅크', 36870, 'yellow', '3조 6,870억 원', '인터넷은행 1위로 올라섬'], ['케이뱅크', 33015, 'blue', '3조 3,015억 원', '2위'], ['토스뱅크', 13372, 'gray400', '1조 3,372억 원', '2년 전 1조 6,345억 원으로 1위, 지금은 3위']];
bars.forEach(([nm, v, key, lab, note], i) => {
  const y = 296 + i * 120;
  put(T(nm, { w: 'Bold', size: 19, color: i < 2 ? 'ink' : 'gray600', ls: -0.5, name: '은행 ' + nm }), LX, y);
  const w = Math.round(520 * v / 36870);
  put(rect('막대 ' + nm, w, 40, paint(key), 8), LX, y + 34);
  put(T(lab, { paper: true, size: 24, color: i < 2 ? 'ink' : 'gray600', ls: -0.5, name: '값 ' + nm }), LX + w + 14, y + 40);
  put(T(note, { w: 'Medium', size: 14, color: 'gray400', ls: -0.3, name: '설명 ' + nm }), LX, y + 84);
});
const s1 = put(T('급여는 사장님 통장에서 나갑니다. 사장님을 가진 은행이 급여를 가져가고, 급여를 가져가는 은행이 외국인 직원을 가져갑니다.', { w: 'SemiBold', size: 18, lh: 28, color: 'ink', ls: -0.5, width: LW, name: '대출 해석' }), LX, 672);
emph(s1, '급여를 가져가는 은행이 외국인 직원을 가져갑니다.', 'blue', 'Bold');

// 오른쪽: 왜 압도적이 될 수 있나
const RX = 960, RW = 810;
sectionTitle('왜 따라오기 어려운가', RX, 236);
const why = [
  ['1', '급여 통장은 한 번 정하면 잘 안 바뀝니다', '은행들은 급여 통장을 주거래의 핵심으로 봅니다. 케이뱅크도 2025년 11월 알바몬과 제휴해 사장님통장에 직원 급여이체를 설정하면 5,000원을 따로 줬습니다. 돈을 써서라도 급여 이체를 가져오려 한다는 뜻입니다.'],
  ['2', '급여 기록은 시간이 지나야 쌓입니다', '6개월, 12개월치 월급 기록은 나중에 시작한 회사가 돈으로 살 수 없습니다. 먼저 시작한 은행만 외국인 대출과 사장님 대출 심사에 쓸 기록을 갖습니다.'],
  ['3', '토스는 가장 약한 곳부터 키워야 합니다', '같은 걸 하려면 사장님 고객부터 늘려야 합니다. 토스뱅크의 사장님 통장은 이제 막 나왔고, 사장님 대출은 2년 새 줄었습니다.'],
];
let y = 290;
why.forEach(([n, h, b], i) => {
  dot(RX, y, 34, 'blue', '번호 원 ' + n);
  center(put(T(n, { w: 'Bold', size: 17, color: 'white', ls: 0, name: '번호 ' + n }), 0, y + 6), RX + 17);
  put(T(h, { w: 'Bold', size: 20, color: 'ink', ls: -0.5, name: '이유 ' + n }), RX + 52, y + 3);
  const t = put(T(b, { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW - 52, name: '이유 설명 ' + n }), RX + 52, y + 40);
  y += 40 + t.height + 30;
  if (i < why.length - 1) hline(RX + 52, y - 15, RW - 52, '이유 선');
});
put(pill('조건', { fill: paint('yellow'), color: 'ink', size: 14, name: '조건 칩' }), RX + 52, y + 6);
put(T('사장님이 급여 통장을 실제로 옮기고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다. 현장 인터뷰로 확인합니다.', { w: 'Medium', size: 16, lh: 24, color: 'gray600', ls: -0.5, width: RW - 130, name: '조건 글' }), RX + 120, y + 6);

// 아래: 한 문장
hline(LX, 860, 1620, '아래 선');
const q = put(T('토스는 외국인을 한 명씩 모읍니다. 카카오뱅크와 케이뱅크는 사장님 한 명으로 외국인 직원 평균 4.52명을 한 번에, 매달 월급날마다 데려옵니다.', { w: 'Bold', size: 22, lh: 32, color: 'ink', ls: -1, width: 1620, align: 'CENTER', name: '한 문장' }), LX, 888);
emph(q, '사장님 한 명으로 외국인 직원 평균 4.52명', 'blue');

source('자료: 뉴스토마토 2026.9.21(은행별 개인사업자 대출 잔액, 2026년 6월 말), 더팩트 2026.6.1(토스뱅크 개인사업자 통장), 뉴스핌 2025.11.4(케이뱅크와 알바몬 급여이체 리워드), 고용행정통계 2026년 3분기(E-9 286,884명 ÷ 고용허가제 사업장 63,422곳 = 4.52명).');
finish(G);
await png(sl, 'apx_A10-2', 0.6);
out['A10-2'] = sl.id;
