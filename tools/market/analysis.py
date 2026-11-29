"""페이체크 시장 규모 분석: 원자료(data/raw, data/survey_2025_tables.csv) → 가공 표(data/processed) + 차트(charts).

실행: python3 tools/market/analysis.py   (matplotlib, Pretendard 폰트 필요)
전처리 규칙은 README.md에 같은 순서로 적어 두었다.
"""
import csv, io, os, re, zipfile
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, 'data', 'raw')
OUT = os.path.join(HERE, 'data', 'processed')
CH = os.path.join(HERE, 'charts')
os.makedirs(OUT, exist_ok=True); os.makedirs(CH, exist_ok=True)


def read_cp949(path):
    return list(csv.reader(io.StringIO(open(path, 'rb').read().decode('cp949'))))


def write(name, header, rows):
    with open(os.path.join(OUT, name), 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)


# ---------- 1. 조사 표 (PDF에서 옮겨 적은 값) ----------
S = defaultdict(dict)
for r in csv.DictReader(open(os.path.join(HERE, 'data', 'survey_2025_tables.csv'), encoding='utf-8')):
    S[r['table']][(r['row'], r['col'])] = r['value']
num = lambda t, row, col: float(S[t][(row, col)])

VISAS = ['비전문취업(E-9)', '방문취업(H-2)', '전문인력(E-1~7)', '유학생(D-2·D-4-1·D-4-7)', '재외동포(F-4)', '영주(F-5)', '결혼이민(F-6)', '기타']
LAYER = {'비전문취업(E-9)': '핵심', '방문취업(H-2)': '확장', '전문인력(E-1~7)': '확장', '유학생(D-2·D-4-1·D-4-7)': '확장',
         '결혼이민(F-6)': '확장', '기타': '확장', '재외동포(F-4)': '낮음', '영주(F-5)': '낮음'}
emp_total = num('employed_total', '외국인', '2025.5'); wage_total = num('wage_workers', '외국인', '2025.5')
wage_ratio = wage_total / emp_total            # 0.944: 체류자격별 임금근로자 수가 공표되지 않아 전체 비율을 적용
demand = []
for v in VISAS:
    e = num('employed_by_visa', v, '2025.5'); e0 = num('employed_by_visa', v, '2024.5')
    good, mid, bad = [float(x) for x in S['korean_read'][(v, '잘함/보통/못함')].split('/')]
    w = e if v.startswith('비전문') else e * wage_ratio   # E-9는 사실상 전원 임금근로자
    demand.append(dict(visa=v, layer=LAYER[v], employed=e, growth=(e / e0 - 1) * 100, wage=w,
                       good=good, mid=mid, bad=bad, need=w * (100 - good) / 100, need_strict=w * bad / 100))
write('demand_by_visa.csv',
      ['체류자격', '구분', '취업자_2025.5_천명', '전년대비_%', '임금근로자_추정_천명', '읽기_잘함_%', '읽기_보통_%', '읽기_못함_%', '수요층_잘함아님_천명', '수요층_못함만_천명'],
      [[d['visa'], d['layer'], d['employed'], round(d['growth'], 1), round(d['wage'], 1), d['good'], d['mid'], d['bad'], round(d['need'], 1), round(d['need_strict'], 1)] for d in demand])
layers = defaultdict(lambda: [0, 0, 0])
for d in demand:
    L = layers[d['layer']]; L[0] += d['wage']; L[1] += d['need']; L[2] += d['need_strict']
write('demand_by_layer.csv', ['구분', '임금근로자_천명', '수요층_잘함아님_천명', '수요층_못함만_천명'],
      [[k, round(v[0]), round(v[1]), round(v[2])] for k, v in layers.items()])

sizes = ['4명 이하', '5~9명', '10~29명', '30~49명', '50~299명', '300명 이상']
size_rows = [[s, num('employed_by_size', s, '2024.5'), num('employed_by_size', s, '2025.5')] for s in sizes]
write('employed_by_firm_size.csv', ['종사자규모', '2024.5_천명', '2025.5_천명', '증감률_%', '2025_구성비_%'],
      [[s, a, b, round((b / a - 1) * 100, 1), round(b / emp_total * 100, 1)] for s, a, b in size_rows])

