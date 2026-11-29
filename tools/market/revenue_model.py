"""페이체크 은행 수익과 비용 추산.

원칙
- 모든 입력값은 data/unit_economics_inputs.csv에 출처와 함께 있다. 이 파일 밖의 숫자는 쓰지 않는다.
- 도입률처럼 아무도 미리 알 수 없는 값은 짐작해서 넣지 않는다. 대신
  (1) 사업장 1곳, 외국인 직원 1명당 은행 수익을 출처 있는 숫자로만 계산하고,
  (2) 비용을 정부 대가산정 기준과 공개 단가로 계산한 뒤,
  (3) "몇 곳이 쓰면 손익분기인가"를 역산해 시장 크기(고용허가제 63,422곳)와 비교한다.
  (4) 참고로 카카오뱅크의 현재 개인사업자 점유율과 팀 인터뷰 사용 의향을 곱한 '근거 기반 시나리오'를 함께 낸다.
- 수익은 확인되는 것만 넣는다. 사업자 계좌 전체 예치금, 카드, 외국인 직원의 신규 고객 가치는 공개 수치가 없어 넣지 않는다.

실행: python3 tools/market/revenue_model.py
"""
import csv, os, json

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'data', 'processed'); CH = os.path.join(HERE, 'charts')
os.makedirs(OUT, exist_ok=True); os.makedirs(CH, exist_ok=True)
I = {r['key']: r for r in csv.DictReader(open(os.path.join(HERE, 'data', 'unit_economics_inputs.csv'), encoding='utf-8'))}
v = lambda k: float(I[k]['value'])

MAN = 1e4  # 만 원

# ---------------- 1. 기본 단위 ----------------
wage = v('wage_month') * MAN                     # 외국인 근로자 1인 월급 (국세청)
turn = v('dd_turnover')                          # 요구불예금 회전율 (회/월)
per_site = v('eps_workers') / v('eps_sites')     # 고용허가제 사업장당 E-9 근로자 수
remit_per_worker = v('bok_remit_bank') * 1e8 / (v('wage_workers') * MAN)   # 은행 경유 송금 ÷ 외국인 임금근로자
remitters = v('remit_share') / 100
freq_per_remitter = (v('remit_12plus') * 12 + v('remit_1to11') * 6) / v('remit_share')   # 12회 이상은 12회, 1~11회는 6회로 (하한, 중간값)
tx_per_worker = remitters * freq_per_remitter
fx_net = v('fx_spread') / 100 * (1 - v('fx_discount') / 100)                # 우대 후 은행에 남는 스프레드
kakao_loan_per_customer = v('kakao_soho_loan') * 1e8 / (v('kakao_soho_customers') * MAN)
e9_wage = (v('e9_wage_100_200') * 150 + v('e9_wage_200_300') * 250 + v('e9_wage_300p') * 350) / 100 * MAN
e9_remit_year = e9_wage * 12 * v('e9_remit_income_share') / 100

BANKS = {'카카오뱅크': dict(nim=v('nim_kakao') / 100, fee=v('fee_kakao')),
         '케이뱅크': dict(nim=v('nim_kbank') / 100, fee=v('fee_kbank'))}
MSG = dict(low=6.5, high=13.0)  # 알림톡 원/건, 직원 1인당 월 1건(급여일 명세서)


def unit_revenue(bank, remit_year=None):
    b = BANKS[bank]; ry = remit_per_worker if remit_year is None else remit_year
    worker = dict(
        deposit=wage / turn * b['nim'],                  # 급여 통장 평잔 = 월급 ÷ 회전율, × NIM
        fx=ry * fx_net,                                  # 송금액 × 우대 후 스프레드
        fee=tx_per_worker * b['fee'],                    # 송금 건수 × 건당 수수료
        msg=-12 * MSG['high'],                           # 알림톡 비용 (비싼 쪽)
    )
    site = dict(
        payroll_float=per_site * wage / turn * b['nim'], # 사업자 급여 계좌: 외국인 급여분만, 평잔 = 급여 ÷ 회전율
        loan=kakao_loan_per_customer * b['nim'],         # 신규 사업자 고객 1곳의 평균 대출 잔액 × NIM
    )
    return worker, site


