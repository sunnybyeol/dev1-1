# JH — 작은 아이디어를 웹으로

순수 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다. 시맨틱 마크업, Grid/Flexbox, DOM 이벤트, 상태별 렌더링, 비동기 fetch를 한 프로젝트에서 연습합니다.

## 구성과 기능

- `index.html`: Hero, About, Skills, Projects, Contact, Footer
- `css/style.css`: CSS 변수, 다크 테마, 768px/1024px 반응형 레이아웃
- `js/main.js`: 모바일 메뉴, 시스템/수동 다크 모드, Hero 타이핑, 언어별 프로젝트 필터, Formspree 전송과 폼 검증, 스크롤 UI
- `images/profile_d_svg.svg`: About 영역에서 사용하는 프로필 일러스트
- 시스템 설정은 `prefers-color-scheme`으로 읽고, 직접 선택한 테마는 `portfolio-theme` 로컬스토리지 값으로 저장해 다음 방문에도 우선 적용합니다.
- GitHub 저장소는 비포크·비보관 항목 중 최근 갱신 순 6개를 표시합니다. `filter()`로 대상 저장소를 고르고 `map()`으로 카드 마크업을 만듭니다.
- 상단 내비게이션 변화 기준은 60px, 맨 위 버튼 기준은 300px입니다.
- 스크롤 애니메이션은 Intersection Observer `threshold: 0.2`를 사용합니다.
- 연락 폼은 필수 항목과 이메일 형식을 검사한 뒤 Formspree로 실제 이메일을 전송합니다. `index.html`의 Formspree endpoint를 설정해야 전송됩니다.
- `prefers-reduced-motion` 설정을 존중합니다.

## 기술

HTML5 · CSS3 · Vanilla JavaScript · GitHub REST API

## 배포

GitHub Pages는 저장소의 `main` 브랜치에서 배포합니다.

