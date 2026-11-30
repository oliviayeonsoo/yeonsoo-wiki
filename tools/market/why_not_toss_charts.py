"""토스 비교 시각자료 (docs/contest-2bank-why-not-toss.md).

숫자 출처
- 개인사업자 대출 잔액 2026년 6월 말, 토스뱅크 2년 전 값: 뉴스토마토 2026.9.21 (https://newstomato.com/ReadNews.aspx?no=1314096)
- 사업장당 E-9 4.52명: 고용행정통계 2026년 3분기 (286,884명 ÷ 63,422곳)
- 토스 외국인 가입자 46만(2025 상반기): 토스피드 2025.7.1 / 카카오뱅크 외국인 통장 2만 계좌: 노컷뉴스 2026.11.12

실행: python3 tools/market/why_not_toss_charts.py
"""
import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import FancyBboxPatch, Circle

HERE = os.path.dirname(os.path.abspath(__file__))
CH = os.path.join(HERE, 'charts'); os.makedirs(CH, exist_ok=True)
for f_ in font_manager.findSystemFonts(os.path.expanduser('~/.fonts')):
    font_manager.fontManager.addfont(f_)
plt.rcParams.update({'font.family': 'Pretendard', 'axes.unicode_minus': False, 'font.size': 12,
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.edgecolor': '#8C98B8'})
NAVY, N2, MID, PALE, YEL, GRAY = '#0B1F4F', '#3B4E7E', '#8C98B8', '#D9DEEA', '#FFE300', '#B8BCC6'
SRC = '#6d6d6d'

# (8) 인터넷은행 개인사업자 대출 잔액
fig, ax = plt.subplots(figsize=(9, 4.6))
banks = ['카카오뱅크', '케이뱅크', '토스뱅크']
vals = [3.6870, 3.3015, 1.3372]
cols = [NAVY, NAVY, GRAY]
bars = ax.bar(banks, vals, color=cols, width=0.55)
for b, v in zip(bars, vals):
    if v > 2:
        ax.text(b.get_x() + b.get_width() / 2, v + 0.08, f'{v:.2f}조 원', ha='center', fontsize=14, fontweight='bold', color=NAVY)
    else:   # 토스뱅크: 2년 전 점선 상자와 겹치지 않게 막대 안에 쓴다
        ax.text(b.get_x() + b.get_width() / 2, v - 0.25, f'{v:.2f}조 원', ha='center', fontsize=14, fontweight='bold', color='#333')
ax.bar(['토스뱅크'], [1.6345], color='none', edgecolor=GRAY, linestyle='--', linewidth=1.5, width=0.55)
ax.annotate('2년 전 1.63조 원\n(그때는 1위)', xy=(2.28, 1.6345), xytext=(2.45, 2.55), fontsize=11, color='#555',
            arrowprops=dict(arrowstyle='->', color=GRAY))
ax.set_ylim(0, 4.4); ax.set_yticks([]); ax.spines['left'].set_visible(False)
ax.tick_params(axis='x', labelsize=14, length=0)
ax.set_title('사장님 대출은 카카오뱅크와 케이뱅크가 1, 2위', loc='left', fontsize=16, fontweight='bold', color=NAVY, pad=14)
fig.text(0.01, 0.005, '인터넷은행 개인사업자 대출 잔액, 2026년 6월 말. 자료: 뉴스토마토 2026.9.21', fontsize=9.5, color=SRC)
fig.savefig(os.path.join(CH, '8_soho_loan_3banks.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)


# (9) 데려오는 방식: 토스 한 명씩 vs 사장님 한 명이 직원 4.5명
def person(ax, x, y, r, color):
    ax.add_patch(Circle((x, y + r * 1.55), r * 0.62, color=color, zorder=3))
    ax.add_patch(FancyBboxPatch((x - r * 0.85, y - r * 0.6), r * 1.7, r * 1.45, boxstyle=f'round,pad=0,rounding_size={r*0.7}', color=color, zorder=3))

fig, ax = plt.subplots(figsize=(11, 5.2)); ax.set_xlim(0, 22); ax.set_ylim(0, 10); ax.axis('off')
# 왼쪽: 토스
ax.text(0.4, 9.2, '토스', fontsize=17, fontweight='bold', color='#555')
ax.text(0.4, 8.4, '외국인이 한 명씩 직접 찾아와 가입', fontsize=12.5, color='#555')
for i, (x, y) in enumerate([(1.6, 5.6), (4.2, 6.2), (6.8, 5.4), (2.8, 2.8), (5.6, 2.6), (8.4, 3.2)]):
    person(ax, x, y, 0.55, GRAY)
for txt, y in [('광고, 송금 이벤트', 1.2), ('유학생 카드, 대면 라운지', 0.4)]:
    ax.text(0.4, y, txt, fontsize=11, color='#777')
ax.plot([10.6, 10.6], [0.4, 9.4], color=PALE, lw=1.5)
# 오른쪽: 카뱅, 케뱅
ax.text(11.4, 9.2, '카카오뱅크, 케이뱅크 + 페이체크', fontsize=17, fontweight='bold', color=NAVY)
ax.text(11.4, 8.4, '사장님 한 명이 급여를 이체하면 직원이 함께 들어옴', fontsize=12.5, color=NAVY)
person(ax, 13.0, 4.4, 0.95, NAVY)
ax.text(13.0, 2.6, '사장님 1명', ha='center', fontsize=12, color=NAVY, fontweight='bold')
ax.annotate('', xy=(15.6, 4.9), xytext=(14.4, 4.9), arrowprops=dict(arrowstyle='-|>', color=NAVY, lw=2.5, mutation_scale=22))
ax.text(15.0, 5.6, '급여 이체', ha='center', fontsize=10.5, color=NAVY)
for x, y in [(16.7, 6.3), (18.4, 6.3), (20.1, 6.3), (17.55, 3.7), (19.25, 3.7)]:
    person(ax, x, y, 0.6, N2)
ax.add_patch(FancyBboxPatch((16.0, 1.55), 4.9, 1.05, boxstyle='round,pad=0.1,rounding_size=0.4', color=YEL, zorder=2))
ax.text(18.45, 2.05, '외국인 직원 평균 4.52명', ha='center', va='center', fontsize=13, fontweight='bold', color=NAVY, zorder=4)
ax.text(18.45, 0.55, '매달 월급날마다 반복', ha='center', fontsize=11.5, color=NAVY)
fig.text(0.01, 0.0, '사업장당 E-9 근로자 = 286,884명 ÷ 63,422곳 (고용행정통계 2026년 3분기)', fontsize=9.5, color=SRC)
fig.savefig(os.path.join(CH, '9_acquisition_path.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)

# (10) 토스 vs 카카오뱅크, 케이뱅크 비교표
rows = [
    ('외국인을 데려오는 방법', '외국인이 한 명씩 직접 가입', '사장님 1명이 이체하면\n직원 평균 4.52명이 함께'),
    ('사장님 고객', '사업자 통장 2026년 1월 출시\n사장님 대출 3위, 2년 새 감소', '사장님 대출 1, 2위\n카카오뱅크 사업자 170만'),
    ('급여가 시작되는 곳', '명세서 숫자를 사장님이 직접 입력\n(2021 출시, 이후 확대 소식 없음)', '케이뱅크: KT 사장이지 근태로 계산\n카카오뱅크: 이체가 곧 명세서'),
    ('외국인 대출', '무담보 대출 안 함 (2022 발표)', '카카오뱅크: 외국인 신용평가 과제\n케이뱅크: 비금융정보 신용평가 운영'),
    ('송금', '50개국, 0원 이벤트 (2026년 말까지)', '월급이 들어오는 화면에서 바로 권함'),
]
fig, ax = plt.subplots(figsize=(12, 6.4)); ax.set_xlim(0, 12); ax.set_ylim(0, len(rows) + 1.2); ax.axis('off')
X0, X1, X2 = 0.2, 3.2, 7.6
H = len(rows) + 0.6
ax.text(X1 + 0.1, H, '토스', fontsize=15, fontweight='bold', color='#555', va='center')
ax.add_patch(FancyBboxPatch((X2 - 0.1, H - 0.38), 4.3, 0.76, boxstyle='round,pad=0.02,rounding_size=0.2', color=NAVY))
ax.text(X2 + 0.1, H, '카카오뱅크, 케이뱅크 + 페이체크', fontsize=15, fontweight='bold', color='white', va='center')
for i, (k, t, us) in enumerate(rows):
    y = len(rows) - i - 0.4
    if i % 2 == 0:
        ax.add_patch(plt.Rectangle((0, y - 0.48), 12, 0.96, color='#F4F6FA', zorder=0))
    ax.text(X0, y, k, fontsize=12.5, fontweight='bold', color=NAVY, va='center')
    ax.text(X1 + 0.1, y, t, fontsize=11.5, color='#666', va='center', linespacing=1.4)
    ax.text(X2 + 0.1, y, us, fontsize=11.5, color=NAVY, va='center', linespacing=1.4, fontweight='semibold')
fig.text(0.01, 0.02, '자료: 토스피드, MTN, 더팩트, 뉴스토마토, 이코노미스트, 시대일보, 허프포스트코리아, 전자신문 (출처 링크는 문서 「토스보다 확실한 우리의 차별점」)', fontsize=9.5, color=SRC)
fig.savefig(os.path.join(CH, '10_toss_vs_us_table.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)
print('ok')
