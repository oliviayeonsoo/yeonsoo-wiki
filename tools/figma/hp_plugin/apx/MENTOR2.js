// 멘토링 1장: 낱말이 줄 끝에서 쪼개지는 곳만 줄을 직접 나눈다.
const s1 = await figma.getNodeByIdAsync('6144:648');
const set = async (name, txt) => {
  const a = s1.findAll((n) => n.type === 'TEXT' && n.name === name);
  if (a.length !== 1) throw new Error(name + ' ' + a.length);
  const t = a[0];
  await Promise.all(t.getRangeAllFontNames(0, t.characters.length).map((f) => figma.loadFontAsync(f)));
  t.characters = txt;
  return t;
};
const body = await set('사례 본문', '이강춘 사장님은 매달 명세서를 엑셀로 만듭니다.\n은행 앱에서 급여가 나갔는지 확인한 뒤,\n명세서를 출력해 직원 서명을 받습니다.\n직원이 금액 차이를 물으면\n공제를 설명할 자료가 없습니다.');
await set('기존 서비스 한 줄', '모두 명세서라는 ‘문서’를 보내는 데에서 멈춰요.\n실제로 나간 돈과 잇지는 않고 있어서,\n외국인 직원은 보지 못하고 있죠.');
await set('단 설명 은행 관점', '은행은 광고비를 따로 쓰지 않고, 이미 고객인 사장님을 통해\n그 직원들까지 매달 급여 계좌 고객으로 이어질 접점을 만듭니다.');
await set('단 설명 고객 관점', '사장님은 이체 한 번으로 모국어 명세서 발송까지 끝내고,\n직원은 공제 이유를 모국어로 바로 확인합니다.');
out.body = [Math.round(body.y + body.height)];
// 기존 서비스 블록이 늘어난 줄 수만큼 겹치지 않는지 확인
const why = s1.findOne((n) => n.name === '기존 서비스 한 줄'), bar0 = s1.findOne((n) => n.name === '기존 서비스 막대 토스 급여명세서');
const d = Math.round(why.y + why.height + 18 - bar0.y);
if (d > 0) for (const n of s1.findAll((n) => /^(기존 서비스 막대|서비스 |방식 )/.test(n.name))) n.y += d;
out.shift = d;
await png(s1, 'mentor_s1b', 1);
