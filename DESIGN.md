# 도형 놀이터 디자인 시스템

## 0. Research Log
- 근거: PRD의 밝은 배경·민트/노랑/보라 종이 교구, 원본 스토리보드의 연결된 면과 손 조작.
- 참고 비교: Figma(색채 도형 + 조용한 도구), Notion(종이), Linear(밀도). Figma의 도구/작품 분리와 minimalist의 여백을 채택. 브랜드 로고나 화면 복제 없음.
- 별도 이미지 콘셉트와 외부 화면 수집은 사용하지 않음. 이 제품의 시각 자료는 직접 조작하는 수학 모델이며 PRD가 디자인 방향을 이미 제공함.

## 1. Atmosphere & Identity
따뜻한 수학 실험실. 크림색 공책 위에서 종이 면을 움직인다. 작은 코랄색 접힘 아이콘, 편안한 여백, 색연필색 면, 점 격자의 작업대가 특징이다. 소개보다 실제 체험을 중심에 둔다.

## 2. Color
CSS 토큰: paper #f8f7f4, surface #ffffff, ink #292c30, muted #646966, line #e6e6df, accent #b94733, accent-soft #fff0e8, green #27664f, green-soft #eef5ef.
면: mint #a5d8be, yellow #f1d77f, lilac #c5b8e4, peach #efb4a1, blue #acd0e2, pink #e4bad1. 면 번호는 ink. 각 색은 같은 면의 정체성을 유지한다.

## 3. Typography
시스템 한국어 글꼴: "Pretendard", "Malgun Gothic", system-ui, sans-serif. 다운로드 폰트 없음. 제목 44px(모바일 32px)/750, 섹션 24px/700, 본문16px/1.7, 보조14px/1.6, 작은 표지12px. 숫자는 Georgia 또는 tabular-nums. 한국어 word-break:keep-all.

## 4. Spacing & Layout
4px 기반 4/8/12/16/20/24/32/40/48/64px. 최대 너비1240px. 본문 좌우40px(모바일20px). 상단72px. 작업대: 왼쪽 가변 뷰어 + 오른쪽300px 관찰 패널. 900px 이하 세로 배치. 뷰어 높이440px(모바일340px). 카드 radius16/24px, 버튼10px, 태그pill.

## 5. Components
- Action: 기본 흰색 경계, primary 잉크색, soft 배경. hover 배경 변화, active 눌림, focus 2px 점선. 최소44px 높이.
- ShapeOption: 축소된 실제 도형 SVG+이름+면수, 선택 상태 accent-soft와 accent border, aria-pressed. 4열에서 모바일2열.
- Viewer: 점 격자, 실제 3D 좌표를 SVG에 투영, 깊이 정렬, 고정 면 번호, 드래그. 키보드 방향키 회전, +/- 확대, Home 초기화.
- Stat: 구성 요소 개수, 누르면 해당 요소 표시 전환, aria-pressed.
- FoldControl: native range, 실시간 퍼센트, 양 끝 버튼과 짧은 상태 설명.
- Help: native dialog, 닫기 버튼, Esc 및 복귀 초점.
- Guide: 번호·문장·선형 도형. 동작이 없는 장식은 애니메이션하지 않음.
모든 원시 요소는 이 상태 정의를 공유하고 실제 화면에서 세 너비로 검증한다.

## 6. Motion & Interaction
버튼140ms. 접힘700ms cubic ease, requestAnimationFrame. 새 입력은 이전 접힘 취소. 감소된 모션에서는 즉시 전환. 접힘 좌표 갱신은 학습 시뮬레이션의 필수 동작으로 SVG points를 갱신. 추가 로딩/진입 애니메이션 없음.

## 7. Depth & Surface
mixed: 얇은 경계, 작업대의 점 격자, 종이 모형의 깊이에 따른 명암. 작업대 shadow 0 8px 32px rgba(42,45,38,.035). 과한 유리 효과 없음.

## 8. Accessibility Constraints & Accepted Debt
본문4.5:1, 터치44px, 모든 기능 키보드로 접근, native range/dialog, visible focus, 텍스트 상태, 번호와 경계 병용, no-JS 정적 도형 설명. SVG 기반 3D로 WebGL 의존 제거. 스크린리더 실제 기기 검증과 Safari 실기기 검증은 환경 미제공이며 완료 보고에 명시한다. 승인된 기능 축소 없음.

## 9. [9수03-07] 확장 계약
대상: 중학교 1~3학년군. 기존 종이 작업대·타이포·색상 토큰을 유지한다.
- 탐구 순서: 다면체 접기 → 회전체 생성·단면 → 비교 → 근거를 들어 설명하기.
- RevolutionLab: 3개 native 버튼, 회전각 native range(0~360°), 0/90/180/360° 단축 조작. SVG 회전축 점선과 회전시키는 평면을 구분한다. 기본 상태는 0°, 회전체를 바꾸면 초기화. 접힘 진행률과 분리.
- SectionPreview: 축에 수직인 중간 높이 / 축을 포함하는 중앙 단면, 2D 도식과 설명. 회전체를 바꿔도 단면 방향 선택을 유지한다.
- Comparison: 실제 HTML 표, 작은 화면에서는 가로 스크롤 가능한 표 영역만 스크롤.
- Explanation: 명확한 label이 있는 3개 textarea, 공백 검사, 개별 오류 안내, 참고 설명 공개, 자기 점검, 텍스트 내려받기. 사용자 입력을 innerHTML로 출력하지 않는다. 자동 채점·서버 저장 없음.
- 회전체 뷰어는 380px(모바일320px), 패널 2열에서 900px 아래1열. 다면체4종과 회전체3종을 별도 묶음으로 표시한다.
- 단면·회전축 강조는 accent, 곡면은 mint/lilac/blue. 곡면 렌더링의 분할선은 실제 모서리로 표시하지 않는다.
