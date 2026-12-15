# JH — 작은 아이디어를 웹으로

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다. 시맨틱 마크업, Grid/Flexbox, DOM 이벤트, 상태별 렌더링, 비동기 fetch를 한 프로젝트에서 연습합니다.

## 구성과 기능

- `index.html`: Hero, About, Skills, Projects, Contact, Footer
- `css/style.css`: CSS 변수, 다크 테마, 768px/1024px 반응형 레이아웃
- `js/main.js`: 모바일 메뉴, 다크 모드, 스크롤 UI, 폼 검증, GitHub API
- `images/profile_d_svg.svg`: About 영역에서 사용하는 프로필 일러스트
- 테마는 `portfolio-theme` 로컬스토리지 키에 저장합니다.
- GitHub 저장소는 비포크·비보관 항목 중 최근 갱신 순 6개를 표시합니다. `filter()`로 대상 저장소를 고르고 `map()`으로 카드 마크업을 만듭니다.
- 상단 내비게이션 변화 기준은 60px, 맨 위 버튼 기준은 300px입니다.
- 스크롤 애니메이션은 Intersection Observer `threshold: 0.2`를 사용합니다.
- 폼은 입력을 검증하는 데모이며 실제 이메일은 보내지 않습니다.
- `prefers-reduced-motion` 설정을 존중합니다.

## 기술

HTML5 · CSS3 · Vanilla JavaScript · GitHub REST API

## 배포

GitHub 저장소를 만든 뒤 Settings → Pages에서 배포 브랜치를 지정하세요.

- 저장소: [(본인 저장소 URL)](https://github.com/sunnybyeol/dev1-1/settings/pages)
- GitHub Pages: (배포 후 URL)

## 제출 전 개인화

이름과 소개, 연락처를 본인 정보로 수정하고 GitHub 아이디를 설정하세요. README에는 저장소 URL, 배포 URL, 데스크톱·모바일·다크 모드 스크린샷을 추가합니다.

## 코드 설계 설명

### HTML 시맨틱 태그를 선택한 기준

- `<header>`와 `<nav>`는 사이트 상단의 공통 영역과 페이지 이동 링크를 나타냅니다.
- `<main>`은 페이지의 핵심 내용을 한 번 감싸고, `<section>`은 소개·기술·프로젝트·연락처럼 제목이 있는 주제별 영역을 나눕니다.
- `<article>`은 GitHub에서 받은 저장소 하나를 독립적인 프로젝트 카드로 표현합니다. `<footer>`는 저작권 및 외부 링크를 모읍니다.
- 단순 배치와 스타일 묶음에만 `<div>`를 사용해 문서의 의미와 화면 장식을 구분합니다. 이 구조는 보조 기술이 영역의 역할을 파악하고, 이후 섹션을 추가할 때도 목적을 유지하게 합니다.

### 레이아웃과 반응형 기준

- 네비게이션은 로고와 메뉴를 한 축에서 양 끝에 놓으므로 Flexbox를 사용합니다. 항목 수가 변해도 간격과 정렬을 유지하기 쉽습니다.
- 소개 영역과 프로젝트 카드 목록은 여러 열의 행·열 배치가 필요해 Grid를 씁니다. 프로젝트 카드는 `auto-fit`과 `minmax()`로 사용 가능한 너비에 맞춰 열 수가 바뀝니다.
- 모바일 화면에서는 본문을 한 열로 세로 배치하고 메뉴를 햄버거 버튼 안에 넣어, 작은 화면에서도 주요 링크와 폼을 편하게 사용할 수 있게 합니다. 768px에서 태블릿 간격과 열을 조정하고, 1024px부터 넓은 화면의 다열 배치를 사용합니다. `clamp()`는 중간 너비에서 글자와 여백이 급격히 바뀌지 않도록 합니다.
- 작은 화면부터 설계하는 이유는 제한된 폭에서 콘텐츠 우선순위, 읽기 순서, 터치하기 쉬운 메뉴를 먼저 결정할 수 있기 때문입니다. 현재 미디어쿼리는 `max-width` 기준으로 구성되어 있지만, 각 breakpoint에서 같은 원칙(핵심 내용 우선, 한 열, 접힌 메뉴)을 적용합니다.

### 이벤트 → 상태 → 화면 갱신

`js/main.js`의 `STATE`는 테마, 모바일 메뉴 열림 여부, GitHub 요청 상태와 저장소 목록, 폼 유효성을 한곳에 기록합니다.

1. 다크 모드 버튼 이벤트가 `STATE.theme`을 바꾸고 `body.dataset.theme`과 버튼 문구를 갱신한 뒤 `portfolio-theme`에 저장합니다. 다음 로드에서 저장된 테마를 복원합니다.
2. 저장소 요청이 `STATE.projectStatus`를 `loading`, `success`, `empty`, `error`로 바꿉니다. `renderProjects()`는 비포크·비보관 저장소를 골라 카드 HTML로 변환하고, 실패 시 재시도 UI를 그립니다.
3. 폼 제출 이벤트는 입력값을 검증해 `STATE.formValid`와 필드별 오류 문구를 갱신합니다. 입력 이벤트가 발생하면 해당 필드 오류를 지우고 다음 검증을 받습니다.
4. 메뉴 버튼 이벤트는 `STATE.menuOpen`과 `aria-expanded`, 메뉴의 클래스를 함께 갱신합니다.

### 이벤트 리스너와 파일 역할

인라인 `onclick` 대신 `addEventListener()`를 사용하면 HTML에는 구조와 문구가 남고, JavaScript에는 동작이 모입니다. 이벤트 연결 위치를 검색하기 쉽고 같은 요소에 동작을 추가하거나 제거할 때 마크업과 로직을 따로 관리할 수 있습니다. `defer`로 문서를 읽은 뒤 스크립트를 실행합니다.

- `index.html`: 콘텐츠 의미 구조와 외부 자산 연결
- `css/style.css`: 색상·글꼴 변수, 레이아웃, 테마 및 화면 크기별 표현
- `js/main.js`: 사용자 이벤트, `STATE` 갱신, DOM 렌더링과 GitHub 요청
- `images/profile_d_svg.svg`: About 영역에 사용하는 프로필 일러스트

### GitHub API 상태 처리

요청을 시작하면 로딩 문구를 표시합니다. HTTP 응답이 성공이면 저장소 배열을 받아 카드로 바꾸고, 표시할 공개 저장소가 없으면 빈 상태를 표시합니다. HTTP 오류나 네트워크 예외는 `catch`에서 오류 문구와 다시 시도 버튼으로 안내합니다. 공개 API의 요청 제한에 걸려도 동일한 오류 경로로 처리됩니다.