# 급여, 송금 총액 (구간 대표값; 상단 구간은 낮게 잡음)
WAGE_REP = {'100만 원 미만': 70, '100~200만 원': 150, '200~300만 원': 250, '300만 원 이상': 350}
payroll_m = sum(num('wage_by_level', k, '2025.5') * 1000 * v * 1e4 for k, v in WAGE_REP.items())
REMIT_REP = {'100만 원 미만': 50, '100~200만 원': 150, '200~300만 원': 250, '300~500만 원': 400, '500~1000만 원': 750,
             '1000~1500만 원': 1250, '1500~2000만 원': 1750, '2000만 원 이상': 2000}
remit_mean = sum(num('remit_amount', k, '2025.5') / 100 * v * 1e4 for k, v in REMIT_REP.items())
remitters = num('remit', '15세 이상 외국인', '2025.5') * 1000 * num('remit', '송금함', '2025.5') / 100
remit_total = remitters * remit_mean

# ---------- 2. 행정자료 ----------
stay = read_cp949(os.path.join(RAW, 'moj_stay_by_visa_monthly_15100016.csv'))[1:]
stay_by = defaultdict(dict)
for y, m, k, v in stay:
    stay_by[k][f'{y}-{m}'] = int(v)
latest = max(stay_by['E9(비전문취업)'])
write('stay_by_visa_latest.csv', ['체류자격', f'{latest}_명', '1년전_명', '증감률_%'],
      sorted([[k, d.get(latest, 0), d.get(f'{int(latest[:4]) - 1}{latest[4:]}', 0),
               round((d.get(latest, 0) / d[f'{int(latest[:4]) - 1}{latest[4:]}'] - 1) * 100, 1) if d.get(f'{int(latest[:4]) - 1}{latest[4:]}') else '']
              for k, d in stay_by.items()], key=lambda r: -r[1]))
low = read_cp949(os.path.join(RAW, 'moj_lowskill_visa_monthly_15100031.csv'))[1:]
e9_stay = sorted((f'{y}-{m}', int(v)) for y, m, k, v in low if k == '비전문취업E9')   # 2022.1~ 월별 E-9 체류자

z = zipfile.ZipFile(os.path.join(RAW, 'moel_e9_working_2023_2025_15143177.zip'))
tot = None
for n in z.namelist():
    rows = list(csv.reader(io.StringIO(z.read(n).decode('cp949', 'ignore'))))
    tot = dict(zip(rows[0], [int(x) for x in rows[-1]]))   # 마지막 행 = 합계 (지역별, 국가별 파일 모두 같은 값)
e9_work = {int(k): v for k, v in tot.items()}
write('e9_trend.csv', ['시점', 'E9_체류자_법무부', 'E9_근무자_고용노동부'],
      [[k, v, e9_work.get(int(k[:4]), '') if k.endswith('-12') else ''] for k, v in e9_stay])


def eis_numbers(path):
    t = open(path, encoding='utf-8').read()
    labels = re.findall(r'^11차_(\S+)$', t, re.M)
    nums = [int(x.replace(',', '')) for x in re.findall(r'^([\d,]+)\t', t, re.M)]
    return labels, nums, t


lab, _, t = eis_numbers(os.path.join(RAW, 'eis_eps_sites_by_industry_2026Q3.txt'))
vals = [[int(x.replace(',', '')) for x in line.split('\t')] for line in re.findall(r'^([\d,]+\t[\d,]+\t[\d,]+\t[\d,]+)$', t, re.M)]
sites_ind = list(zip(lab + ['합계'], vals))
write('eps_sites_by_industry_2026Q3.csv', ['업종', '사업장_전체', '일반고용허가', '특례고용허가', '일반+특례'],
      [[k] + v for k, v in sites_ind])
eps_sites = dict(sites_ind)['합계'][0]

