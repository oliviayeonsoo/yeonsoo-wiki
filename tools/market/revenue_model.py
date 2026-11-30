"""페이체크 은행 수익과 비용 추산.

원칙
- 모든 입력값은 data/unit_economics_inputs.csv에 출처와 함께 있다. 이 파일 밖의 숫자는 쓰지 않는다.
- 입력값마다 kind 칸이 있다. 출처 = 그 대상의 공개 숫자, 빌려씀 = 다른 대상의 공개 숫자를 대신 씀, 가정 = 공개 숫자가 없어 팀이 정한 값.
  빌려씀과 가정은 모두 민감도 표(sensitivity.csv)에서 다른 값으로 바꿔 손익분기가 얼마나 움직이는지 보여 준다.
- 도입률은 짐작해서 넣지 않는다. 사업장 1곳당 은행 수익과 비용을 계산하고, 몇 곳이 쓰면 손익분기인지 역산한다.
- 은행이 실제로 따지는 방식으로 계산한다.
  예금: 이 돈이 없으면 다른 데서 조달했어야 할 비용(은행 자체 조달비용률) − 통장에 주는 금리
  대출: 순이자마진(NIM) − 떼일 돈(대손비용률)

실행: python3 tools/market/revenue_model.py
"""
import csv, os, json, copy

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'data', 'processed'); CH = os.path.join(HERE, 'charts')
os.makedirs(OUT, exist_ok=True); os.makedirs(CH, exist_ok=True)
I = {r['key']: r for r in csv.DictReader(open(os.path.join(HERE, 'data', 'unit_economics_inputs.csv'), encoding='utf-8'))}
v = lambda k: float(I[k]['value'])
MAN = 1e4  # 만 원
BANK_NAMES = ['카카오뱅크', '케이뱅크']
KEY = {'카카오뱅크': 'kakao', '케이뱅크': 'kbank'}

# ---------------- 1. 기본 입력값 (민감도에서 바꿀 수 있게 한곳에 모음) ----------------
def soho_credit_cost(b):
    """개인사업자 대출의 대손비용률. 은행은 전체 대출 기준만 공개한다.
    개인사업자 연체율이 전체보다 높으면 그 배수만큼 키우고, 낮으면 전체 값을 그대로 쓴다(작게 잡지 않음)."""
    k = KEY[b]
    allc = v(f'credit_cost_{k}')
    return max(allc, allc * v(f'delinq_{k}_soho') / v(f'delinq_{k}_all'))

