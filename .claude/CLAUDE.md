# 작업 규칙

## 공모전 덱 (Figma Slides)

대상 파일: https://www.figma.com/slides/DVCAPusMwJrTZW1ASKYeed (예전 파일 oHm56PVa1mzuVZtl0KqXN4 는 쓰지 않는다)
**IR(7분 피치) 덱 파일: https://www.figma.com/slides/8SeyuYQvRfvyJfh1jSeCeg** (2026.12.1 지정. 앞으로 IR 덱 제작은 여기서 한다. 위 파일은 제출용 발표자료)
배경 자료: `docs/contest-2bank.md`, `docs/contest-2bank-plan.md`, `docs/contest-2bank-differentiation.md`, `docs/contest-2bank-market-sizing.md`
피치 내용 총정리: Claude Doc "페이체크 피치 총정리" https://claude.ai/artifact/3zheYsGE5UwRLw5DSdfuUi (구글 드라이브 "피치 총정리 (2026.11.30)" 폴더에 복사본과 시각자료 13장)

### IR 덱 파일에서 확인한 것 (2026.12.1 읽기 전용으로 확인)
- 지금은 제출용 덱 20장을 복사해 둔 상태다(슬라이드 id도 같다, 예: 1장 `2350:1185`). 1920×1080, 한 줄(row) 구성.
- 장 제목: **Paperlogy 7 Bold 32**, 색 `#0114A7`, 보통 가운데 정렬로 위쪽(y 약 110). 왼쪽 정렬 장도 있다.
- 본문: Pretendard(Regular, Medium, SemiBold). 본문 글자색 `#1E1E1E`, `#191F28`, 보조 `#6B7684`, `#555555`.
- 쪽번호: Pretendard Medium 14, `#A3A3A3`, 오른쪽 정렬, x 1820 y 1030, 두 자리("05").
- 색 변수 컬렉션 "2bank 컬러": 브랜드/blue-700 `#0114A7`, 브랜드/yellow-400 `#FFE300`, 블루/blue-500 `#4262FF`, blue-200 `#C7D0FF`, blue-50 `#EEF1FF`, 옐로/yellow-50 `#FFF7CC`, yellow-900 `#5E4D00`, 뉴트럴/ink `#1E1E1E`, gray-600 `#555555`, gray-400 `#A3A3A3`, line `#DCDCDC`, card-border `#E6E6E6`, bg `#FAFAFA`, 상태/red-500 `#E5484D`, amber-600 `#B58A00`. 새 요소 색은 이 변수에 묶는다.
- 실제로 가장 많이 쓰인 강조색은 `#0114A7`(제목, 강조)이고, 네이비 `#0B1F4F`와 단계색(`#8C98B8`, `#D9DEEA`)은 달력, 배경 같은 보조 요소에 쓰였다.
- 3D 캐릭터(사장님, 외국인 직원) 일러스트와 폰 화면 목업이 이미 있다. 새 장에서 재사용한다.

### 0. 심사 관점 (2026.11.29 멘토링에서 확인)
- 심사위원은 **투자심사역**이라고 생각하고 쓴다. 공모전이어도 창업 심사처럼 **사업성, 현실성, 실현 가능성**을 본다.
- 진짜 고객은 사장님이 아니라 **은행**이다. 모든 장표와 답변에서 "은행이 왜 이걸 사야 하는가"를 숫자로 보여 준다.
- 케이뱅크(소상공인 중심)와 카카오뱅크(개인사업자 중심)를 **둘 다** 만족시키는 적용안이 있어야 한다(시너지 배점).
- 숫자는 공공데이터 등 출처가 분명한 것만 쓰고, 추정치는 가정과 계산식을 함께 적는다. 예시 값은 실제 데이터처럼 쓰지 않는다.
- 피칭은 7분, 제출 자료와 별도의 피치덱으로 만든다. 숫자는 이유를 먼저 말하고 바로 뒤에 붙인다.

