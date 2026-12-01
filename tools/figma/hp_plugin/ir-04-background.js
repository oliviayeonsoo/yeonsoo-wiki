// IR 덱 (8SeyuYQvRfvyJfh1jSeCeg) 4페이지 [배경] 손질 + 바로 뒤에 [배경 데이터] 새 장
//
// A. 4페이지 '외국인 직원은 이제 공장을 넘어…' (2162:628)
//    - 가운데 3D 상점가, 말풍선 3개, 타임라인, 기사 캡처, 제목은 그대로 둔다.
//    - 3페이지와 똑같던 부제만 숨기고, 은행 고객으로 잇는 부제를 같은 자리, 같은 스타일로 넣는다.
//    - 왼쪽 아래에 출처 한 줄을 넣는다.
// B. 4페이지 바로 뒤에 새 장 'IR 배경 데이터'
//    - 3페이지(체류외국인 그래프)와 체불 리스크 장의 틀을 따른다: 왼쪽 정렬 제목, 큰 숫자 세 개,
//      박스 없이 넓게 깔린 차트, 마지막 점의 빛 번짐.
//    - 왼쪽: 사업체 종사자 규모별 외국인 취업자 (2024.5 vs 2025.5), 30인 미만 강조
//    - 오른쪽: E-9 체류자 월별 추이 (2022.1 → 2026.10)
//    - 색은 '2bank 컬러' 변수에 묶는다.
//
// 숫자 출처 (저장소 tools/market/data/processed)
//   employed_by_firm_size.csv: 국가데이터처 2025 이민자체류실태 및 고용조사, 사업체 종사자 규모별 외국인 취업자
//   e9_trend.csv: 법무부 단순기능인력 체류외국인 현황 (공공데이터포털 15100031)
//
// 실행: ~/Downloads/hp_plugin/code.js 로 복사 → Figma Slides IR 덱에서 플러그인 > 개발 > HP Add Slides
// 다시 실행해도 안전하다: 이전 결과 그룹은 지우지 않고 숨긴 뒤 '(이전)'을 붙이고, 새 장은 다시 만들지 않는다.
(async () => {
  try {
    const SLIDE4 = '2162:628';
    const TITLE4 = '2164:359'; // '외국인 직원은 이제 공장을 넘어…' 제목
    const SUB4 = '2164:360'; // 3페이지와 같은 부제 → 숨김
    const G4 = 'IR 배경 부제와 출처';
    const NEW_SLIDE = 'IR 배경 데이터';
    const G5 = 'IR 배경 데이터 차트';

    const F = 'Pretendard';
    const PAPER = { family: 'Paperlogy', style: '7 Bold' };
    await Promise.all([
      ...['Regular', 'Medium', 'SemiBold', 'Bold'].map((s) => figma.loadFontAsync({ family: F, style: s })),
      figma.loadFontAsync(PAPER),
    ]);

    // ---------- 색: '2bank 컬러' 변수에 묶는다 (없으면 같은 hex로 칠함) ----------
    const C = {
      blue: ['#0114A7', '브랜드/blue-700'], yellow: ['#FFE300', '브랜드/yellow-400'],
      blue500: ['#4262FF', '블루/blue-500'], blue200: ['#C7D0FF', '블루/blue-200'], blue50: ['#EEF1FF', '블루/blue-50'],
      yellow50: ['#FFF7CC', '옐로/yellow-50'], ink: ['#1E1E1E', '뉴트럴/ink'], gray600: ['#555555', '뉴트럴/gray-600'],
      gray400: ['#A3A3A3', '뉴트럴/gray-400'], line: ['#DCDCDC', '뉴트럴/line'], border: ['#E6E6E6', '뉴트럴/card-border'],
      bg: ['#FAFAFA', '뉴트럴/bg'], white: ['#FFFFFF', '뉴트럴/white'], navy: ['#0B1F4F', null],
    };
    const cols = await figma.variables.getLocalVariableCollectionsAsync();
    const bank = cols.find((c) => c.name === '2bank 컬러');
    const V = {};
    if (bank) {
      for (const id of bank.variableIds) {
        const v = await figma.variables.getVariableByIdAsync(id);
        if (v) V[v.name] = v;
      }
    }
    const rgb = (h) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
    const rgba = (h, a) => Object.assign(rgb(h), { a });
    function paint(key, opacity) {
      const [hex, vname] = C[key];
      let p = { type: 'SOLID', color: rgb(hex) };
      if (vname && V[vname]) p = figma.variables.setBoundVariableForPaint(p, 'color', V[vname]);
      // 변수에 묶으면 투명도가 1로 돌아가므로, 묶은 뒤에 투명도를 다시 준다
      if (opacity != null) p = Object.assign({}, p, { opacity });
      return [p];
    }

    // ---------- 기본 도구 ----------
    function T(s, o = {}) {
      const t = figma.createText();
      t.fontName = o.paper ? PAPER : { family: F, style: o.w || 'Regular' };
      t.characters = s;
      t.fontSize = o.size || 16;
      t.fills = paint(o.color || 'ink', o.opacity);
      t.letterSpacing = { unit: 'PERCENT', value: o.ls == null ? -1.5 : o.ls };
      if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
      if (o.align) t.textAlignHorizontal = o.align;
      t.name = o.name || s.slice(0, 24);
      return t;
    }
    function rect(name, w, h, key, opacity) {
      const r = figma.createRectangle();
      r.name = name;
      r.resize(Math.max(w, 0.01), Math.max(h, 0.01));
      r.fills = paint(key, opacity);
      return r;
    }
    function ellipse(name, d, key, opacity) {
      const e = figma.createEllipse();
      e.name = name;
      e.resize(d, d);
      e.fills = paint(key, opacity);
      return e;
    }
    // 위치는 반드시 부모에 붙인 뒤에 준다 (Slides의 (-240, -240) 밀림 방지)
    const mkPut = (slide, list) => (n, x, y) => { slide.appendChild(n); n.x = x; n.y = y; list.push(n); return n; };
    function hidePrev(slide, name) {
      for (const ch of slide.children) {
        if (ch.name === name) { ch.visible = false; ch.name = name + ' (이전)'; }
      }
    }

    // =====================================================================
    // A. 4페이지
    // =====================================================================
    const s4 = await figma.getNodeByIdAsync(SLIDE4);
    const title4 = s4 && s4.children.find((c) => c.id === TITLE4);
    if (!s4 || s4.type !== 'SLIDE' || !title4 || title4.type !== 'TEXT' || !title4.characters.startsWith('외국인 직원은 이제 공장을 넘어')) {
      throw new Error('4페이지(외국인 직원은 이제 공장을 넘어…)를 찾지 못함');
    }
    hidePrev(s4, G4);
    const sub4 = s4.children.find((c) => c.id === SUB4);
    if (sub4) sub4.visible = false; // 지우지 않고 숨김

    const n4 = [];
    const put4 = mkPut(s4, n4);
    // 새 부제: 원래 부제와 같은 스타일 (Pretendard Medium 24, 줄 높이 50, 네이비 60%, 가운데 정렬)
    const newSub = T('식당과 카페, 매장을 하는 사장님은 두 은행이 상대하는 개인사업자입니다.\n외국인 직원이 바로 그 사장님 곁으로 왔습니다.', {
      w: 'Medium', size: 24, lh: 40, color: 'navy', opacity: 0.6, align: 'CENTER', name: '부제 (IR)',
    });
    put4(newSub, 0, 166);
    newSub.x = Math.round(960 - newSub.width / 2);
    const src4 = T('자료: 국가데이터처 2025 이민자체류실태 및 고용조사, 정책브리핑(2024.7 음식점업 E-9 확대), 경향신문(2025.5 홀서빙 허용), 쿠시먼앤드웨이크필드 상권 분석(뉴스와이어), 헤럴드경제(외국인 환자)', {
      size: 12, color: 'gray400', ls: 0, name: '출처',
    });
    put4(src4, 162, 1026);
    const g4 = figma.group(n4, s4);
    g4.name = G4;

    // =====================================================================
    // B. 새 장: IR 배경 데이터
    // =====================================================================
    let s5 = figma.getSlideGrid().flat().find((s) => s.name === NEW_SLIDE);
    if (!s5) {
      s5 = figma.createSlide();
      s5.name = NEW_SLIDE;
    }
    s5.fills = paint('bg');
    // 4페이지 바로 뒤로 옮긴다
    {
      const grid = figma.getSlideGrid().map((row) => row.filter((s) => s.id !== s5.id));
      const ri = grid.findIndex((row) => row.some((s) => s.id === SLIDE4));
      const ci = grid[ri].findIndex((s) => s.id === SLIDE4);
      grid[ri].splice(ci + 1, 0, s5);
      figma.setSlideGrid(grid.filter((row) => row.length > 0));
    }
    hidePrev(s5, G5);
    const n5 = [];
    const put = mkPut(s5, n5);

    // ---------- 제목, 부제 (3페이지 틀: 왼쪽 정렬, x 162) ----------
    put(T('외국인 취업자의 68%는 30인 미만 작은 사업장에서 일합니다.', { paper: true, size: 32, lh: 50, color: 'blue', name: '제목' }), 162, 116);
    put(T('외국인 직원은 큰 공장보다 동네 사업장 쪽으로 늘고 있습니다. 50~299명 사업장은 오히려 15.2% 줄었습니다.', {
      w: 'Medium', size: 24, lh: 50, color: 'navy', opacity: 0.6, name: '부제',
    }), 162, 166);

    // ---------- 큰 숫자 세 개 ----------
    const kpis = [
      ['30인 미만 사업장에서 일하는 외국인 (2025.5)', '75.7만 명', 162],
      ['4명 이하 사업장, 1년 새', '+19.5%', 640],
      ['E-9 체류자, 2022년 초보다', '1.6배', 1118],
    ];
    for (const [label, num, x] of kpis) {
      put(T(label, { w: 'Medium', size: 17, color: 'gray600', name: 'KPI ' + label.slice(0, 10) }), x, 262);
      put(T(num, { w: 'Medium', size: 48, color: 'blue', ls: -1, name: 'KPI ' + num }), x, 288);
    }

    // ---------- 왼쪽 차트: 사업체 종사자 규모별 외국인 취업자 ----------
    const BASE = 930;
    const AX0 = 162, AX1 = 1160;
    const yA = (v) => BASE - (v / 300) * 360; // 천 명, 300천 = 360px
    const firm = [
      { k: '4명 이하', a: 221, b: 264, pct: '+19.5%', small: true },
      { k: '5~9명', a: 164, b: 198, pct: '+20.7%', small: true },
      { k: '10~29명', a: 261, b: 295, pct: '+13.0%', small: true },
      { k: '30~49명', a: 93, b: 119, pct: '+28.0%', small: false },
      { k: '50~299명', a: 244, b: 207, pct: '−15.2%', small: false },
      { k: '300명 이상', a: 28, b: 28, pct: '0.0%', small: false },
    ];
    for (const v of [100, 200, 300]) put(rect('격자', AX1 - AX0, 1, 'border'), AX0, Math.round(yA(v)));
    put(rect('바닥선', AX1 - AX0, 1.5, 'line'), AX0, BASE);
    const GW = (AX1 - AX0) / firm.length, BW = 50, BG = 8;
    firm.forEach((d, i) => {
      const gx = AX0 + GW * i + (GW - (BW * 2 + BG)) / 2;
      const ha = BASE - yA(d.a), hb = BASE - yA(d.b);
      put(rect('2024.5 ' + d.k, BW, ha, d.small ? 'blue200' : 'line'), gx, BASE - ha);
      const bb = put(rect('2025.5 ' + d.k, BW, hb, d.small ? 'blue' : 'gray400'), gx + BW + BG, BASE - hb);
      const pl = T(d.pct, { w: d.small ? 'Bold' : 'Medium', size: d.small ? 19 : 16, color: d.small ? 'blue' : 'gray600', ls: 0, name: '증감 ' + d.k });
      put(pl, 0, bb.y - 30);
      pl.x = Math.round(bb.x + BW / 2 - pl.width / 2);
      const kl = T(d.k, { w: d.small ? 'SemiBold' : 'Medium', size: 17, color: d.small ? 'ink' : 'gray600', ls: 0, name: '규모 ' + d.k });
      put(kl, 0, BASE + 14);
      kl.x = Math.round(AX0 + GW * i + GW / 2 - kl.width / 2);
    });
    // 30인 미만 묶음 표시 (덱의 노란 태그를 따름)
    {
      const left = AX0 + (GW - (BW * 2 + BG)) / 2;
      const right = AX0 + GW * 2 + (GW + (BW * 2 + BG)) / 2;
      const by = Math.round(yA(295) - 62);
      put(rect('묶음선', right - left, 2, 'blue'), left, by);
      put(rect('묶음선 왼끝', 2, 12, 'blue'), left, by);
      put(rect('묶음선 오른끝', 2, 12, 'blue'), right - 2, by);
      const tag = figma.createFrame();
      tag.name = '30인 미만 태그';
      tag.layoutMode = 'HORIZONTAL';
      tag.primaryAxisSizingMode = 'AUTO';
      tag.counterAxisSizingMode = 'AUTO';
      tag.paddingLeft = tag.paddingRight = 14;
      tag.paddingTop = tag.paddingBottom = 6;
      tag.cornerRadius = 999;
      tag.fills = paint('yellow');
      tag.appendChild(T('30인 미만 75.7만 명, 외국인 취업자의 68%', { w: 'SemiBold', size: 17, color: 'ink', ls: 0 }));
      put(tag, 0, by - 44);
      tag.x = Math.round((left + right) / 2 - tag.width / 2);
    }
    // 범례와 축 설명
    {
      const cap = T('사업체 종사자 규모별 외국인 취업자 (천 명)', { size: 15, color: 'gray600', ls: 0, name: '축 설명' });
      put(cap, AX0, BASE + 50);
      let lx = AX1;
      // 오른쪽 끝부터 채우므로, 왼쪽에서 읽을 때 2024.5 → 2025.5 순서가 되게 2025.5를 먼저 놓는다
      for (const [label, key] of [['2025.5', 'blue'], ['2024.5', 'blue200']]) {
        const t = T(label, { w: 'Medium', size: 15, color: 'gray600', ls: 0, name: '범례 ' + label });
        lx -= t.width;
        put(t, lx, BASE + 50);
        lx -= 22;
        put(rect('범례 칸 ' + label, 14, 14, key), lx, BASE + 53);
        lx -= 24;
      }
    }

    // ---------- 오른쪽 차트: E-9 체류자 월별 (천 명) ----------
    const E9 = [218.2, 219.1, 220.8, 221.5, 223.4, 225.5, 229.8, 237.3, 245.5, 253.1, 261.8, 268.4, 266.6, 269.9, 277.5, 278.4, 285.7, 292.8, 297.7, 302.1, 305.9, 306.9, 303.1, 310.8, 317.6, 320.6, 325.5, 326.6, 326.0, 326.9, 329.9, 334.4, 334.8, 334.8, 336.9, 337.3, 336.3, 337.5, 338.5, 337.2, 339.8, 341.5, 341.7, 343.0, 342.2, 343.6, 344.2, 344.4, 348.1, 348.2, 347.9, 347.7, 350.1, 349.0, 350.4, 350.4, 349.7, 350.9];
    const BX0 = 1290, BX1 = 1740;
    const yB = (v) => BASE - (v / 400) * 360; // 천 명, 0부터 시작 (40만 = 360px)
    const xB = (i) => BX0 + (i / (E9.length - 1)) * (BX1 - BX0);
    for (const v of [100, 200, 300, 400]) put(rect('격자 E-9', BX1 - BX0 + 40, 1, 'border'), BX0, Math.round(yB(v)));
    put(rect('바닥선 E-9', BX1 - BX0 + 40, 1.5, 'line'), BX0, BASE);
    const last = { x: xB(E9.length - 1), y: yB(E9[E9.length - 1]) };
    const first = { x: xB(0), y: yB(E9[0]) };
    // 마지막 점의 빛 번짐 (3페이지의 노란 원을 따름)
    for (const [r, a] of [[96, 0.18], [62, 0.32], [32, 0.6]]) put(ellipse('빛 번짐', r * 2, 'yellow', a), last.x - r, last.y - r);
    // 면과 선 (좌표 기준점: 첫 점의 x, 마지막 점의 y)
    const ox = BX0, oy = Math.min(...E9.map(yB));
    const pts = E9.map((v, i) => `${(xB(i) - ox).toFixed(1)} ${(yB(v) - oy).toFixed(1)}`);
    const linePath = 'M ' + pts.join(' L ');
    const area = figma.createVector();
    area.name = '면 E-9';
    area.vectorPaths = [{ windingRule: 'NONZERO', data: `${linePath} L ${(BX1 - ox).toFixed(1)} ${(BASE - oy).toFixed(1)} L 0 ${(BASE - oy).toFixed(1)} Z` }];
    area.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[0, 1, 0], [-1, 0, 1]], gradientStops: [
      { position: 0, color: rgba('#0114A7', 0.18) }, { position: 1, color: rgba('#0114A7', 0) },
    ] }];
    area.strokes = [];
    put(area, ox, oy);
    const ln = figma.createVector();
    ln.name = '선 E-9';
    ln.vectorPaths = [{ windingRule: 'NONE', data: linePath }];
    ln.fills = [];
    ln.strokes = paint('blue');
    ln.strokeWeight = 5;
    ln.strokeCap = 'ROUND';
    ln.strokeJoin = 'ROUND';
    put(ln, ox, oy);
    for (const p of [first, last]) {
      const dot = ellipse('점', 18, 'white');
      dot.strokes = paint('blue');
      dot.strokeWeight = 4;
      put(dot, p.x - 9, p.y - 9);
    }
    {
      const a = T('21.8만', { w: 'SemiBold', size: 18, color: 'ink', ls: 0, name: '첫 값' });
      put(a, first.x, first.y - 36);
      const b = T('35.1만', { w: 'Bold', size: 32, color: 'blue', ls: -1, name: '마지막 값' });
      put(b, 0, last.y - 64);
      b.x = Math.round(last.x - b.width / 2);
      const y1 = T('2022.1', { w: 'Medium', size: 16, color: 'gray400', ls: 0, name: '시작 시점' });
      put(y1, BX0, BASE + 14);
      const y2 = T('2026.10', { w: 'Bold', size: 18, color: 'ink', ls: 0, name: '끝 시점' });
      put(y2, 0, BASE + 12);
      y2.x = Math.round(last.x - y2.width / 2);
      const cap = T('E-9 체류자 수 (법무부, 월별)', { size: 15, color: 'gray600', ls: 0, name: '축 설명 E-9' });
      put(cap, BX0, BASE + 50);
    }

    // ---------- 출처, 쪽번호 ----------
    put(T('자료: 국가데이터처 2025 이민자체류실태 및 고용조사(사업체 종사자 규모별 외국인 취업자, 2024.5와 2025.5), 법무부 단순기능인력 체류외국인 현황(공공데이터포털 15100031, 2022.1~2026.10)', {
      size: 12, color: 'gray400', ls: 0, name: '출처',
    }), 162, 1026);
    {
      const idx = figma.getSlideGrid().flat().findIndex((s) => s.id === s5.id) + 1;
      const pn = T(String(idx).padStart(2, '0'), { w: 'Medium', size: 14, color: 'gray400', ls: 0, align: 'RIGHT', name: '쪽번호' });
      put(pn, 0, 1030);
      pn.x = 1880 - pn.width;
    }

    const g5 = figma.group(n5, s5);
    g5.name = G5;
    figma.closePlugin('IR 4페이지 부제와 출처 수정, 바로 뒤에 배경 데이터 장 추가 완료');
  } catch (e) {
    figma.closePlugin('HP 오류: ' + (e && e.message ? e.message : String(e)));
  }
})();