- 본인 저장소 URL: [https://github.com/sunnybyeol/dev1-1](https://github.com/sunnybyeol/dev1-1)
- GitHub Pages 배포 후 URL: [https://sunnybyeol.github.io/dev1-1/](https://sunnybyeol.github.io/dev1-1/)
- 배포 설정: [GitHub Pages 설정](https://github.com/sunnybyeol/dev1-1/settings/pages)

## 코드 설계 설명

### HTML 시맨틱 태그를 선택한 기준

- `<header>`와 `<nav>`는 사이트 상단의 공통 영역과 페이지 이동 링크를 나타냅니다.
- `<main>`은 페이지의 핵심 내용을 한 번 감싸고, `<section>`은 소개·기술·프로젝트·연락처럼 제목이 있는 주제별 영역을 나눕니다.
- `<article>`은 GitHub에서 받은 저장소 하나를 독립적인 프로젝트 카드로 표현합니다. `<footer>`는 저작권 및 외부 링크를 모읍니다.
- 단순 배치와 스타일 묶음에만 `<div>`를 사용해 문서의 의미와 화면 장식을 구분합니다. 이 구조는 보조 기술이 영역의 역할을 파악하고, 이후 섹션을 추가할 때도 목적을 유지하게 합니다.

### 레이아웃과 반응형 기준

- 네비게이션은 로고와 메뉴를 한 축에서 양 끝에 놓으므로 Flexbox를 사용합니다. 항목 수가 변해도 간격과 정렬을 유지하기 쉽습니다.
- 소개 영역과 프로젝트 카드 목록은 여러 열의 행·열 배치가 필요해 Grid를 씁니다. 프로젝트 카드는 `auto-fit`과 `minmax()`로 사용 가능한 너비에 맞춰 열 수가 바뀝니다.
- 화면 폭에 따라 역할을 나눕니다. 420px 이하에서는 버튼과 카드 간격을 좁혀 작은 휴대전화에서 가로 넘침을 막고, 768px 이하에서는 콘텐츠를 한 열로 쌓고 햄버거 메뉴를 사용합니다. 768px부터 태블릿용 열과 간격을 조정하고, 1024px 이상에서는 넓은 화면의 다열 구성을 사용합니다. `clamp()`와 `auto-fit`/`minmax()`는 중간 너비에서도 글자와 카드 열이 부드럽게 바뀌게 합니다.
- 모바일 우선은 작은 화면에서 먼저 필요한 콘텐츠와 조작을 정하고, 넓은 화면 전용 스타일을 나중에 더해 초기 CSS 범위를 줄이는 설계 원칙입니다. 이 저장소의 CSS는 공통 스타일 뒤에 `max-width` 미디어쿼리로 태블릿·모바일 배치를 조정합니다. 단일 CSS 파일을 모두 내려받으므로 실제 다운로드 바이트가 줄지는 않지만, 작은 화면에서 단일 열과 접힌 메뉴를 적용해 재배치와 페인트 부담을 줄이고 핵심 콘텐츠를 우선 보여줍니다. `prefers-reduced-motion`을 선택한 사용자에게는 애니메이션도 최소화합니다.
### 이벤트 → 상태 → 화면 갱신

`js/main.js`의 `STATE`는 테마, 모바일 메뉴 열림 여부, GitHub 요청 상태와 저장소 목록, 선택한 프로젝트 언어, 폼 유효성 및 전송 상태를 한곳에 기록합니다.

1. 다크 모드 버튼 이벤트가 `STATE.theme`을 바꾸고 `body.dataset.theme`과 버튼 문구를 갱신한 뒤 `portfolio-theme`에 저장합니다. 다음 로드에서 저장된 테마를 복원합니다.
2. 저장소 요청이 `STATE.projectStatus`를 `loading`, `success`, `empty`, `error`로 바꿉니다. `renderProjects()`는 비포크·비보관 저장소를 골라 카드 HTML로 변환하고, 실패 시 재시도 UI를 그립니다.
3. 폼 제출 이벤트는 입력값을 검증해 `STATE.formValid`와 필드별 오류 문구를 갱신합니다. 입력 이벤트가 발생하면 해당 필드 오류를 지우고 다음 검증을 받습니다.
4. 메뉴 버튼 이벤트는 `STATE.menuOpen`과 `aria-expanded`, 메뉴의 클래스를 함께 갱신합니다.
5. Hero 타이핑은 `prefers-reduced-motion`을 먼저 확인하고, 프로젝트 언어 버튼은 `STATE.projectFilter`를 바꿔 목록을 다시 렌더링합니다.
6. 연락 폼은 검증 결과와 Formspree 전송 상태를 `STATE.formStatus`에 기록합니다.

### 이벤트 리스너와 파일 역할

인라인 `onclick` 대신 `addEventListener()`를 사용하면 HTML에는 구조와 문구가 남고, JavaScript에는 동작이 모여 수정 위치를 찾기 쉽습니다. 메뉴 링크에는 각 링크마다 리스너를 붙이지 않고 부모인 `.nav-links`에 클릭 리스너 하나를 둡니다. 클릭 이벤트 버블링을 이용해 실제 클릭된 링크를 `closest('a')`로 찾는 이벤트 위임 방식이라, 링크가 추가되어도 리스너를 새로 붙일 필요가 없고 같은 동작의 연결과 해제를 한 곳에서 관리합니다. `defer`로 문서를 읽은 뒤 스크립트를 실행합니다.

- `index.html`: 콘텐츠 의미 구조와 외부 자산 연결
- `css/style.css`: 색상·글꼴 변수, 레이아웃, 테마 및 화면 크기별 표현
- `js/main.js`: 사용자 이벤트, `STATE` 갱신, DOM 렌더링과 GitHub 요청
- `images/profile_d_svg.svg`: About 영역에 사용하는 프로필 일러스트

### GitHub API 상태 처리

요청을 시작하면 로딩 문구를 표시합니다. HTTP 응답이 성공이면 저장소 배열을 받아 카드로 바꾸고, 표시할 공개 저장소가 없으면 빈 상태를 표시합니다. HTTP 오류나 네트워크 예외는 `catch`에서 오류 문구와 다시 시도 버튼으로 안내합니다. 공개 API의 요청 제한에 걸려도 동일한 오류 경로로 처리됩니다.


## 보너스 과제

### 1. 언어별 GitHub 프로젝트 필터

`index.html`의 Projects 섹션에 `#project-filters` 버튼 영역을 추가했습니다. `js/main.js`는 GitHub 응답에서 언어별 버튼을 만들고, 클릭 이벤트 위임으로 선택 언어를 `STATE.projectFilter`에 저장합니다. `filter()`가 포크·보관 저장소와 선택한 언어를 걸러내며, 현재 언어의 개수와 카드를 함께 갱신합니다. 언어가 지정되지 않은 저장소는 `기타`로 모읍니다.

### 2. Hero 타이핑 효과

Hero 제목의 전체 문구는 HTML에 기본값으로 남겨 JavaScript가 실행되지 않아도 읽을 수 있게 했습니다. `js/main.js`가 `#hero-typing`에 한 글자씩 표시하고, CSS의 커서 애니메이션을 더합니다. 시스템에서 `prefers-reduced-motion: reduce`를 선택한 경우에는 타이핑 애니메이션 없이 문구를 바로 보여줍니다.

### 3. Formspree 실제 이메일 전송

연락 폼은 입력값을 검사한 뒤 `fetch()`와 `FormData`로 Formspree에 제출합니다. 전송 중 버튼을 비활성화하고 성공·실패 메시지를 표시합니다. 실제 사용 전에 Formspree에서 새 폼을 만든 다음 발급된 주소의 ID를 `index.html`의 `action="https://formspree.io/f/xyejpebp"`로 연결됩니다. 빈칸일때는 보너스 미션 젼 공백으로 보내지지 않습니다.(현재 메일발송) 현재 placeholder 상태에서는 안내 문구를 보여주며 입력 내용을 외부로 보내지 않습니다.

### 4. 시스템 다크 모드 감지

`js/main.js`는 `window.matchMedia('(prefers-color-scheme: dark)')`로 첫 방문의 시스템 색상 설정을 읽고, 시스템 설정이 바뀌면 테마도 갱신합니다. 사용자가 테마 버튼을 누르면 선택값을 `portfolio-theme`에 저장해 시스템 설정 대신 그 선택을 유지합니다. 저장된 선택을 지우면 시스템 설정을 다시 따릅니다.

### 화면
- `메인화면`
<img width="2560" height="1463" alt="main" src="images/main.png" />

- `메인화면 다크`
<img width="2560" height="1448" alt="main_dark" src="images/main_dark.png" />

- `메인화면 모바일`
<img width="550" height="1218" alt="main_m" src="images/main_m.png" />

- `메인화면 모바일 다크`
<img width="526" height="1212" alt="main_dark_m" src="images/main_dark_m.png" />

- `메인화면 타이핑효과(보너스 미션)`
<img width="2560" height="1346" alt="main_ti" src="images/main_ti.png" />

- `git 불러오는중`
<img width="2560" height="1346" alt="main_loading" src="images/main_loading.png" />

- `메일 공백일 경우 메시지 출력`
<img width="2560" height="1347" alt="mail_blank" src="images/mail_blank.png" />

- `메일 형식 오류 메시지 출력`
<img width="2560" height="1341" alt="mail_error" src="images/mail_error.png" />

- `메일 전송 메시지 출력(보너스미션 이전)`
<img width="2560" height="1346" alt="mail_message" src="images/mail_message.png" />

- `메일 전송 완료 메시지 출력(보너스 미션)`
<img width="2560" height="1346" alt="mail_message" src="images/mail_send.png" />

- `메일 전송 확인(보너스 미션)`
<img width="2560" height="1346" alt="mail_message" src="images/mail_chk.png" />
