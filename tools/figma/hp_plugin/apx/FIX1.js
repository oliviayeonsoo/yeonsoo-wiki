// 부록 교차 검토 1차 수정(2026.12.3): 논지가 부딪히는 문구와 AI 말투만 고친다. 숫자, 정보, 배치는 그대로.
// 글자 스타일을 이어받도록 바꿀 부분에만 끼워 넣고 옛 글을 지운다. 한 군데라도 정확히 한 번 맞지 않으면 아무것도 바꾸지 않는다.
// 본편, A9, A15는 건드리지 않는다.
if (!figma.root.name.startsWith('[IR Pitch]')) throw new Error('IR 덱이 아님: ' + figma.root.name);
const E = [
  // ① 사장님이 은행을 옮겨 온다는 전제 지우기
  ['A2', '페이체크로 온', '페이체크를 쓰는'],
  ['A2', '사장님의 급여 통장이 옵니다.', '사장님 급여가 케이뱅크 사장님통장에서 나갑니다.'],
  ['A3', '페이체크로 온', '페이체크를 쓰는'],
  ['A10-2', '사장님이 급여 통장을 실제로 옮기고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다. 현장 인터뷰로 확인합니다.', '두 은행을 이미 쓰는 사장님이 페이체크로 급여를 보내고, 외국인 직원이 그 은행 계좌를 열 때의 이야기입니다.'],
  // ② 은행 안 바꾼 곳 12곳
  ['A16-2', '13곳 중 11곳이', '13곳 중 12곳이'],
  ['A19', '13곳 중 11곳 은행 안 바꿈', '13곳 중 12곳 은행 바로 안 바꿈'],
  // ③ 카카오톡 강점 (말투 정리로 겹침 줄이기, 본편 17쪽은 다음 대화)
  ['A13-2', '카카오뱅크만의 강점은 톡이 아니라, 명세서', '카카오뱅크의 강점은 명세서'],
  // ④ 챗GPT 장 쪽 번호
  ['A18', '20쪽', '18쪽'],
  // ⑦ 직원 동의 대신 위탁
  ['A18-2', '직원을 등록할 때 직원 본인에게 모국어로 동의를 받아요.', '사장님이 급여 처리를 은행에 맡기는 위탁이라 직원 동의가 따로 필요하지 않아요. 직원에게는 위탁 사실을 모국어로 알려요.'],
  // ⑧ 8문항, ⑨ 상호 문장 삭제
  ['A14-2', '7문항에', '8문항에'],
  ['A14-2', ' 응답 사업장 상호는 공개 활용 동의를 다시 확인하기 전까지 적지 않습니다.', ''],
  ['A14-2', 'A11(규제)과 A18(예상 질문)에서', 'A18(예상 질문)과 A12(개인정보 흐름)에서'],
  // 10 확장 시나리오 주의
  ['A6', '이어진다는 것입니다.', '이어진다는 것입니다. 인터뷰한 14곳 중 외국인을 고용한 곳은 4곳입니다. 고용허가제 사업장의 66%는 제조업입니다.'],
  // 11 H-2 포함
  ['A8-2', '63,422곳)부터', '63,422곳, H-2 특례 사업장 포함)부터'],
  // 12 규제 한눈에
  ['A11-2', '지금 법으로도 가능하며 문제가 되지 않아요', '지금 법 안에서 할 수 있어요'],
  // 13 토스 송금
  ['A10', '다른 은행에서 받은 뒤', '토스뱅크 밖에서 받으면'],
  // 14 수익 답
  ['A18-2', '모듈은 무료로 열고, 급여 이체가 모이는 사업자 계좌, 급여일 운전자금 대출, 외국인 직원의 해외송금으로 수익을 만들어요.', '페이체크는 무료예요. 수익은 급여 이체가 모이는 사업자 계좌와 급여일 운전자금 대출에서 나와요. 외국인 직원의 해외송금은 제안이라 본전 계산에서 뺐어요.'],
  // 15 넣지 않은 비용
  ['A5', '넣지 않은 비용: 마케팅', '넣지 않은 비용: 4대보험 함께 내기와 운전자금 한도 확인 연동, 마케팅'],
  // 17 E-9 시점
  ['A8', '체류 34.0만,', '체류 34.0만 (2025.5),'],
  ['A8', '근무 28.3만', '근무 28.3만 (2025.12)'],
  // 18 케이뱅크 본전
  ['A7', '대출까지만으로 927곳이 본전이라, 1,000곳 넘게 쓰면', '대출까지만으로 카카오뱅크는 927곳, 케이뱅크는 1,130곳이 본전입니다. 그보다 많이 쓰면'],
  // 21 케이뱅크 평균 대출
  ['A2-2', '최대 가정이라 본전 계산에 넣지 않습니다.', '최대 가정이라 본전 계산에 넣지 않습니다. 케이뱅크 사업자 고객 수가 공개되지 않아 1곳 평균 대출은 카카오뱅크 값(237.4만 원)을 썼습니다.'],
  // 22 설문 이름
  ['A8', '팀 스티커 설문', '외국인 명세서 비교 설문'],
  // 말투
  ['A4', '은행에 불리한 쪽으로 잡았고, 하나씩', '은행에 불리한 쪽으로 잡았습니다. 값을 하나씩'],
  ['A5', '고정비이고, 알림톡', '고정비입니다. 알림톡'],
  ['A7', '가장 많이 보내는 다섯 나라로', '가장 많은 다섯 나라로'],
  ['A8', '상한으로 두고 같은 숫자를', '상한으로 뒀습니다. 같은 숫자를'],
  ['A8', '솔직하게 짚을 점', '짚을 점'],
  ['A8', '늘었지만 최근', '늘었습니다. 다만 최근'],
  ['A10', '두 은행은 같은 길이 아니라 사장님이라는 다른 길로 갑니다.', '두 은행은 사장님을 통해 외국인 직원을 만납니다.'],
  ['A10', '송금 가격이 아니라 시점: ', ''],
  ['A10', '바로 그 화면에서 권함', '화면에서 송금을 권함'],
  ['A11', '규제를 먼저 꺼내고, 하나씩', '규제를 먼저 꺼냈습니다. 하나씩'],
  ['A11', '제공이 아니라 위탁', '위탁에 해당'],
  ['A11', '알림이지 판정이 아닙니다.', '참고 알림입니다. 은행이 판정하지 않습니다.'],
  ['A11', '코드가 아니라 설정값으로', '설정값으로'],
  ['A12', '급여 처리 외부 위탁은 제공이 아니라 위탁', '급여 처리를 외부에 맡기는 것은 위탁에 해당'],
  ['A13', '가장 믿을 만한 답이 됩니다', '답이 됩니다'],
  ['A14-2', '그래서 새 앱이 아니라 두 은행이 이미 가진 사장님 고객에게 붙입니다.', '그래서 두 은행이 이미 가진 사장님 고객의 앱에 붙입니다.'],
  ['A16', '직전에 점검하고, 실제 이체 기록으로 지급이 확인된 명세서가 만들어지며, 직원은', '직전에 점검합니다. 실제 이체 기록으로 지급이 확인된 명세서가 만들어집니다. 직원은'],
  ['A16-2', '새 앱이 아니라, 지금 쓰는', '지금 쓰는'],
  ['A18', '송금만이 아니라 그 고객의', '송금과 함께 그 고객의'],
  ['A18', '도구이고, 고용노동부도', '도구입니다. 고용노동부도'],
  ['A18', '부품이고, 핵심은', '부품입니다. 핵심은'],
  ['A18-2', '오히려 사장님을 지켜요.', '사장님을 지켜 줘요.'],
];
const vis = (s, t) => { let p = t; while (p && p.id !== s.id) { if (!p.visible) return false; p = p.parent; } return true; };
const slides = {};
for (const s of figma.getSlideGrid().flat()) { const k = s.getPluginData('apx'); if (k) slides[k] = s; }
const rx = (o) => new RegExp(o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s+'), 'g');
const find = (key, old) => {
  const s = slides[key]; if (!s) return { err: '장 없음' };
  const hits = [];
  for (const t of s.findAll((n) => n.type === 'TEXT' && vis(s, n))) for (const m of t.characters.matchAll(rx(old))) hits.push({ t, i: m.index, len: m[0].length, nl: m[0].includes('\n') });
  return hits.length === 1 ? hits[0] : { err: '맞는 곳 ' + hits.length + '개' };
};
// A4 '사장님 금리 우대' 줄의 종류 칸 '출처' → '빌려씀'
const a4cell = () => {
  const s = slides.A4, row = s.findOne((n) => n.type === 'TEXT' && vis(s, n) && n.characters.trim() === '사장님 금리 우대');
  if (!row) return { err: 'A4 금리 우대 줄 없음' };
  const cy = row.absoluteBoundingBox.y + row.absoluteBoundingBox.height / 2;
  const c = s.findAll((n) => n.type === 'TEXT' && vis(s, n) && n.characters.trim() === '출처' && Math.abs(n.absoluteBoundingBox.y + n.absoluteBoundingBox.height / 2 - cy) < 14);
  return c.length === 1 ? { t: c[0] } : { err: 'A4 출처 칸 ' + c.length + '개' };
};
// 1) 모두 확인
const bad = [];
for (const [k, o] of E) { const h = find(k, o); if (h.err) bad.push([k, o.slice(0, 30), h.err]); }
const cell = a4cell(); if (cell.err) bad.push(['A4', '출처 칸', cell.err]);
if (bad.length) { out.bad = bad; throw new Error('맞지 않는 곳이 있어 아무것도 바꾸지 않음: ' + JSON.stringify(bad)); }
// 2) 바꾸기
out.done = []; const touched = new Set();
for (const [k, o, n] of E) {
  const h = find(k, o), t = h.t;
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  const h0 = Math.round(t.height);
  if (!n && t.characters.trim() === t.characters.slice(h.i, h.i + h.len).trim()) t.visible = false;
  else {
    if (n) t.insertCharacters(h.i, n, 'AFTER');
    t.deleteCharacters(h.i + n.length, h.i + n.length + h.len);
  }
  touched.add(k);
  out.done.push([k, o.slice(0, 24), h.nl ? '줄바꿈 있었음' : '', t.textAutoResize, h0, Math.round(t.height)]);
}
{ const t = cell.t; await figma.loadFontAsync(t.fontName); const L = t.characters.length; t.insertCharacters(0, '빌려씀', 'AFTER'); t.deleteCharacters(3, 3 + L); touched.add('A4'); }
for (const k of touched) await png(slides[k], 'fix1_' + k, 0.6);
// A9 출처 자리 잡기용: 글 위치 읽기
const a9 = slides.A9;
out.a9 = a9.findAll((n) => n.type === 'TEXT' && vis(a9, n)).map((n) => [n.characters.slice(0, 20), Math.round(n.absoluteBoundingBox.x - a9.absoluteBoundingBox.x), Math.round(n.absoluteBoundingBox.y - a9.absoluteBoundingBox.y), Math.round(n.width), n.fontSize, n.fontName.family + ' ' + n.fontName.style]);
await png(a9, 'fix1_A9', 0.6);
