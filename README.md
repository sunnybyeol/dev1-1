# JH — 작은 아이디어를 웹으로

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다. 시맨틱 마크업, Grid/Flexbox, DOM 이벤트, 상태별 렌더링, 비동기 fetch를 한 프로젝트에서 연습합니다.

## 시작하기

1. `js/main.js`의 `GITHUB_USERNAME` 값을 본인 GitHub 아이디로 변경합니다.
2. VS Code에서 폴더를 열고 Live Server로 `index.html`을 실행합니다.
3. 공개 저장소가 없으면 빈 상태가, API 연결에 실패하면 오류와 재시도 버튼이 표시됩니다.

## 구성과 기능

- `index.html`: Hero, About, Skills, Projects, Contact, Footer
- `css/style.css`: 모바일 우선 CSS 변수, 다크 테마, 768px/1024px 반응형
- `js/main.js`: 모바일 메뉴, 다크 모드, 스크롤 UI, 폼 검증, GitHub API
- `images/profile.svg`: 직접 만든 프로필 일러스트
- 테마는 `portfolio-theme` 로컬스토리지 키에 저장합니다.
- GitHub 저장소는 비포크·비보관 항목 중 최근 갱신 순 6개를 표시합니다.
- 상단 내비게이션 변화 기준은 60px, 맨 위 버튼 기준은 300px입니다.
- 스크롤 애니메이션은 Intersection Observer `threshold: 0.2`를 사용합니다.
- 폼은 입력을 검증하는 데모이며 실제 이메일은 보내지 않습니다.
- `prefers-reduced-motion` 설정을 존중합니다.

## 기술

HTML5 · CSS3 · Vanilla JavaScript · GitHub REST API

## 배포

GitHub 저장소를 만든 뒤 Settings → Pages에서 배포 브랜치를 지정하세요.

- 저장소: (본인 저장소 URL)
- GitHub Pages: (배포 후 URL)

## 제출 전 개인화

이름과 소개, 연락처를 본인 정보로 수정하고 GitHub 아이디를 설정하세요. README에는 저장소 URL, 배포 URL, 데스크톱·모바일·다크 모드 스크린샷을 추가합니다.