BASE = dict(
    wage=v('wage_month') * MAN,                      # 외국인 근로자 월급 (국세청)
    turn=v('dd_turnover'),                           # 요구불예금 회전율 (회/월)
    per_site=v('eps_workers') / v('eps_sites'),      # 고용허가제 사업장당 E-9
    remit_total=v('bok_remit_bank') * 1e8,           # 은행 경유 해외송금 (원/년)
    wage_workers=v('wage_workers') * MAN,
    remit_share=v('remit_share') / 100,
    freq_rep=(12, 6),                                # 가정: 송금 구간 대표값
    fx_spread=v('fx_spread') / 100, fx_discount=v('fx_discount') / 100,
    acct_rate=v('acct_rate') / 100,                  # 빌려씀: 사업자 통장 금리
    deposit_basis='cof',                             # 'cof' = 은행 자체 조달비용률, 'cd' = 시장금리(민감도용)
    loan_pc=v('kakao_soho_loan') * 1e8 / (v('kakao_soho_customers') * MAN),   # 사업자 1곳 평균 대출 (케이뱅크도 이 값을 빌려씀)
    new_biz_loan=v('new_biz_loan') / 100,            # 가정: 신규 사업자가 평균만큼 빌림
    credit_cost={b: soho_credit_cost(b) / 100 for b in BANK_NAMES},
    nim={b: v(f'nim_{KEY[b]}') / 100 for b in BANK_NAMES},
    cof={b: v(f'cof_{KEY[b]}') / 100 for b in BANK_NAMES},
    fee={b: v(f'fee_{KEY[b]}') for b in BANK_NAMES},
    msg_price=13.0, msg_per_month=v('msg_per_month'),   # 알림톡 13원 = 공개 요금 중 비싼 쪽
    mt_price=v('mt_price'), usd_krw=v('usd_krw'), mt_chars=v('mt_chars'),
    e9_rep=(150, 250, 350),                          # 가정: E-9 임금 구간 대표값 (만 원)
    cost_mult=1.0,                                   # 비용 배수 (민감도)
    loan_discount=0.0,                               # 사장님 대출 금리 우대 (민감도: 두 은행 컨설팅 우대 선례 0.2%p)
    maint_rate=0.15,                                 # 유지관리 요율 (대가산정 가이드 10~15% 중 비싼 쪽)
)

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
    ('EO', '급여일 잔액 부족 알림, 운전자금 안내'), ('EO', '문의 메시지 한국어 변환 (기계 번역)'),
    ('EQ', '직원 목록 조회'), ('EQ', '명세서 조회 (사장님)'), ('EQ', '명세서 조회 (직원)'), ('EQ', '교부 기록 조회'),
    ('EQ', '열람 이력 조회'), ('EQ', '급여 기록 조회'), ('EQ', '문의 조회'),
]
fp = sum(W[t] for t, _ in FUNCS) * v('fp_adjust')
dev_cost_base = fp * v('fp_unit_price')
dev_cost = dev_cost_base * (1 + v('profit_cap') / 100)          # 이윤 상한까지 붙인 값 (비싼 쪽)

TIERS = ['A', 'B', 'C_p01', 'C_p03', 'C_top5', 'C_all', 'C_all_max', 'C_all_max_e9']
DESC = dict(A='급여 계좌 예치 − 알림톡, 번역 (기능을 쓰면 반드시 생김)', B='A + 새 사업자 고객 대출 (대손비용 뺀 값)',
            C_p01='B + 직원 절반이 옮김, 송금은 제휴사 경유 (은행 몫 송금액의 0.1%)',
            C_p03='B + 직원 절반이 옮김, 송금은 제휴사 경유 (은행 몫 0.3%)',
            C_top5='B + 직원 절반이 옮김, 은행이 상위 5개국 직접 송금 경로를 엶 (나머지 국가는 수익 0)',
            C_all='B + 직원 절반이 옮김, 모든 국가를 은행이 직접 보냄 (지금 은행 요금 기준)',
            C_all_max='B + 직원 전부가 옮김, 모든 국가 직접 (최대치)',
            C_all_max_e9='최대치와 같되 송금액을 E-9 기준으로')
TOP5 = v('e9_top5_share') / 100
MOVE = 0.5   # C 단계에서 송금과 급여 통장을 옮기는 직원 비율 (가정)


