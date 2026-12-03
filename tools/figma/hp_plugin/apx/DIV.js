// APPENDIX 구분 장 목차 다시 그리기: 새로 넣은 이어서 장(A2-2, A8-2, A8-3, A14-2)을 부모 줄 아래에 작게 넣는다. 이전 그룹은 숨긴다.
const sl = await apxSlide('DIV'), G = 'IR 부록 구분 장';
begin(sl, G);
const INDEX = [
  ['수익과 비용', [['A1', '금리 우대 0.2%p'], ['A2', '은행이 버는 곳', [['A2-2', '수익 최대치']]], ['A3', '손익분기 단계표'], ['A4', '불리하게 잡은 가정과 민감도'], ['A5', '구축비와 유지비'], ['A6', '확장 시나리오'], ['A7', '송금 세 경로']]],
  ['시장', [['A8', '시장 계산과 교차검증', [['A8-2', '체류자격별 수요'], ['A8-3', '업종별 사업장']]], ['A9', '외국인 근로자 추세']]],
  ['경쟁과 두 은행', [['A10', '토스 비교 전체'], ['A11', '규제 11개 표', [['A11-2', '규제 한눈에']]], ['A12', '개인정보 흐름'], ['A13', '두 은행 적용안 상세']]],
  ['서비스와 현장', [['A14', '현장 검증 원자료', [['A14-2', '체험 설문 집계']]], ['A15', '기존 명세서 서비스와 차이'], ['A16', '기능 상세'], ['A17', '가치사슬'], ['A18', '예상 질문과 답'], ['A19', '출처 목록']]],
];
// 목차에 적은 이어서 장이 실제로 있는지 확인
for (const [, items] of INDEX) for (const it of items) for (const [k] of it[2] || []) await apxSlide(k);
put(T('APPENDIX', { paper: true, size: 96, color: 'blue', ls: -2, name: 'APPENDIX' }), 150, 150);
put(T('부록', { w: 'Bold', size: 26, color: 'blue500', ls: 0, name: '부록' }), 156, 290);
put(T('발표에 다 넣지 못한 계산과 근거입니다. 질문이 나오면 번호로 바로 엽니다.', { w: 'Medium', size: 24, rawFill: NAVY60(), name: '설명' }), 222, 291);
const COLX = [150, 570, 990, 1410], COLW = 360, TOP = 430;
out.bottom = [];
INDEX.forEach(([sec, items], i) => {
  const x = COLX[i];
  put(T(sec, { w: 'Bold', size: 22, color: 'ink', ls: -1, name: '분류 ' + sec }), x, TOP);
  hline(x, TOP + 44, COLW, '분류 선', 'ink', 1.5);
  let y = TOP + 64;
  items.forEach(([k, t, subs], j) => {
    put(T(k, { w: 'Bold', size: 19, color: 'blue', ls: 0, name: '목차 ' + k }), x, y);
    put(T(t, { w: 'Medium', size: 19, color: 'gray600', ls: -0.5, width: COLW - 64, name: '목차 제목 ' + k }), x + 64, y);
    y += 30;
    for (const [sk, st] of subs || []) {
      put(T(st + ' (' + k + ' 이어서)', { w: 'Medium', size: 16, color: 'gray400', ls: -0.4, width: COLW - 64, name: '목차 이어서 ' + sk }), x + 64, y + 2);
      y += 28;
    }
    if (j < items.length - 1) hline(x, y + 8, COLW, '목차 선');
    y += 22;
  });
  out.bottom.push(y);
});
finish(G);
await png(sl, 'apx_div', 0.6);
