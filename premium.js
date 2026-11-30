// Keep navigation available without JavaScript; enhance it only after setup.
const masthead = document.querySelector('.masthead');
const navigation = masthead?.querySelector('nav');
if (navigation) {
  const menuIntro = document.createElement('p');
  menuIntro.className = 'menu-intro';
  menuIntro.textContent = 'Your home. A fresh start.';
  navigation.prepend(menuIntro);
  navigation.querySelectorAll('a:not(.btn):not(.header-call)').forEach((link) => {
    const arrow = document.createElement('span');
    arrow.className = 'menu-link-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '\u2197\uFE0E';
    link.append(arrow);
  });
  const call = navigation.querySelector('.header-call');
  if (call) {
    const label = document.createElement('span');
    label.className = 'menu-call-label';
    label.textContent = 'Talk with Matt';
    call.prepend(label);
  }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  const toggleLabel = document.createElement('span');
  toggleLabel.textContent = 'Menu';
  const toggleIcon = document.createElement('span');
  toggleIcon.className = 'menu-icon';
  toggleIcon.setAttribute('aria-hidden', 'true');
  toggle.append(toggleLabel, toggleIcon);
  navigation.id = 'main-navigation';
  toggle.setAttribute('aria-controls', navigation.id);
  toggle.setAttribute('aria-expanded', 'false');
  const setOpen = (open) => {
    navigation.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Close menu' : 'Menu';
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  toggle.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpen(true);
    navigation.querySelector('a').focus();
  });
  masthead.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      if (!masthead.contains(document.activeElement)) setOpen(false);
    });
  });
  masthead.insertBefore(toggle, navigation);
  masthead.classList.add('menu-ready');
  masthead.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    setOpen(false);
    const target = new URL(link.href);
    if (target.hash && (target.pathname === location.pathname || (target.pathname.endsWith('/index.html') && location.pathname === '/'))) {
      const section = document.getElementById(target.hash.slice(1));
      if (section) {
        section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener('click', (event) => {
    if (!masthead.contains(event.target)) setOpen(false);
  });
  const mobile = matchMedia('(max-width: 900px)');
  mobile.addEventListener('change', () => {
    if (mobile.matches && navigation.contains(document.activeElement)) toggle.focus();
    if (!mobile.matches && document.activeElement === toggle) navigation.querySelector('a').focus();
    setOpen(false);
  });
  navigation.querySelectorAll('a:not(.btn)').forEach((link) => {
    const url = new URL(link.href);
    const normalize = (path) => path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '');
    if (url.origin === location.origin && normalize(url.pathname) === normalize(location.pathname) && !url.hash) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

// The delivery endpoint will be connected before launch. Never imply a request was sent.
const quoteForm = document.querySelector('#quote-form');
quoteForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;
  const status = document.querySelector('#form-status');
  status.textContent = 'Your details are ready, but online delivery is not connected yet. Please call 609.408.2172 or email hello@vesperpainting.com. Nothing has been sent.';
});

// Regular image links remain usable if scripting or dialog support is unavailable.
const photoDialog = document.querySelector('.photo-dialog');
if (photoDialog && typeof photoDialog.showModal === 'function') {
  document.querySelectorAll('[data-project-photo]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = photoDialog.querySelector('img');
      image.src = link.href;
      image.alt = link.closest('article').querySelector('img').alt;
      photoDialog.querySelector('figcaption').textContent = link.dataset.photoCaption;
      photoDialog.showModal();
    });
  });
  photoDialog.querySelector('button').addEventListener('click', () => photoDialog.close());
  photoDialog.addEventListener('click', (event) => {
    if (event.target !== photoDialog) return;
    const box = photoDialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) photoDialog.close();
  });
}
// Native details remain fully usable without JavaScript; filters are progressive enhancement.
const faqFilters = document.querySelector('.faq-filters');
if (faqFilters) {
  const items = [...document.querySelectorAll('[data-faq-topic]')];
  const buttons = [...faqFilters.querySelectorAll('button')];
  faqFilters.hidden = false;
  buttons.forEach((button) => button.addEventListener('click', () => {
    const topic = button.dataset.faqFilter;
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    items.forEach((item) => { item.hidden = topic !== 'all' && item.dataset.faqTopic !== topic; });
    document.querySelector('.faq-count').textContent = `${items.filter((item) => !item.hidden).length} questions`;
  }));
}
document.querySelectorAll('[data-current-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

// Give repeated gallery links meaningful names and explicit phone-size controls.
document.querySelectorAll('[data-project-photo]').forEach((link) => {
  link.setAttribute('aria-label', `View photo: ${link.dataset.photoCaption}`);
});
const projectGrid = document.querySelector('.project-grid');
if (projectGrid) {
  const controls = document.createElement('div');
  controls.className = 'gallery-nav';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Browse project photos');
  [-1, 1].forEach((direction) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = direction < 0 ? '\u2190' : '\u2192';
    button.setAttribute('aria-label', direction < 0 ? 'Scroll to previous project' : 'Scroll to next project');
    button.addEventListener('click', () => {
      const card = projectGrid.querySelector('article');
      projectGrid.scrollBy({ left: direction * (card.getBoundingClientRect().width + parseFloat(getComputedStyle(projectGrid).columnGap)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
    controls.append(button);
  });
  projectGrid.before(controls);
}