# ---------------- 3. 계산 ----------------
def run(P):
    remit_pw = P['remit_total'] / P['wage_workers']                      # 1인 연 송금 (은행 경유)
    f12, f1_11 = P['freq_rep']
    freq = (v('remit_12plus') * f12 + v('remit_1to11') * f1_11) / v('remit_share')
    tx_pw = P['remit_share'] * freq                                      # 1인 연 송금 건수
    fx_net = P['fx_spread'] * (1 - P['fx_discount'])
    lo, mid, hi = P['e9_rep']
    e9_wage = (v('e9_wage_100_200') * lo + v('e9_wage_200_300') * mid + v('e9_wage_300p') * hi) / 100 * MAN
    e9_remit = e9_wage * 12 * v('e9_remit_income_share') / 100
    cost_pw = 12 * P['msg_per_month'] * P['msg_price'] + 12 * P['mt_chars'] * P['mt_price'] / 1e6 * P['usd_krw']
    maint = dev_cost * P['maint_rate'] * P['cost_mult']
    out = {}
    for b in BANK_NAMES:
        dep_m = (P['cof'][b] if P['deposit_basis'] == 'cof' else v('cd91') / 100) - P['acct_rate']
        loan_m = P['nim'][b] - P['credit_cost'][b] - P['loan_discount']
        bal_w = P['wage'] / P['turn']
        rev_w = dict(deposit=bal_w * dep_m, fx=remit_pw * fx_net, fee=tx_pw * P['fee'][b])
        rev_w_e9 = dict(rev_w, fx=e9_remit * fx_net)
        site = dict(payroll_float=P['per_site'] * bal_w * dep_m,
                    loan=P['loan_pc'] * P['new_biz_loan'] * loan_m,
                    cost=-P['per_site'] * cost_pw)
        A = site['payroll_float'] + site['cost']
        B = A + site['loan']
        ps, dep = P['per_site'], rev_w['deposit']
        direct = rev_w['fx'] + rev_w['fee']                              # 은행이 직접 보낼 때 직원 1명 송금 수익
        tiers = dict(A=A, B=B,
                     C_p01=B + MOVE * ps * (dep + 0.001 * remit_pw),
                     C_p03=B + MOVE * ps * (dep + 0.003 * remit_pw),
                     C_top5=B + MOVE * ps * (dep + TOP5 * direct),
                     C_all=B + MOVE * ps * (dep + direct),
                     C_all_max=B + ps * (dep + direct),
                     C_all_max_e9=B + ps * sum(rev_w_e9.values()))
        # 제휴 송금에서 유지관리비를 덮는 데 필요한 은행 몫 (사업장 N곳, 직원 절반이 옮길 때)
        need = {}
        for N in (200, 500):
            s_ = (maint / N - B - MOVE * ps * dep) / (MOVE * ps * remit_pw)
            need[N] = max(s_, 0.0)
        out[b] = dict(dep_margin=dep_m, loan_margin=loan_m, bal_w=bal_w, rev_w=rev_w, rev_w_e9=rev_w_e9, cost_pw=cost_pw,
                      site=site, tiers=tiers, breakeven={t: maint / x for t, x in tiers.items()},
                      direct_rate=direct / remit_pw, need_share=need)
    return dict(banks=out, maint=maint, remit_pw=remit_pw, tx_pw=tx_pw, freq=freq, fx_net=fx_net, e9_wage=e9_wage, e9_remit=e9_remit, cost_pw=cost_pw)


R = run(BASE)
R10 = run(dict(BASE, maint_rate=0.10))
RX = run(dict(BASE, cost_mult=v('cost_stress')))

# 근거 기반 시나리오 (카카오뱅크만: 사업자 고객 수가 공개된 은행)
indiv_2025 = v('biz_operators_2025') * MAN * v('indiv_share_2023') / 100
kakao_share = v('kakao_soho_customers') * MAN / indiv_2025
intent = 9 / 13
scen_sites = v('eps_sites') * kakao_share * intent
scen = dict(kakao_share=kakao_share, intent=intent, sites=scen_sites, workers=scen_sites * BASE['per_site'])
for t, x in R['banks']['카카오뱅크']['tiers'].items():
    scen[f'revenue_{t}'] = scen_sites * x
    scen[f'profit_{t}'] = scen_sites * x - R['maint']
    scen[f'payback_years_{t}'] = dev_cost / scen[f'profit_{t}'] if scen[f'profit_{t}'] > 0 else float('inf')

for b in BANK_NAMES:
    s_ = R['banks'][b]
    s_['need_share_scen'] = max((R['maint'] / scen_sites - s_['tiers']['B'] - MOVE * BASE['per_site'] * s_['rev_w']['deposit'])
                                / (MOVE * BASE['per_site'] * R['remit_pw']), 0.0)