### 1. 도구
- Figma MCP(`use_figma`)는 **읽기와 스크린샷 확인용**으로 쓴다.
- 쓰기가 막히면 `~/Downloads/hp_plugin` 로컬 개발 플러그인의 `code.js`를 새로 쓰고, computer-use로 Figma 상단 메뉴 **플러그인 > 개발 > HP Add Slides**를 클릭해 실행한다.
  - 코드는 `try/catch`로 감싸고 끝에 `figma.closePlugin('메시지')`를 호출한다.
  - Pretendard 폰트를 로드해서 쓴다.
  - 새 요소는 **이름을 붙인 그룹**으로 묶는다.
  - 기존 요소는 **지우지 말고 숨긴다**(`visible = false`).
  - 이 경로는 사용자 맥(로컬 세션)에서만 가능하다. 클라우드 세션에는 `~/Downloads`와 Figma 데스크톱이 없다.
- **지금 `code.js`는 "Claude 브리지"다 (2026.12.1 확인).** 코드를 `code.js`에 덮어쓰지 않는다.
  - 맥에서 `python3 ~/Downloads/hp_plugin/bridge_server.py`가 localhost:8765로 떠 있고, Figma에서 HP Add Slides를 한 번 실행해 두면 작은 창 "Claude 브리지"가 0.7초마다 작업을 가져간다.
  - 작업 넣기: `~/Downloads/hp_plugin/jobs/<번호>_<이름>.js`. 본문은 async 함수 안에서 `figma`, `png`, `log`를 받아 실행되고 `return` 값이 `results/<번호>_<이름>.json`에 `{ok, result|error}`로 남는다. `figma.closePlugin()`은 쓰지 않는다. 번호는 기존 최댓값 다음.
  - 첫 줄에 `figma.root.name`으로 대상 파일을 확인한다(IR 덱은 "[IR Pitch]"로 시작). IR 덱과 제출용 덱은 슬라이드 ID가 같다.
  - 클라우드 세션에서는 Remote Control로 맥의 `yeonsu_wiki` 폴더를 붙이면 `_host`로 jobs에 파일을 넣고 결과를 읽을 수 있다.
- Figma MCP(`use_figma`)로는 덱에 쓸 수 없다. 서버에 Pretendard, Paperlogy 글꼴이 없어서 글꼴 불러오기에서 멈춘다.
- 색을 `2bank 컬러` 변수에 묶으면(`setBoundVariableForPaint`) paint의 투명도가 1로 돌아간다. 묶은 뒤에 `opacity`를 다시 넣는다.

### 2. 발표자 메모
- `write_clipboard`로 내용을 넣는다 → 메모 칸 클릭 → `cmd+a` → `Backspace` → 상단 메뉴 **편집 > 붙여넣기** 클릭.
- `cmd+v` 키 입력은 먹지 않는다.

### 3. 쓰기 전 다시 읽기
- 쓰기 전에는 항상 MCP로 현재 상태를 다시 읽는다. 팀원이 동시에 편집 중일 수 있다.

### 4. 디자인 (AI 티 나지 않게)
- 박스·카드를 나열하지 말고, **구체적인 장면 하나**(예: 달력)를 크게 보여준다.
- **핵심만** 덱 메인 컬러로 강조하고, 나머지는 연회색과 여백으로 둔다.
- 밋밋한 항목 나열은 덱 컬러에 맞춘 **소프트 3D 아이콘**으로 대신한다.
  - 겹친 종이, 흰색 → 연한 메인 컬러 그라데이션, 메인 컬러의 옅은 그림자, 원형 배지.
- **중간점(·) 나열 금지.**

### 덱 컬러
- 메인: 네이비 `#0B1F4F` (단계: `#071433` `#3B4E7E` `#8C98B8` `#D9DEEA`)
- 강조: 노랑 `#FFE300`
- 폰트: Pretendard