# ---------------- 2. 비용: 기능점수(간이법) ----------------
W = dict(ILF=7.5, EIF=5.4, EI=4.0, EO=5.2, EQ=3.9)
FUNCS = [  # PoC와 덱 11~15쪽의 기능을 그대로 센 목록
    ('ILF', '외국인 직원 정보 (국적, 언어, 급여 계좌, E-9 여부)'), ('ILF', '공제 템플릿 (숙식비 서면 동의 금액, 4대보험)'),
    ('ILF', '서면 동의서 파일'), ('ILF', '급여 이체 묶음과 지급 확인 결과'), ('ILF', '발행 명세서'),
    ('ILF', '교부 기록 (발송, 열람, 대조)'), ('ILF', '직원 문의 메시지'), ('ILF', '공제 설명 표준 문장 (언어별)'),
    ('EIF', '계좌이체 시스템 (이체 내역, 지급 확인)'), ('EIF', '근태 데이터 (케이뱅크: 사장이지)'), ('EIF', '최저임금 기준값'),
    ('EIF', '카카오 알림톡 발송 결과'), ('EIF', '고객 본인인증 정보'),
    ('EI', '직원 등록'), ('EI', '직원 수정'), ('EI', '직원 삭제'), ('EI', '공제 템플릿 등록'), ('EI', '공제 템플릿 수정'),
    ('EI', '서면 동의서 업로드'), ('EI', '급여 이체 확정 (명세서 생성)'), ('EI', '점검 알림 확인 후 금액 수정'),
    ('EI', '직원 개인정보 동의'), ('EI', '직원 문의 작성'), ('EI', '직원 언어 선택'), ('EI', '직원 입금 대조 확인'),
    ('EO', '이체 전 점검 (최저임금, 숙식비 한도 계산)'), ('EO', '명세서 생성 (법정 기재사항 계산)'), ('EO', '모국어 명세서 화면'),
    ('EO', '알림톡 발송'), ('EO', '교부 기록 증빙 PDF'), ('EO', '직원별 6개월 명세서 묶음 PDF'),
    ('EO', '급여일 잔액 부족 알림, 운전자금 안내'), ('EO', '문의 메시지 한국어 변환'),
    ('EQ', '직원 목록 조회'), ('EQ', '명세서 조회 (사장님)'), ('EQ', '명세서 조회 (직원)'), ('EQ', '교부 기록 조회'),
    ('EQ', '열람 이력 조회'), ('EQ', '급여 기록 조회'), ('EQ', '문의 조회'),
]
fp = sum(W[t] for t, _ in FUNCS)
dev_cost_base = fp * v('fp_unit_price')
dev_cost = dev_cost_base * (1 + v('profit_cap') / 100)          # 이윤 상한까지 붙인 값 (비싼 쪽)
maint = dict(low=dev_cost * 0.10, high=dev_cost * 0.15)          # 연 유지관리 요율 10~15% (대가산정 가이드)
fixed_year = maint                                               # 매년 드는 고정비 = 유지관리비. 구축비는 회수 기간으로 따로 본다

# ---------------- 3. 확실성 단계별 수익, 손익분기, 시나리오 ----------------
# A: 기능을 쓰면 반드시 생김 = 사업자 급여 계좌 예치 (급여가 이 은행에서 나가야 기능을 쓸 수 있음)
# B: A + 새로 온 사업자 고객의 평균 대출 (카카오뱅크 사업자 1곳 평균 대출 잔액)
# C: B + 외국인 직원이 급여 통장과 해외송금을 이 은행으로 옮김
rows, summary = [], {}
for bank in BANKS:
    w, s_ = unit_revenue(bank)
    w_e9, _ = unit_revenue(bank, remit_year=e9_remit_year)
    per_worker = sum(w.values()); per_worker_e9 = sum(w_e9.values())
    msg_site = per_site * 12 * MSG['high']                    # 명세서 알림톡은 기능을 쓰면 늘 나간다 (직원 1인 월 1건, 비싼 단가)
    tiers = dict(A=s_['payroll_float'] - msg_site, B=s_['payroll_float'] - msg_site + s_['loan'],
                 C=s_['payroll_float'] + s_['loan'] + per_site * per_worker,          # per_worker에 알림톡 비용이 이미 빠져 있다
                 C_e9=s_['payroll_float'] + s_['loan'] + per_site * per_worker_e9)
    be = {t: {c: fixed_year[c] / tiers[t] for c in fixed_year} for t in tiers}
    be_dev10 = {t: fixed_year['high'] * 10 / tiers[t] for t in tiers}     # 구축비와 유지관리비가 10배여도
    summary[bank] = dict(worker=w, site=s_, per_worker=per_worker, per_worker_e9=per_worker_e9, tiers=tiers, breakeven=be, breakeven_x10=be_dev10)
    for k, val in w.items():
        rows.append([bank, '직원 1명', k, round(val)])
    for k, val in s_.items():
        rows.append([bank, '사업장 1곳', k, round(val)])