# ---------- 3. 교차검증 ----------
cc = list(csv.DictReader(open(os.path.join(HERE, 'data', 'crosscheck_sources.csv'), encoding='utf-8')))
g = {(r['metric'], r['source'][:6]): float(r['value']) for r in cc}
nts_payroll = 611e3 * 3278e4
cross = [
    ['외국인 임금근로자', '조사 104.7만 명 (2025.5)', '국세청 연말정산 61.1만 명 (2023 귀속), 고용보험 45.9만 명 (2025.12)',
     '행정자료는 일용·미신고·가입 의무 없는 사람이 빠져 작다. 하한 61만, 조사 105만', '범위로 쓴다'],
    ['외국인 급여 총액', f'{payroll_m * 12 / 1e12:.1f}조 원/년 (조사, 구간 대표값)', f'{nts_payroll / 1e12:.1f}조 원/년 (국세청 61.1만 명 × 평균 3,278만 원)',
     '국세청은 2023년, 일용 제외. 2년 증가분과 일용직을 더하면 조사값에 가까워진다', '보수적으로 20조 원을 쓴다'],
    ['1인 평균 월급', f'{payroll_m / (wage_total * 1000) / 1e4:.0f}만 원 (조사)', '273만 원 (국세청 3,278만 원 ÷ 12)', '거의 같다', '일치'],
    ['외국인 해외송금', f'{remit_total / 1e12:.1f}조 원/년 (조사, 전체 외국인, 모든 경로)', '4.8조 원 (한국은행, 2025, 외국인 근로자 은행 경유분)',
     '조사는 비근로자와 비은행 송금업체를 포함한다. 은행 경유는 그 절반 정도', '은행 경유 4.8조를 쓰고, 나머지는 은행 밖 시장으로 본다'],
    ['E-9 근로자', '조사 32.1만 명 (2025.5)', f'법무부 체류 {stay_by["E9(비전문취업)"]["2025-05"] / 1e4:.1f}만 (2025.5), 고용노동부 근무 {e9_work[2025] / 1e4:.1f}만 (2025.12)',
     '조사값이 두 행정자료 사이에 있다', '일치'],
    ['고용허가제 사업장', '65,913곳 (e-나라지표, 2025.12)', f'{eps_sites:,}곳 (고용행정통계, 2026.3분기)', 'H-2 감소로 소폭 줄었다', f'최신 {eps_sites:,}곳을 쓴다'],
    ['사업장당 E-9', f'{e9_work[2025] / 65913:.1f}명 (2025.12)', f'{286884 / eps_sites:.1f}명 (2026.3분기)', '거의 같다', '일치'],
    ['한국어 명세서 이해', 'E-9 한국어 읽기 잘함 20.8% (조사)', '팀 스티커 설문: 한국어 명세서로 공제 이유를 안다 24% (38명 중 9명)', '측정 방식은 다르지만 방향이 같다', '일치 (표본 작음)'],
]
write('crosscheck.csv', ['지표', '우리 계산', '독립 출처', '차이 설명', '판정'], cross)
summary = dict(wage_total=wage_total, need=sum(d['need'] for d in demand), need_strict=sum(d['need_strict'] for d in demand),
               payroll_year=payroll_m * 12, nts_payroll=nts_payroll, remit_total=remit_total, remit_mean=remit_mean,
               eps_sites=eps_sites, layers={k: [round(x) for x in v] for k, v in layers.items()})
write('summary.csv', ['항목', '값'], [[k, v] for k, v in summary.items()])

# ---------- 4. 차트 ----------
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
for f in font_manager.findSystemFonts(os.path.expanduser('~/.fonts')):
    font_manager.fontManager.addfont(f)
