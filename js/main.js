const GITHUB_USERNAME = 'sunnybyeol';
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=8`;
const body = document.body;
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const projectGrid = document.querySelector('#project-grid');
const repoCount = document.querySelector('#repo-count');
const backToTop = document.querySelector('.back-to-top');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

// 한 화면에서 공유되는 상태를 모아, 각 이벤트가 무엇을 바꾸는지 쉽게 추적합니다.
const STATE = {
  theme: localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light',
  menuOpen: false,
  projectStatus: 'idle',
  repositories: [],
  formValid: false,
};
if (STATE.theme === 'dark') body.dataset.theme = STATE.theme;
const renderThemeControl = () => {
  const isDark = body.dataset.theme === 'dark';
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀' : '☾';
  themeToggle.querySelector('.theme-label').textContent = isDark ? '라이트 모드' : '다크 모드';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};
renderThemeControl();
themeToggle.addEventListener('click', () => {
  // 이벤트 → STATE 갱신 → DOM/테마 렌더링 → 다음 방문을 위해 저장
  STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
  body.dataset.theme = STATE.theme;
  localStorage.setItem('portfolio-theme', STATE.theme);
  renderThemeControl();
});

menuToggle.addEventListener('click', () => {
  STATE.menuOpen = !STATE.menuOpen;
  menuToggle.setAttribute('aria-expanded', String(STATE.menuOpen));
  menuToggle.setAttribute('aria-label', STATE.menuOpen ? '메뉴 닫기' : '메뉴 열기');
  navLinks.classList.toggle('is-open');
});
document.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', () => {
  STATE.menuOpen = false;
  navLinks.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
}));
document.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
  const target = document.querySelector(link.getAttribute('href'));
  if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
}));
const updateScrollUI = () => {
  header.classList.toggle('is-scrolled', window.scrollY >= 60);
  backToTop.classList.toggle('is-visible', window.scrollY >= 300);
};
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const revealObserver = new IntersectionObserver((entries, observer) => entries.forEach(({ isIntersecting, target }) => {
  if (isIntersecting) { target.classList.add('is-visible'); observer.unobserve(target); }
}), { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const renderProjects = (repos) => {
  const visibleRepos = repos.filter(({ fork, archived }) => !fork && !archived).slice(0, 6);
  STATE.repositories = visibleRepos;
  repoCount.textContent = `${visibleRepos.length} PROJECT${visibleRepos.length === 1 ? '' : 'S'}`;
  if (!visibleRepos.length) {
    STATE.projectStatus = 'empty';
    projectGrid.innerHTML = '<div class="project-state"><p>표시할 프로젝트가 없습니다.</p></div>';
    projectGrid.setAttribute('aria-busy', 'false'); return;
  }
  STATE.projectStatus = 'success';
  projectGrid.innerHTML = visibleRepos.map(({ name, description, html_url, language, stargazers_count, updated_at }) => `
    <article class="project-card"><div class="project-card-top"><span class="folder-icon" aria-hidden="true">▱</span><a class="repo-link" href="${escapeHTML(html_url)}" target="_blank" rel="noreferrer" aria-label="${escapeHTML(name)} 저장소 열기">↗</a></div>
    <h3>${escapeHTML(name)}</h3><p>${escapeHTML(description || '차근차근 배운 내용을 기록한 프로젝트입니다.')}</p>
    <div class="project-card-bottom"><span>${language ? `<i class="language-dot"></i>${escapeHTML(language)}` : 'OPEN SOURCE'}</span><span class="repo-stars">★ ${Number(stargazers_count) || 0} · ${new Date(updated_at).toLocaleDateString('ko-KR')}</span></div></article>`).join('');
  projectGrid.setAttribute('aria-busy', 'false');
};
const showProjectError = () => {
  STATE.projectStatus = 'error';
  projectGrid.innerHTML = '<div class="project-state"><p>프로젝트를 불러올 수 없습니다.</p><button class="retry-button" type="button">다시 시도 ↻</button></div>';
  repoCount.textContent = '연결 오류'; projectGrid.setAttribute('aria-busy', 'false');
  projectGrid.querySelector('.retry-button').addEventListener('click', loadProjects);
};
async function loadProjects() {
  // fetch 시작 → loading, 응답 배열 변환 → success/empty, 예외 → error 상태로 렌더링
  STATE.projectStatus = 'loading';
  projectGrid.setAttribute('aria-busy', 'true'); repoCount.textContent = '불러오는 중';
  projectGrid.innerHTML = '<div class="project-state"><span class="loader" aria-hidden="true"></span><p>프로젝트를 불러오고 있어요...</p></div>';
  try {
    const response = await fetch(API_URL, { headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error(`GitHub API: ${response.status}`);
    renderProjects(await response.json());
  } catch (error) { showProjectError(); }
}
const profileURL = `https://github.com/${GITHUB_USERNAME}`;
document.querySelector('#github-profile').href = profileURL;
document.querySelector('#footer-github').href = profileURL;
loadProjects();

const fields = ['name', 'email', 'message'].map((id) => ({ input: document.querySelector(`#${id}`), error: document.querySelector(`#${id}-error`) }));
const setFieldError = (input, error, message) => {
  error.textContent = message; input.setAttribute('aria-invalid', String(Boolean(message)));
};
fields.forEach(({ input, error }) => input.addEventListener('input', () => {
  STATE.formValid = false;
  setFieldError(input, error, ''); formStatus.textContent = '';
}));
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const [nameField, emailField, messageField] = fields;
  const [name, email, message] = fields.map(({ input }) => input.value.trim());
  const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  setFieldError(nameField.input, nameField.error, name ? '' : '이름을 입력해주세요.');
  setFieldError(emailField.input, emailField.error, !email ? '이메일을 입력해주세요.' : emailOK ? '' : '올바른 이메일 주소를 입력해주세요.');
  setFieldError(messageField.input, messageField.error, message ? '' : '메시지를 입력해주세요.');
  if (!name || !emailOK || !message) {
    STATE.formValid = false;
    formStatus.textContent = '입력 내용을 확인해주세요.';
    fields.find(({ input }) => input.getAttribute('aria-invalid') === 'true')?.input.focus(); return;
  }
  STATE.formValid = true;
  formStatus.textContent = '확인 완료! 이 데모 폼은 실제 이메일을 전송하지 않습니다.';
  contactForm.reset();
});
document.querySelector('#year').textContent = new Date().getFullYear();