# 근거 기반 시나리오 (카카오뱅크만: 사업자 고객 수가 공개된 은행)
indiv_2025 = v('biz_operators_2025') * MAN * v('indiv_share_2023') / 100
kakao_share = v('kakao_soho_customers') * MAN / indiv_2025
intent = 9 / 13
scen_sites = v('eps_sites') * kakao_share * intent
k = summary['카카오뱅크']
scen = dict(kakao_share=kakao_share, intent=intent, sites=scen_sites, workers=scen_sites * per_site)
for t, val in k['tiers'].items():
    rev = scen_sites * val
    scen[f'revenue_{t}'] = rev
    scen[f'profit_{t}'] = rev - fixed_year['high']
    scen[f'payback_years_{t}'] = dev_cost / scen[f'profit_{t}'] if scen[f'profit_{t}'] > 0 else float('inf')

LABEL = dict(deposit='급여 통장 예치 이자', fx='송금 환전 스프레드', fee='송금 수수료', msg='알림톡 비용',
             payroll_float='사업자 급여 계좌 예치 이자', loan='사업자 대출 이자')
with open(os.path.join(OUT, 'unit_revenue.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f); wr.writerow(['은행', '단위', '항목', '연 수익(원)'])
    for b, u, key, val in rows:
        wr.writerow([b, u, LABEL[key], val])
with open(os.path.join(OUT, 'fp_count.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f); wr.writerow(['유형', '기능', '가중치(FP)'])
    for t, n in FUNCS:
        wr.writerow([t, n, W[t]])
    wr.writerow(['합계', f'{len(FUNCS)}개 기능', round(fp, 1)])
with open(os.path.join(OUT, 'breakeven.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f)
    wr.writerow(['은행', '단계', '설명', '사업장 1곳 연수익(원)', '손익분기 사업장(유지관리 10%)', '손익분기 사업장(유지관리 15%)', '고용허가제 사업장 대비 %(15%)', '비용 10배일 때 손익분기'])
    DESC = dict(A='급여 계좌 예치만 (반드시 생김)', B='+ 새 사업자 고객의 평균 대출', C='+ 직원 급여 통장과 해외송금 이동', C_e9='C와 같되 송금액을 E-9 기준으로')
    for b, s_ in summary.items():
        for t in ['A', 'B', 'C', 'C_e9']:
            wr.writerow([b, t, DESC[t], round(s_['tiers'][t]), round(s_['breakeven'][t]['low']), round(s_['breakeven'][t]['high']),
                         round(s_['breakeven'][t]['high'] / v('eps_sites') * 100, 2), round(s_['breakeven_x10'][t])])

result = dict(per_site=per_site, tiers_note='A: 급여 계좌 예치, B: +대출, C: +직원 송금, 급여 통장', remit_per_worker=remit_per_worker, tx_per_worker=tx_per_worker, freq_per_remitter=freq_per_remitter,
              fx_net=fx_net, kakao_loan_per_customer=kakao_loan_per_customer, e9_wage=e9_wage, e9_remit_year=e9_remit_year,
              fp=fp, n_funcs=len(FUNCS), dev_cost_base=dev_cost_base, dev_cost=dev_cost, maint=maint,
              summary=summary, scenario=scen, indiv_2025=indiv_2025)
json.dump(result, open(os.path.join(OUT, 'revenue_model.json'), 'w'), ensure_ascii=False, indent=1, default=float)

# ---------------- 4. 차트 ----------------
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
for f_ in font_manager.findSystemFonts(os.path.expanduser('~/.fonts')):
    font_manager.fontManager.addfont(f_)
plt.rcParams.update({'font.family': 'Pretendard', 'axes.unicode_minus': False, 'font.size': 11,
                     'axes.spines.top': False, 'axes.spines.right': False, 'axes.edgecolor': '#8C98B8'})
NAVY, MID, PALE, YEL = '#0B1F4F', '#8C98B8', '#D9DEEA', '#FFE300'

# (6) 사업장 1곳 연수익 구성 (카카오뱅크, 케이뱅크)
fig, ax = plt.subplots(figsize=(9, 3.6))
parts = [('사업자 대출 이자', lambda s_: s_['site']['loan']), ('송금 환전 스프레드', lambda s_: per_site * s_['worker']['fx']),
         ('송금 수수료', lambda s_: per_site * s_['worker']['fee']), ('사업자 급여 계좌 예치', lambda s_: s_['site']['payroll_float']),
         ('직원 급여 통장 예치', lambda s_: per_site * s_['worker']['deposit'])]
cols = [NAVY, '#3B4E7E', MID, PALE, '#EEF1F7']
for i, b in enumerate(BANKS):
    left = 0
    for (name, fn), c in zip(parts, cols):
        val = fn(summary[b]) / MAN
        ax.barh(i, val, left=left, color=c, label=name if i == 0 else None, edgecolor='white')
        left += val
    ax.text(left + 0.5, i, f"{summary[b]['tiers']['C'] / MAN:.1f}만 원/년", va='center', fontsize=11, fontweight='bold', color=NAVY)
ax.set_yticks([0, 1]); ax.set_yticklabels(list(BANKS)); ax.set_xlabel('고용허가제 사업장 1곳이 은행에 주는 연 수익 (만 원)')
ax.set_xlim(0, max(s_['tiers']['C'] for s_ in summary.values()) / MAN * 1.3)
ax.legend(frameon=False, ncol=3, loc='upper center', bbox_to_anchor=(0.5, -0.28), fontsize=9)
ax.set_title(f'사업장 1곳(외국인 직원 {per_site:.1f}명)이 은행에 주는 연 수익 (C 단계, 출처 있는 항목만)', loc='left', fontsize=13, fontweight='bold', color=NAVY)
fig.savefig(os.path.join(CH, '6_unit_revenue.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)

# (7) 단계별 손익분기 사업장 수 (연 유지관리비 15% 기준) vs 근거 기반 시나리오
fig, ax = plt.subplots(figsize=(9, 4.2))
labels = ['A: 급여 계좌 예치만', 'B: + 새 사업자 고객 대출', 'C: + 직원 송금, 급여 통장']
ys = np.arange(3)
for j, (bnk, c) in enumerate(zip(BANKS, [NAVY, MID])):
    vals = [summary[bnk]['breakeven'][t]['high'] for t in ['A', 'B', 'C']]
    ax.barh(ys + (0.2 if j == 0 else -0.2), vals, height=0.38, color=c, label=bnk)
    for yy, val in zip(ys, vals):
        ax.text(val + 120, yy + (0.2 if j == 0 else -0.2), f'{val:,.0f}곳 ({val / v("eps_sites") * 100:.1f}%)', va='center', fontsize=10)
ax.axvline(scen_sites, color='#C9A800', lw=2, ls='--')
ax.text(scen_sites - 100, 1.0, f'근거 기반 시나리오\n{scen_sites:,.0f}곳 (카카오뱅크)', ha='right', va='center', fontsize=10, color=NAVY)
ax.set_yticks(ys); ax.set_yticklabels(labels); ax.invert_yaxis(); ax.set_xlim(0, 9500)
ax.set_xlabel('손익분기에 필요한 고용허가제 사업장 수 (괄호: 전체 63,422곳 대비)')
ax.legend(frameon=False, loc='center right', bbox_to_anchor=(0.86, 0.12))
ax.set_title('가장 확실한 수익만 쳐도 사업장 3~5%가 쓰면 손익분기', loc='left', fontsize=13, fontweight='bold', color=NAVY)
fig.text(0.01, -0.07, '연 고정비 = 유지관리비(구축비의 15%). 구축비 1.5억 원은 회수 기간으로 따로 본다. 자료: unit_economics_inputs.csv', fontsize=9, color='#6d6d6d')
fig.savefig(os.path.join(CH, '7_breakeven.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)

pr = lambda x: f'{x:,.0f}'
print('사업장당 E-9', round(per_site, 2), '| 1인 은행 경유 송금', pr(remit_per_worker), '| 송금 건수/인', round(tx_per_worker, 2), '| 송금자 빈도', round(freq_per_remitter, 2))
print('카카오 사업자 1곳 평균 대출', pr(kakao_loan_per_customer), '| E-9 월급', pr(e9_wage), '| E-9 연 송금', pr(e9_remit_year))
print('FP', fp, len(FUNCS), '| 개발원가', pr(dev_cost_base), '| 이윤 포함', pr(dev_cost), '| 연 유지관리', pr(fixed_year['low']), '~', pr(fixed_year['high']))
for b, s_ in summary.items():
    print(b, {k_: pr(x) for k_, x in s_['worker'].items()}, {k_: pr(x) for k_, x in s_['site'].items()})
    print('  단계별 사업장 1곳', {t: pr(x) for t, x in s_['tiers'].items()})
    print('  손익분기(15%)', {t: pr(x['high']) for t, x in s_['breakeven'].items()}, '비용 10배', {t: pr(x) for t, x in s_['breakeven_x10'].items()})
print('시나리오', {k_: (round(x, 3) if abs(x) < 100 else pr(x)) for k_, x in scen.items()}, '개인사업자 2025 추정', pr(indiv_2025))
