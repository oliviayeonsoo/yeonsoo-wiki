# 페이체크 시장 규모와 은행 수익 모델. 숫자 출처는 SOURCES, 가정은 A로 표시.
import json
K=1000
# ---- 공식 통계 (2025.5 이민자체류실태및고용조사, 국가데이터처·법무부) ----
employed_by_visa = {'비전문취업(E-9)':321,'방문취업(H-2)':54,'전문인력(E-1~7)':82,'유학생(D-2,D-4)':56,
                    '재외동포(F-4)':253,'영주(F-5)':123,'결혼이민(F-6)':77,'기타':144}   # 천명
read_good = {'비전문취업(E-9)':20.8,'방문취업(H-2)':60.7,'전문인력(E-1~7)':30.7,'유학생(D-2,D-4)':35.8,
             '재외동포(F-4)':71.8,'영주(F-5)':77.5,'결혼이민(F-6)':43.6,'기타':23.4}   # 한국어 읽기 '잘함' %
read_bad  = {'비전문취업(E-9)':44.8,'방문취업(H-2)':23.7,'전문인력(E-1~7)':38.1,'유학생(D-2,D-4)':22.9,
             '재외동포(F-4)':14.1,'영주(F-5)':7.8,'결혼이민(F-6)':25.9,'기타':59.9}    # 읽기 '못함' %
wage_workers = 1047; employed_total=1109; nonwage=62
by_size = {'4명 이하':264,'5~9명':198,'10~29명':295,'30~49명':119,'50~299명':207,'300명 이상':28}  # 취업자 천명
wage_dist = {'100만 미만':(40,70),'100~200만':(95,150),'200~300만':(526,250),'300만 이상':(387,350)}  # (천명, 대표값 만원, 보수적)
remit_pop=1692; remit_share=0.391; remit_12plus=0.291
remit_amt = [(0.015,50),(0.039,150),(0.038,250),(0.073,400),(0.167,750),(0.197,1250),(0.162,1750),(0.309,2000)]  # (비중, 대표값 만원; 2000만 이상은 하한값)
# ---- 고용허가제 (고용노동부) ----
eps_sites_2025 = 65913          # E-9·H-2 고용 사업장, 2025.12말
e9_working = {2023:247191,2024:271925,2025:282839}
e9_stay = {'2022-12':268413,'2023-12':310825,'2024-12':337279,'2025-12':344403,'2026-10':350920}
# ---- 1) 수요층: 한국어 명세서를 읽기 어려운 외국인 임금근로자 ----
wage_ratio = wage_workers/employed_total
rows=[]; need_soft=need_hard=0
for v,e in employed_by_visa.items():
    w = e*(1.0 if v.startswith('비전문') else wage_ratio)
    soft = w*(100-read_good[v])/100; hard = w*read_bad[v]/100
    need_soft+=soft; need_hard+=hard
    rows.append((v,e,round(w),read_good[v],round(soft),round(hard)))
# ---- 2) 사업장 수 추정 (A: 사업장당 외국인 근로자 수 범위) ----
per_site = {'4명 이하':(1.2,1.6),'5~9명':(1.5,2.5),'10~29명':(3,5),'30~49명':(6,10),'50~299명':(15,30),'300명 이상':(40,80)}
site_lo=site_hi=0; site_rows=[]
for s,e in by_size.items():
    w = e-(nonwage if s=='4명 이하' else 0)   # 비임금(자영업) 외국인은 대부분 4명 이하로 가정해 빼고 계산
    hi = w/per_site[s][0]; lo = w/per_site[s][1]
    site_lo+=lo; site_hi+=hi; site_rows.append((s,e,round(w),per_site[s],round(lo),round(hi)))
