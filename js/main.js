const GITHUB_USERNAME = 'sunnybyeol';
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=8`;
const body = document.body;
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeToggle = document.querySelector('.theme-toggle');
const projectGrid = document.querySelector('#project-grid');
const projectFilters = document.querySelector('#project-filters');
const repoCount = document.querySelector('#repo-count');
const backToTop = document.querySelector('.back-to-top');
const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const contactSubmit = contactForm.querySelector('[type=submit]');
const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)'); //미디어 쿼리로 시스템 설정을 감지
const savedTheme = localStorage.getItem('portfolio-theme');

// 한 화면에서 공유되는 상태를 모아, 각 이벤트가 무엇을 바꾸는지 쉽게 추적합니다.
const STATE = {
  // Bonus 4: use the system preference unless a saved choice exists.
  theme: savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (systemThemeQuery.matches ? 'dark' : 'light'),
  menuOpen: false,
  projectStatus: 'idle',
  projectFilter: 'all',
  formStatus: 'idle',
  repositories: [],
  formValid: false,
};
body.dataset.theme = STATE.theme;
const renderThemeControl = () => {
  const isDark = body.dataset.theme === 'dark';
  themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀' : '☾';
  themeToggle.querySelector('.theme-label').textContent = isDark ? '라이트 모드' : '다크 모드';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};
renderThemeControl();
// Bonus 2: HTML keeps the full title as a no-JS fallback; reduced-motion skips the typing animation.
const heroTyping = document.querySelector('#hero-typing');
const fullHeroText = '쓸모 있는 웹으로.';
const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)'); //prefers-reduced-motion: reduce 모션 최소화(타이핑효과 없음)
if (heroTyping && !reduceMotionQuery.matches) {
  heroTyping.textContent = '';
  heroTyping.classList.add('is-typing');
  let typedCharacters = 0;
  const typingTimer = window.setInterval(() => {
    typedCharacters += 1;
    heroTyping.textContent = Array.from(fullHeroText).slice(0, typedCharacters).join('');
    if (typedCharacters >= Array.from(fullHeroText).length) {
      window.clearInterval(typingTimer);
      heroTyping.classList.remove('is-typing');
    }
  }, 85);
}
themeToggle.addEventListener('click', () => {
  // 이벤트 → STATE 갱신 → DOM/테마 렌더링 → 다음 방문을 위해 저장
  STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
  body.dataset.theme = STATE.theme;
  localStorage.setItem('portfolio-theme', STATE.theme);
  renderThemeControl();
});

// Bonus 4: follow system theme changes only until the user chooses a theme manually.
const followSystemTheme = (event) => {
  if (localStorage.getItem('portfolio-theme')) return;
  STATE.theme = event.matches ? 'dark' : 'light';
  body.dataset.theme = STATE.theme;
  renderThemeControl();
};
if (typeof systemThemeQuery.addEventListener === 'function') systemThemeQuery.addEventListener('change', followSystemTheme);
else systemThemeQuery.addListener(followSystemTheme);
menuToggle.addEventListener('click', () => {
  STATE.menuOpen = !STATE.menuOpen;
  menuToggle.setAttribute('aria-expanded', String(STATE.menuOpen));
  menuToggle.setAttribute('aria-label', STATE.menuOpen ? '메뉴 닫기' : '메뉴 열기');
  navLinks.classList.toggle('is-open');
});
navLinks.addEventListener('click', (event) => {
  const clickedLink = event.target instanceof Element ? event.target.closest('a') : null;
  if (!clickedLink || !navLinks.contains(clickedLink)) return;
  STATE.menuOpen = false;
  navLinks.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
});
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
// Bonus 1: filter() excludes forked/archived repositories and applies the selected language.
const getLanguageName = (repository) => repository.language || '기타';
const renderProjectFilters = () => {
  const languages = [...new Set(STATE.repositories.map(getLanguageName))].sort((a, b) => a.localeCompare(b, 'ko'));
  const filters = [['all', '모든 언어', STATE.repositories.length], ...languages.map((language) => [language, language, STATE.repositories.filter((repository) => getLanguageName(repository) === language).length])];
  projectFilters.innerHTML = filters.map(([value, label, count]) => `<button class="filter-button${STATE.projectFilter === value ? ' is-active' : ''}" type="button" data-language="${escapeHTML(value)}" aria-pressed="${STATE.projectFilter === value}">${escapeHTML(label)} <span>${count}</span></button>`).join('');
  projectFilters.hidden = languages.length === 0;
};
const renderVisibleProjects = () => {
  const matchingRepos = STATE.repositories.filter((repository) => STATE.projectFilter === 'all' || getLanguageName(repository) === STATE.projectFilter);
  const visibleRepos = matchingRepos.slice(0, 6);
  repoCount.textContent = `${visibleRepos.length} / ${matchingRepos.length} PROJECT${matchingRepos.length === 1 ? '' : 'S'}`;
  if (!visibleRepos.length) {
    STATE.projectStatus = 'empty';
    projectGrid.innerHTML = `<div class="project-state"><p>${STATE.projectFilter === 'all' ? '표시할 프로젝트가 없습니다.' : `${escapeHTML(STATE.projectFilter)} 프로젝트가 없습니다.`}</p></div>`;
    projectGrid.setAttribute('aria-busy', 'false');
    return;
  }
  STATE.projectStatus = 'success';
  projectGrid.innerHTML = visibleRepos.map(({ name, description, html_url, language, stargazers_count, updated_at }) => `
    <article class="project-card"><div class="project-card-top"><span class="folder-icon" aria-hidden="true">▱</span><a class="repo-link" href="${escapeHTML(html_url)}" target="_blank" rel="noreferrer" aria-label="${escapeHTML(name)} 저장소 열기">↗</a></div>
    <h3>${escapeHTML(name)}</h3><p>${escapeHTML(description || '차근차근 배운 내용을 기록한 프로젝트입니다.')}</p>
    <div class="project-card-bottom"><span>${language ? `<i class="language-dot"></i>${escapeHTML(language)}` : '기타'}</span><span class="repo-stars">★ ${Number(stargazers_count) || 0} · ${new Date(updated_at).toLocaleDateString('ko-KR')}</span></div></article>`).join('');
  projectGrid.setAttribute('aria-busy', 'false');
};
const renderProjects = (repos) => {
  STATE.repositories = repos.filter(({ fork, archived }) => !fork && !archived);
  STATE.projectFilter = 'all';
  renderProjectFilters();
  renderVisibleProjects();
};
projectFilters.addEventListener('click', (event) => {
  const filterButton = event.target instanceof Element ? event.target.closest('button[data-language]') : null;
  if (!filterButton || !projectFilters.contains(filterButton)) return;
  STATE.projectFilter = filterButton.dataset.language;
  projectFilters.querySelectorAll('button[data-language]').forEach((button) => {
    const isActive = button.dataset.language === STATE.projectFilter;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderVisibleProjects();
});
const showProjectError = () => {
  STATE.projectStatus = 'error';
  projectFilters.hidden = true;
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
  setFieldError(input, error, ''); formStatus.textContent = ''; formStatus.classList.remove('is-error');
}));
// Bonus 3: validate first, then submit the form to Formspree and report its result.
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const [nameField, emailField, messageField] = fields;
  const [name, email, message] = fields.map(({ input }) => input.value.trim());
  const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  setFieldError(nameField.input, nameField.error, name ? '' : '이름을 입력해주세요.');
  setFieldError(emailField.input, emailField.error, !email ? '이메일을 입력해주세요.' : emailOK ? '' : '올바른 이메일 주소를 입력해주세요.');
  setFieldError(messageField.input, messageField.error, message ? '' : '메시지를 입력해주세요.');
  if (!name || !emailOK || !message) {
    STATE.formValid = false;
    STATE.formStatus = 'invalid';
    formStatus.textContent = '입력 내용을 확인해주세요.';
    fields.find(({ input }) => input.getAttribute('aria-invalid') === 'true')?.input.focus();
    return;
  }
  STATE.formValid = true;
  const formEndpoint = contactForm.getAttribute('action') || '';
  if (!formEndpoint || formEndpoint.includes('YOUR_FORM_ID')) {
    STATE.formStatus = 'setup-required';
    formStatus.classList.add('is-error');
    formStatus.textContent = '실제 전송을 위해 Formspree에서 받은 주소를 index.html의 form action에 입력해 주세요.';
    return;
  }
  STATE.formStatus = 'submitting';
  formStatus.classList.remove('is-error');
  formStatus.textContent = '메시지를 전송하고 있어요…';
  contactSubmit.disabled = true;
  contactForm.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(formEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(contactForm),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = result.errors?.map(({ message: errorMessage }) => errorMessage).join(' ');
      throw new Error(detail || '전송하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    }
    STATE.formStatus = 'success';
    formStatus.textContent = '메시지를 보냈어요. 확인 후 답변드릴게요.';
    contactForm.reset();
  } catch (error) {
    STATE.formStatus = 'error';
    formStatus.classList.add('is-error');
    formStatus.textContent = error.message || '전송 중 문제가 생겼습니다. 네트워크를 확인하고 다시 시도해 주세요.';
  } finally {
    contactSubmit.disabled = false;
    contactForm.removeAttribute('aria-busy');
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();
