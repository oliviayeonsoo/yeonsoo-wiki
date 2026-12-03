// A9(외국인 근로자 추세)에 출처 줄이 없어 아래에 작게 단다. 사진 배경이라 흰 글 60%. 다른 요소는 그대로.
// 출처: docs/contest-2bank-plan.md 3쪽 출처 1~4(이 장의 원래 출처).
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const sl = await apxSlide('A9'), G = 'IR 부록 A9 출처';
begin(sl, G);
put(T('자료: 법무부 체류외국인 통계(2025년 말 2,783,247명, 인구 대비 5.44%), 공공데이터포털 법무부 연도별 체류외국인 현황(2019~2025), 국가데이터처 2025 이민자체류실태 및 고용조사(외국인 취업자 110.9만 명, 도소매, 숙박, 음식점업 +3.5만 명), 한국경제(다문화 국가 OECD 5% 기준).',
  { size: 13, lh: 18, rawFill: raw('#FFFFFF', 0.6), ls: 0, width: 1560, name: '출처' }), 162, 1036);
finish(G);
await png(sl, 'a9_src', 0.6);
