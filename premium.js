// Keep navigation available without JavaScript; enhance it only after setup.
const masthead = document.querySelector('.masthead');
const navigation = masthead?.querySelector('nav');
if (navigation) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'menu-toggle';
  toggle.textContent = 'Menu +';
  navigation.id = 'main-navigation';
  toggle.setAttribute('aria-controls', navigation.id);
  toggle.setAttribute('aria-expanded', 'false');
  const setOpen = (open) => {
    navigation.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close menu' : 'Menu +';
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  masthead.insertBefore(toggle, navigation);
  masthead.classList.add('menu-ready');
  masthead.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  const mobile = matchMedia('(max-width: 900px)');
  mobile.addEventListener('change', () => {
    if (mobile.matches && navigation.contains(document.activeElement)) toggle.focus();
    if (!mobile.matches && document.activeElement === toggle) navigation.querySelector('a').focus();
    setOpen(false);
  });
  navigation.querySelectorAll('a:not(.btn)').forEach((link) => {
    const url = new URL(link.href);
    if (url.pathname === location.pathname && !url.hash) link.setAttribute('aria-current', 'page');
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