# 교차검증: 고객 1명이 은행에 주는 연 순이익 (2025, 위에서 내려온 값)
NI = {'카카오뱅크': v('ni_kakao_2025') * 1e8 / (v('cust_kakao_2025') * MAN), '케이뱅크': v('ni_kbank_2025') * 1e8 / (v('cust_kbank_2025') * MAN)}
xcheck = {b: dict(ni_per_cust=NI[b], site_half=NI[b] * (1 + MOVE * BASE['per_site']), site_all=NI[b] * (1 + BASE['per_site']),
                  bottom_up_half=R['banks'][b]['tiers']['C_all'], bottom_up_p01=R['banks'][b]['tiers']['C_p01']) for b in BANK_NAMES}
MTO_TAKE = v('hanpass_remit_rev') / v('hanpass_volume')           # 한패스 송금 매출 ÷ 송금액
MTO_MARKET = v('hanpass_volume') / (v('hanpass_share') / 100)    # 소액해외송금 시장 (억 원)

# ---------------- 4. 민감도: 빌려쓴 값과 가정을 하나씩 바꿔 본다 (카카오뱅크, 유지관리 15%) ----------------
def alt(**kw):
    P = copy.deepcopy(BASE); P.update(kw); return P
cc_all = {b: v(f'credit_cost_{KEY[b]}') / 100 for b in BANK_NAMES}
SENS = [  # (항목, 종류, 기본값, 바꾼 값, 바꾼 입력, 보는 단계)
    ('사업자 통장 금리', '빌려씀', '0.1%', '0.5%', alt(acct_rate=0.005), 'A'),
    ('예금 가치 기준', '가정', '자체 조달비용률 1.88%', '시장금리 CD 3.34%', alt(deposit_basis='cd'), 'A'),
    ('요구불예금 회전율', '출처', '23.6회', '23.1회 (2026.4 최신)', alt(turn=23.1), 'A'),
    ('알림톡 건수', '가정', '월 1건', '월 2건', alt(msg_per_month=2), 'A'),
    ('알림톡 단가', '가정', '13원', '6.5원', alt(msg_price=6.5), 'A'),
    ('기계 번역 글자 수', '가정', '월 1,000자', '월 10,000자', alt(mt_chars=10000), 'A'),
    ('개인사업자 대손비용률', '가정', '1.40% (연체율 배수로 키움)', '0.54% (공개된 전체 값)', alt(credit_cost=cc_all), 'B'),
    ('신규 사업자 대출', '가정', '평균의 100%', '평균의 50%', alt(new_biz_loan=0.5), 'B'),
    ('비용 (보정계수, 마케팅 등)', '가정', '1배', '2배', alt(cost_mult=2), 'B'),
    ('사장님 대출 금리 우대 (모든 사업장에 적용)', '출처', '0%p', '0.2%p (두 은행 컨설팅 우대와 같은 폭)', alt(loan_discount=0.002), 'B'),
    ('송금 환율 우대', '빌려씀', '50%', '80%', alt(fx_discount=0.8), 'C_top5'),
    ('송금 횟수 대표값', '가정', '12회 / 6회', '12회 / 1회', alt(freq_rep=(12, 1)), 'C_top5'),
    ('E-9 임금 300만 원 이상 대표값', '가정', '350만 원', '300만 원', alt(e9_rep=(150, 250, 300)), 'C_all_max_e9'),
]
sens_rows = []
for name, kind, b0, b1, P, t in SENS:
    r1 = run(P)['banks']['카카오뱅크']
    be0 = R['banks']['카카오뱅크']['breakeven'][t]; be1 = r1['breakeven'][t]
    if r1['tiers'][t] <= 0:   # 이 단계가 적자면 손익분기가 없다
        sens_rows.append([name, kind, b0, b1, t, round(be0), '적자 (손익분기 없음)', ''])
    else:
        sens_rows.append([name, kind, b0, b1, t, round(be0), round(be1), round((be1 / be0 - 1) * 100, 1)])

# ---------------- 5. 저장 ----------------
LABEL = dict(deposit='급여 통장 예치 이익', fx='송금 환전 스프레드', fee='송금 수수료', payroll_float='사업자 급여 계좌 예치 이익',
             loan='사업자 대출 이익 (대손비용 뺀 값)', cost='알림톡, 기계 번역 비용')