plt.rcParams.update({'font.family': 'Pretendard', 'axes.unicode_minus': False, 'font.size': 11,
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.edgecolor': '#8C98B8'})
NAVY, MID, PALE, LINE, YEL, INK = '#0B1F4F', '#8C98B8', '#D9DEEA', '#3B4E7E', '#FFE300', '#1E1E1E'


def save(fig, name):
    fig.savefig(os.path.join(CH, name), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)


# (1) 체류자격별 한국어 읽기 수준 × 임금근로자 수
ds = sorted(demand, key=lambda d: d['need'])
fig, ax = plt.subplots(figsize=(9, 5))
y = range(len(ds))
bad = [d['wage'] * d['bad'] / 100 for d in ds]; mid = [d['wage'] * d['mid'] / 100 for d in ds]; good = [d['wage'] * d['good'] / 100 for d in ds]
ax.barh(y, bad, color=NAVY, label='읽기 못함')
ax.barh(y, mid, left=bad, color=MID, label='보통')
ax.barh(y, good, left=[a + b for a, b in zip(bad, mid)], color=PALE, label='잘함')
for i, d in enumerate(ds):
    ax.text(d['wage'] + 4, i, f"{d['need']:.0f}천 명 ({100 - d['good']:.0f}%)", va='center', fontsize=10, color=INK)
ax.set_yticks(list(y)); ax.set_yticklabels([d['visa'] for d in ds])
ax.set_xlabel('임금근로자 수 (천 명, 2025.5)'); ax.set_xlim(0, 400)
ax.legend(loc='lower right', frameon=False, ncol=3)
ax.set_title(f"한국어 명세서를 잘 읽지 못하는 외국인 임금근로자 약 {summary['need'] / 10:.0f}만 명", loc='left', fontsize=14, fontweight='bold', color=NAVY)
fig.text(0.01, -0.02, '오른쪽 숫자 = 한국어 읽기 "잘함"이 아닌 사람(보통 + 못함)과 그 비율. 자료: 2025 이민자체류실태및고용조사(국가데이터처·법무부)', fontsize=9, color='#6d6d6d')
save(fig, '1_demand_by_visa.png')

# (2) E-9 추이
fig, ax = plt.subplots(figsize=(9, 4.2))
xs = [k for k, _ in e9_stay]; ax.plot(range(len(xs)), [v / 1e4 for _, v in e9_stay], color=NAVY, lw=2.4, label='E-9 체류자 (법무부, 월별)')
wk = [(xs.index(f'{yy}-12'), v / 1e4) for yy, v in e9_work.items() if f'{yy}-12' in xs]
ax.plot([a for a, _ in wk], [b for _, b in wk], 'o--', color=MID, lw=1.6, label='E-9 근무자 (고용노동부, 연말)')
ax.annotate(f'{e9_stay[0][1] / 1e4:.1f}만', (0, e9_stay[0][1] / 1e4), textcoords='offset points', xytext=(0, 8), fontsize=10, color=NAVY)
ax.annotate(f'{e9_stay[-1][1] / 1e4:.1f}만', (len(xs) - 1, e9_stay[-1][1] / 1e4), textcoords='offset points', xytext=(-10, 8), fontsize=11, color=NAVY, fontweight='bold')
ticks = [i for i, k in enumerate(xs) if k.endswith('-01')]
ax.set_xticks(ticks); ax.set_xticklabels([xs[i][:4] for i in ticks]); ax.set_ylabel('만 명'); ax.set_ylim(15, 40); fig.text(0.01, -0.03, '자료: 법무부 단순기능인력 체류외국인 현황(공공데이터포털 15100031), 고용노동부 외국인근로자(E9) 근무현황(15143177)', fontsize=9, color='#6d6d6d')
ax.legend(frameon=False, loc='lower right')
ax.set_title(f"E-9 근로자, {xs[0][:4]}년 초 {e9_stay[0][1] / 1e4:.1f}만 → {latest[:4]}년 {int(latest[5:])}월 {e9_stay[-1][1] / 1e4:.1f}만 명", loc='left', fontsize=14, fontweight='bold', color=NAVY)
save(fig, '2_e9_trend.png')

# (3) 종사자 규모별 외국인 취업자
fig, ax = plt.subplots(figsize=(9, 4.4))
x = range(len(size_rows))
ax.bar([i - 0.2 for i in x], [a for _, a, _ in size_rows], width=0.4, color=PALE, label='2024.5')
ax.bar([i + 0.2 for i in x], [b for _, _, b in size_rows], width=0.4, color=[NAVY if i < 3 else MID for i in x], label='2025.5')
for i, (_, a, b) in enumerate(size_rows):
    ax.text(i + 0.2, b + 5, f'{(b / a - 1) * 100:+.0f}%', ha='center', fontsize=10, color=NAVY if i < 3 else '#6d6d6d', fontweight='bold' if i < 2 else 'normal')
ax.set_xticks(list(x)); ax.set_xticklabels(sizes); ax.set_ylabel('외국인 취업자 (천 명)')
ax.legend(frameon=False)
small = sum(b for _, _, b in size_rows[:3]) / emp_total * 100
fig.text(0.01, -0.03, '자료: 2025 이민자체류실태및고용조사, 사업체 종사자 규모별 취업자', fontsize=9, color='#6d6d6d'); ax.set_title(f'외국인 취업자의 {small:.0f}%가 30인 미만 사업장에서 일하고, 작은 곳일수록 빨리 늘었다', loc='left', fontsize=14, fontweight='bold', color=NAVY)
save(fig, '3_firm_size.png')

# (4) 고용허가제 사업장 업종
si = [(k, v[0]) for k, v in sites_ind if k != '합계']
si.sort(key=lambda kv: kv[1])
fig, ax = plt.subplots(figsize=(9, 3.8))
ax.barh([k for k, _ in si], [v for _, v in si], color=[NAVY if k in ('제조업',) else MID for k, _ in si])
for i, (k, v) in enumerate(si):
    ax.text(v + 400, i, f'{v:,}곳 ({v / eps_sites * 100:.0f}%)', va='center', fontsize=10)
ax.set_xlim(0, 52000); ax.set_xlabel('사업장 수 (2026년 3분기)'); fig.text(0.01, -0.04, '자료: 고용행정통계(고용24) 외국인고용 사업장현황', fontsize=9, color='#6d6d6d')
ax.set_title(f'고용허가제(E-9·H-2) 고용 사업장 {eps_sites:,}곳, 3곳 중 2곳이 제조업', loc='left', fontsize=14, fontweight='bold', color=NAVY)
save(fig, '4_eps_sites_by_industry.png')

# (5) 교차검증: 같은 지표, 다른 출처
items = [('외국인 임금근로자 (만 명)', [('고용보험 가입', 45.9), ('국세청 연말정산', 61.1), ('이민자 조사', 104.7)]),
         ('외국인 급여 총액 (조 원/년)', [('국세청 기준', nts_payroll / 1e12), ('이민자 조사 기준', payroll_m * 12 / 1e12)]),
         ('해외송금 (조 원/년)', [('한국은행, 은행 경유', 4.82), ('이민자 조사, 모든 경로', remit_total / 1e12)])]
fig, axes = plt.subplots(1, 3, figsize=(12, 3.6))
for ax, (title, pts) in zip(axes, items):
    ax.barh([p for p, _ in pts], [v for _, v in pts], color=[MID] * (len(pts) - 1) + [NAVY])
    for i, (_, v) in enumerate(pts):
        ax.text(v * 1.02, i, f'{v:.1f}', va='center', fontsize=10)
    ax.set_title(title, loc='left', fontsize=11, fontweight='bold', color=NAVY); ax.set_xlim(0, max(v for _, v in pts) * 1.3)
fig.suptitle('같은 지표를 다른 기관 자료로 맞춰 본 결과: 행정자료가 하한, 조사가 상한', x=0.01, ha='left', fontsize=14, fontweight='bold', color=NAVY)
fig.tight_layout(); fig.text(0.01, -0.04, '자료: 이민자체류실태및고용조사(2025.5), 국세청 국세통계(2023 귀속), 고용노동부 고용보험(2025.12), 한국은행(2025)', fontsize=9, color='#6d6d6d')
save(fig, '5_crosscheck.png')

print({k: (round(v / 1e12, 2) if isinstance(v, float) and v > 1e9 else v) for k, v in summary.items()})
