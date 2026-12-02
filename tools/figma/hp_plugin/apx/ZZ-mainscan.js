// 읽기 전용: 본편 장 목록, 제목, 부제, 쪽번호, 배경. 설문, 인터뷰 장은 그림도 뽑는다
const flat = figma.getSlideGrid().flat();
const ci = flat.findIndex((s) => s.id === '4018:41');
const vis = (n) => { let p = n; while (p && p.type !== 'SLIDE') { if (!p.visible) return false; p = p.parent; } return true; };
const hex = (f) => f && f[0] && f[0].type === 'SOLID' ? '#' + ['r', 'g', 'b'].map((k) => Math.round(f[0].color[k] * 255).toString(16).padStart(2, '0')).join('') : (f && f[0] ? f[0].type : '-');
out.main = [];
let k = 0;
for (let i = 0; i <= ci; i++) {
  const s = flat[i];
  const ts = s.findAll((n) => n.type === 'TEXT').filter(vis);
  const big = ts.filter((t) => typeof t.fontSize === 'number' && t.fontSize >= 20).sort((a, b) => a.absoluteTransform[1][2] - b.absoluteTransform[1][2]).slice(0, 3)
    .map((t) => ({ c: t.characters.slice(0, 50), x: Math.round(t.absoluteTransform[0][2] - s.absoluteTransform[0][2]), y: Math.round(t.absoluteTransform[1][2] - s.absoluteTransform[1][2]), w: Math.round(t.width), sz: t.fontSize, f: t.fontName && t.fontName.style ? t.fontName.family + ' ' + t.fontName.style : 'mixed', col: hex(t.fills), al: t.textAlignHorizontal, lh: t.lineHeight && t.lineHeight.value }));
  const pn = ts.filter((t) => /^\d{2}$/.test(t.characters.trim()) && t.fontSize === 14).map((t) => t.characters);
  if (!s.isSkippedSlide) k++;
  out.main.push({ i: i + 1, vis: s.isSkippedSlide ? '*' : k, id: s.id, bg: hex(s.fills), pn, big });
  const all = ts.map((t) => t.characters).join(' ');
  if (/설문|인터뷰|현장|응답/.test(all)) await png(s, 'main_' + String(i + 1).padStart(2, '0') + '_' + s.id.replace(':', '-'), 0.5);
}