with open(os.path.join(OUT, 'unit_revenue.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f); wr.writerow(['은행', '단위', '항목', '연 금액(원)', '적용 이율'])
    for b, s_ in R['banks'].items():
        for k_, x in s_['rev_w'].items():
            wr.writerow([b, '직원 1명', LABEL[k_], round(x), f"{s_['dep_margin']*100:.2f}%" if k_ == 'deposit' else ''])
        wr.writerow([b, '직원 1명', '알림톡, 기계 번역 비용', -round(s_['cost_pw']), ''])
        for k_, x in s_['site'].items():
            rate = {'payroll_float': f"{s_['dep_margin']*100:.2f}%", 'loan': f"{s_['loan_margin']*100:.2f}%"}.get(k_, '')
            wr.writerow([b, '사업장 1곳', LABEL[k_], round(x), rate])
with open(os.path.join(OUT, 'fp_count.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f); wr.writerow(['유형', '기능', '가중치(FP)'])
    for t, n in FUNCS:
        wr.writerow([t, n, W[t]])
    wr.writerow(['합계', f'{len(FUNCS)}개 기능', round(fp, 1)])
with open(os.path.join(OUT, 'breakeven.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f)
    wr.writerow(['은행', '단계', '설명', '사업장 1곳 연수익(원)', '손익분기 사업장(유지관리 10%)', '손익분기 사업장(유지관리 15%)', '고용허가제 사업장 대비 %(15%)', '비용 10배일 때 손익분기'])
    for b in BANK_NAMES:
        for t in TIERS:
            be = R['banks'][b]['breakeven'][t]
            wr.writerow([b, t, DESC[t], round(R['banks'][b]['tiers'][t]), round(R10['banks'][b]['breakeven'][t]), round(be),
                         round(be / v('eps_sites') * 100, 2), round(RX['banks'][b]['breakeven'][t])])
with open(os.path.join(OUT, 'sensitivity.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f); wr.writerow(['항목', '종류', '기본값', '바꾼 값', '보는 단계', '손익분기(기본)', '손익분기(바꾼 값)', '변화(%)'])
    wr.writerows(sens_rows)
with open(os.path.join(OUT, 'remittance_paths.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f)
    wr.writerow(['은행', '송금 경로', '직원 1명 연 송금 수익(원)', '송금액 대비', '사업장 1곳 연수익(원, 직원 절반 이동)', '손익분기 사업장(유지관리 15%)'])
    for b in BANK_NAMES:
        s_ = R['banks'][b]
        for t, name, rw in [('C_p01', '제휴, 은행 몫 0.1%', 0.001 * R['remit_pw']), ('C_p03', '제휴, 은행 몫 0.3%', 0.003 * R['remit_pw']),
                            ('C_top5', '직접, 상위 5개국만', TOP5 * (s_['rev_w']['fx'] + s_['rev_w']['fee'])),
                            ('C_all', '직접, 모든 국가', s_['rev_w']['fx'] + s_['rev_w']['fee'])]:
            wr.writerow([b, name, round(rw), f'{rw / R["remit_pw"] * 100:.2f}%', round(s_['tiers'][t]), round(s_['breakeven'][t])])
    wr.writerow([]); wr.writerow(['참고', '한패스 송금 매출 ÷ 송금액 (2025)', '', f'{MTO_TAKE * 100:.2f}%', '', ''])
with open(os.path.join(OUT, 'customer_value_check.csv'), 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.writer(f)
    wr.writerow(['은행', '고객 1명 연 순이익(원, 2025)', '사업장 1곳: 사장님 + 직원 절반', '사업장 1곳: 사장님 + 직원 전부', '아래에서 쌓은 값: 제휴 0.1%', '아래에서 쌓은 값: 직접 모든 국가'])
    for b, x in xcheck.items():
        wr.writerow([b, round(x['ni_per_cust']), round(x['site_half']), round(x['site_all']), round(x['bottom_up_p01']), round(x['bottom_up_half'])])
json.dump(dict(base={k_: (x if not isinstance(x, tuple) else list(x)) for k_, x in BASE.items()}, result=R, scenario=scen, xcheck=xcheck,
               mto_take=MTO_TAKE, mto_market=MTO_MARKET,
               fp=fp, n_funcs=len(FUNCS), dev_cost_base=dev_cost_base, dev_cost=dev_cost, indiv_2025=indiv_2025),
          open(os.path.join(OUT, 'revenue_model.json'), 'w'), ensure_ascii=False, indent=1, default=float)

# ---------------- 6. 차트 ----------------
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
ps = BASE['per_site']

# (6) 사업장 1곳 연수익 구성 (C 최대치)
fig, ax = plt.subplots(figsize=(9, 3.6))
parts = [('송금 환전 스프레드', lambda s_: ps * s_['rev_w']['fx']), ('송금 수수료', lambda s_: ps * s_['rev_w']['fee']),
         ('사업자 대출 (대손비용 뺀 값)', lambda s_: s_['site']['loan']), ('사업자 급여 계좌 예치', lambda s_: s_['site']['payroll_float']),
         ('직원 급여 통장 예치', lambda s_: ps * s_['rev_w']['deposit'])]
cols = [NAVY, '#3B4E7E', MID, PALE, '#EEF1F7']
for i, b in enumerate(BANK_NAMES):
    s_ = R['banks'][b]; left = 0
    for (name, fn), c in zip(parts, cols):
        val = fn(s_) / MAN
        ax.barh(i, val, left=left, color=c, label=name if i == 0 else None, edgecolor='white')
        left += val
    ax.text(left + 0.5, i, f"{left:.1f}만 원/년", va='center', fontsize=11, fontweight='bold', color=NAVY)
ax.set_yticks([0, 1]); ax.set_yticklabels(BANK_NAMES); ax.set_xlabel('고용허가제 사업장 1곳이 은행에 주는 연 수익 (만 원, 비용 빼기 전)')
ax.set_xlim(0, max(sum(fn(R['banks'][b]) for _, fn in parts) for b in BANK_NAMES) / MAN * 1.3)
ax.legend(frameon=False, ncol=3, loc='upper center', bbox_to_anchor=(0.5, -0.28), fontsize=9)
ax.set_title(f'사업장 1곳(외국인 직원 {ps:.1f}명)이 은행에 주는 연 수익, 직원 전부가 옮기고 모든 국가를 직접 보낼 때 (최대치)', loc='left', fontsize=13, fontweight='bold', color=NAVY)
fig.savefig(os.path.join(CH, '6_unit_revenue.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)

# (7) 단계별 손익분기 사업장 수 vs 근거 기반 시나리오
fig, ax = plt.subplots(figsize=(9.5, 5.2))
show = ['A', 'B', 'C_p01', 'C_top5', 'C_all']
labels = ['A: 급여 계좌 예치만', 'B: + 새 사업자 고객 대출', 'C: + 직원 절반, 제휴 송금 (은행 몫 0.1%)', 'C: + 직원 절반, 상위 5개국 직접', 'C: + 직원 절반, 모든 국가 직접']
ys = np.arange(len(show))
for j, (bnk, c) in enumerate(zip(BANK_NAMES, [NAVY, MID])):
    vals = [R['banks'][bnk]['breakeven'][t] for t in show]
    off = 0.2 if j == 0 else -0.2
    ax.barh(ys + off, vals, height=0.38, color=c, label=bnk)
    for yy, val in zip(ys, vals):
        ax.text(val + 120, yy + off, f'{val:,.0f}곳 ({val / v("eps_sites") * 100:.1f}%)', va='center', fontsize=10)
ax.axvline(scen_sites, color='#C9A800', lw=2, ls='--')
ax.text(scen_sites - 100, 2.0, f'근거 기반 시나리오\n{scen_sites:,.0f}곳 (카카오뱅크)', ha='right', va='center', fontsize=10, color=NAVY)
ax.set_yticks(ys); ax.set_yticklabels(labels); ax.invert_yaxis()
xmax = max(R['banks'][b]['breakeven']['A'] for b in BANK_NAMES)
ax.set_xlim(0, max(xmax * 1.35, scen_sites * 1.15))
ax.set_xlabel('손익분기에 필요한 고용허가제 사업장 수 (괄호: 전체 63,422곳 대비)')
ax.legend(frameon=False, loc='lower right')
a_lo = min(R['banks'][b]['breakeven']['A'] for b in BANK_NAMES) / v('eps_sites') * 100
a_hi = max(R['banks'][b]['breakeven']['A'] for b in BANK_NAMES) / v('eps_sites') * 100
ax.set_title(f'가장 확실한 수익만 쳐도 사업장 {a_lo:.0f}~{a_hi:.0f}%가 쓰면 손익분기', loc='left', fontsize=13, fontweight='bold', color=NAVY)
fig.text(0.01, -0.07, '연 고정비 = 유지관리비(구축비의 15%). 구축비는 회수 기간으로 따로 본다. 예금 = 조달비용률 − 통장 금리, 대출 = NIM − 대손비용률', fontsize=9, color='#6d6d6d')
fig.savefig(os.path.join(CH, '7_breakeven.png'), dpi=200, bbox_inches='tight', facecolor='white'); plt.close(fig)

# ---------------- 7. 출력 ----------------
pr = lambda x: f'{x:,.0f}'
print('사업장당 E-9', round(ps, 3), '| 1인 송금', pr(R['remit_pw']), '| 건수/인', round(R['tx_pw'], 2), '| 빈도', round(R['freq'], 2),
      '| E-9 월급', pr(R['e9_wage']), '| E-9 연송금', pr(R['e9_remit']), '| 직원 1인 비용', round(R['cost_pw'], 1))
print('FP', fp, len(FUNCS), '| 개발원가', pr(dev_cost_base), '| 이윤 포함', pr(dev_cost), '| 유지관리 15%', pr(R['maint']), '10%', pr(R10['maint']))
for b, s_ in R['banks'].items():
    print(b, '예금이율', round(s_['dep_margin'] * 100, 3), '대출이율', round(s_['loan_margin'] * 100, 3), '대손', round(BASE['credit_cost'][b] * 100, 3))
    print('  직원', {k_: pr(x) for k_, x in s_['rev_w'].items()}, '사업장', {k_: pr(x) for k_, x in s_['site'].items()})
    print('  단계', {t: pr(x) for t, x in s_['tiers'].items()})
    print('  손익분기15', {t: pr(x) for t, x in s_['breakeven'].items()})
    print('  손익분기10', {t: pr(x) for t, x in R10['banks'][b]['breakeven'].items()}, '10배', {t: pr(x) for t, x in RX['banks'][b]['breakeven'].items()})
print('시나리오', {k_: (round(x, 3) if abs(x) < 100 else pr(x)) for k_, x in scen.items()})
for b in BANK_NAMES:
    s_ = R['banks'][b]
    print(b, '직접 송금 수익률', round(s_['direct_rate'] * 100, 3), '% | 필요 은행 몫', {N: round(x * 100, 3) for N, x in s_['need_share'].items()}, '시나리오', round(s_['need_share_scen'] * 100, 4))
    print('  교차검증', {k_: pr(x) for k_, x in xcheck[b].items()})
print('한패스 송금 마진', round(MTO_TAKE * 100, 2), '% | 소액송금 시장', pr(MTO_MARKET), '억')
for r in sens_rows:
    print('민감도', r)
RD = run(dict(BASE, loan_discount=0.002))
for b in BANK_NAMES:
    print('우대 0.2%p', b, '대출이익', pr(RD['banks'][b]['site']['loan']), 'B', pr(RD['banks'][b]['tiers']['B']), '손익분기B', pr(RD['banks'][b]['breakeven']['B']), 'C제휴0.1', pr(RD['banks'][b]['breakeven']['C_p01']))
