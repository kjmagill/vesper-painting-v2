(() => {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  document.documentElement.classList.toggle('installed-app', installed);
  let registration;
  let refreshing = false;
  let formChanged = false;
  document.querySelectorAll('form').forEach(form => form.addEventListener('input', () => { formChanged = true; }));

  const notice = document.createElement('div');
  notice.className = 'app-notice';
  notice.hidden = true;
  const message = document.createElement('span');
  message.setAttribute('role', 'status');
  const updateButton = document.createElement('button');
  updateButton.type = 'button';
  updateButton.textContent = 'Update now';
  updateButton.hidden = true;
  notice.append(message, updateButton);
  document.body.append(notice);
  const showStatus = text => { notice.hidden = false; message.textContent = text; };
  function syncStatus() {
    updateButton.hidden = !navigator.onLine || !registration?.waiting;
    if (!navigator.onLine) showStatus('You’re offline. Saved pages are available; live reviews need a connection.');
    else if (registration?.waiting) showStatus('A site update is ready.');
    else { notice.hidden = true; message.textContent = ''; }
  }
  window.addEventListener('online', syncStatus);
  window.addEventListener('offline', syncStatus);
  syncStatus();

  // Leave an updated worker waiting until the visitor chooses to refresh.
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(reg => {
      registration = reg;
      syncStatus();
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') syncStatus();
        });
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) reg.update().catch(() => {});
      });
    }).catch(() => { /* The online site still works when storage is unavailable. */ });
  }

  const indicator = document.createElement('div');
  indicator.className = 'pull-refresh';
  indicator.hidden = true;
  indicator.setAttribute('role', 'status');
  document.body.append(indicator);
  const movingElements = [...document.body.children].filter(element =>
    !['SCRIPT', 'LINK'].includes(element.tagName) && element !== indicator && element !== notice);
  function movePage(pixels, dragging = false) {
    document.documentElement.classList.toggle('pull-dragging', dragging);
    movingElements.forEach(element => {
      element.classList.add('pull-surface');
      element.style.setProperty('--pull-offset', pixels + 'px');
    });
    indicator.style.setProperty('--pull-reveal', pixels + 'px');
  }
  function resetPull() { movePage(0); indicator.hidden = true; indicator.textContent = ''; }
  async function refresh() {
    if (refreshing) return;
    if (formChanged && !window.confirm('Refresh this page? Your unsent form entries will be cleared.')) { resetPull(); return; }
    if (!navigator.onLine) { resetPull(); syncStatus(); return; }
    refreshing = true;
    indicator.hidden = false;
    indicator.textContent = 'Refreshing…';
    if (installed) movePage(76);
    try {
      // This uncached probe also detects failed connections when onLine is inaccurate.
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      try {
        const response = await fetch('/site.webmanifest?refresh=' + Date.now(), { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Connection unavailable');
      } finally { clearTimeout(timeout); }
      await registration?.update().catch(() => {});
      if (registration?.waiting) {
        await new Promise((resolve, reject) => {
          const changed = () => { clearTimeout(timer); resolve(); };
          const timer = setTimeout(() => { navigator.serviceWorker.removeEventListener('controllerchange', changed); reject(new Error('Update timed out')); }, 8000);
          navigator.serviceWorker.addEventListener('controllerchange', changed, { once: true });
          registration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' });
        });
      }
      location.reload();
    } catch {
      refreshing = false;
      resetPull();
      showStatus('Could not refresh. Check your connection and try again.');
    }
  }
  updateButton.addEventListener('click', refresh);
  if (!installed) return;

  const refreshButton = document.createElement('button');
  refreshButton.type = 'button';
  refreshButton.className = 'app-refresh-button';
  refreshButton.textContent = '↻ Refresh page';
  refreshButton.addEventListener('click', refresh);
  document.querySelector('.masthead nav')?.append(refreshButton);

  // Own only single-finger downward gestures that begin at the page top.
  // Ignore controls, dialogs, open menus, and independently scrollable content.
  let start = null;
  let distance = 0;
  const threshold = 120;
  const revealThreshold = 32;
  let topSince = window.scrollY <= 0 ? Date.now() : Infinity;
  window.addEventListener('scroll', () => {
    if (window.scrollY > 0) topSince = Infinity;
    else if (topSince === Infinity) topSince = Date.now();
  }, { passive: true });
  function excluded(target) {
    if (!(target instanceof Element)) return true;
    if (target.closest('a, button, input, textarea, select, summary, [contenteditable], dialog') || document.querySelector('dialog[open], .masthead nav.is-open')) return true;
    for (let node = target; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY + style.overflowX) && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth)) return true;
    }
    return false;
  }
  document.addEventListener('touchstart', event => {
    start = null; distance = 0;
    if (refreshing || event.touches.length !== 1 || window.scrollY > 0 || Date.now() - topSince < 300 || excluded(event.target)) return;
    start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  document.addEventListener('touchmove', event => {
    if (!start) return;
    if (event.touches.length !== 1 || window.scrollY > 0) { start = null; resetPull(); return; }
    const dx = event.touches[0].clientX - start.x;
    const dy = event.touches[0].clientY - start.y;
    if (dy < 0 || Math.abs(dx) > Math.abs(dy)) { start = null; resetPull(); return; }
    distance = Math.min(dy, 150);
    if (distance < revealThreshold) { if (!indicator.hidden) resetPull(); return; }
    if (event.cancelable) event.preventDefault();
    indicator.hidden = false;
    movePage(Math.min(88, (distance - revealThreshold) * .7), true);
    const text = distance >= threshold ? 'Release to refresh' : 'Pull down to refresh';
    if (indicator.textContent !== text) indicator.textContent = text;
  }, { passive: false });
  document.addEventListener('touchend', () => {
    const ready = start && distance >= threshold;
    start = null; distance = 0;
    if (ready) refresh(); else if (!refreshing) resetPull();
  }, { passive: true });
  document.addEventListener('touchcancel', () => { start = null; distance = 0; if (!refreshing) resetPull(); }, { passive: true });
})();