small_sites = sum(r[4] for r in site_rows[:3]), sum(r[5] for r in site_rows[:3])
# ---- 3) 돈의 흐름 ----
payroll_month = sum(n*K*m for n,m in wage_dist.values())*1e4   # 원/월
payroll_year = payroll_month*12
remit_mean = sum(p*m for p,m in remit_amt)*1e4                 # 원/년, 송금자 1인
remit_total = remit_pop*K*remit_share*remit_mean
avg_wage = payroll_month/(wage_workers*K)
# ---- 4) 은행 수익 (A: 가정) ----
NIM=0.018          # 두 은행 NIM 1.6~2.15% (2026 3Q) 중간값
LOAN_SPREAD=0.03   # A: 개인사업자 운전자금 순이자 마진
FEE=4900           # 카카오뱅크 원화 해외송금 수수료(건당)
foreign_per_eps_site = (e9_working[2025])/eps_sites_2025   # E-9만 나눈 하한 (H-2 제외)
scen = {
 '보수':dict(core=0.05,ext=0.01,borrow=0.05,loan=2000e4,float=0.3,acct=0.3,remit_conv=0.3,bal=50e4),
 '기준':dict(core=0.10,ext=0.03,borrow=0.10,loan=3000e4,float=0.5,acct=0.5,remit_conv=0.5,bal=100e4),
 '적극':dict(core=0.20,ext=0.05,borrow=0.15,loan=3000e4,float=0.5,acct=0.7,remit_conv=0.7,bal=150e4),
}
ext_sites_mid = (small_sites[0]+small_sites[1])/2*K   # 30인 미만 추정 사업장 중간값(곳)
res={}
for k,a in scen.items():
    core_sites = eps_sites_2025*a['core']
    ext_sites = (ext_sites_mid-eps_sites_2025*0.6)*a['ext']   # A: 고용허가 사업장의 60%가 30인 미만이라 보고 중복 제외
    sites = core_sites+ext_sites
    workers = core_sites*foreign_per_eps_site + ext_sites*1.8   # A: 확장 사업장당 외국인 1.8명
    r_float = sites*0 + (core_sites*foreign_per_eps_site+ext_sites*1.8)*avg_wage*a['float']*NIM   # 급여 예치(외국인 급여분만)
    r_loan = sites*a['borrow']*a['loan']*LOAN_SPREAD
    r_remit = workers*a['remit_conv']*remit_share*12*FEE
    r_dep = workers*a['acct']*a['bal']*NIM
    total = r_float+r_loan+r_remit+r_dep
    res[k]=dict(core_sites=round(core_sites),ext_sites=round(ext_sites),sites=round(sites),workers=round(workers),
                r_float=r_float,r_loan=r_loan,r_remit=r_remit,r_dep=r_dep,total=total)
# 비용 (A)
COST = dict(build=10e8, run_year=5e8, msg_per_worker_year=15*12)
out = dict(rows=rows,need_soft=need_soft,need_hard=need_hard,site_rows=site_rows,site_lo=site_lo,site_hi=site_hi,small_sites=small_sites,
           payroll_month=payroll_month,payroll_year=payroll_year,avg_wage=avg_wage,remit_mean=remit_mean,remit_total=remit_total,
           foreign_per_eps_site=foreign_per_eps_site,res=res,COST=COST)
import os; os.makedirs('out',exist_ok=True); json.dump(out,open('out/model.json','w'),ensure_ascii=False,indent=1,default=float)
print('수요층(읽기 잘함 아님) 천명',round(need_soft),' 못함',round(need_hard))
for r in rows: print(' ',r)
print('사업장 추정 전체',round(site_lo),'~',round(site_hi),' 30인미만',[round(x) for x in small_sites])
for r in site_rows: print(' ',r)
print('외국인 급여 월 %.2f조, 연 %.1f조, 평균 %.0f만원' % (payroll_month/1e12,payroll_year/1e12,avg_wage/1e4))
print('송금자 1인 연평균 %.0f만원, 총 %.1f조/년' % (remit_mean/1e4, remit_total/1e12))
print('EPS 사업장당 E-9 %.2f명' % foreign_per_eps_site)
for k,v in res.items():
    print(k, {kk:(round(vv/1e8,1) if kk.startswith('r_') or kk=='total' else vv) for kk,vv in v.items()}, '억원')
    c = COST['run_year']+v['workers']*COST['msg_per_worker_year']
    print('   연 운영비 %.1f억 → 영업이익 %.1f억, 구축비 %.0f억 회수 %.1f년' % (c/1e8,(v['total']-c)/1e8,COST['build']/1e8, COST['build']/max(1,(v['total']-c))))
