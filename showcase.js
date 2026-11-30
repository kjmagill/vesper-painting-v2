// Rotation stops while visitors interact, and respects reduced-motion preferences.
const gallery = document.querySelector('.showcase');
if (gallery) {
  const slides = [...gallery.querySelectorAll('figure')];
  const pause = gallery.querySelector('[data-pause]');
  const controls = pause.parentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let paused = motion.matches;
  let timer;
  slides.forEach((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
  });
  const announcement = document.createElement('span');
  announcement.className = 'carousel-announcement';
  announcement.setAttribute('role', 'status');
  gallery.append(announcement);
  const render = () => {
    slides.forEach((slide, i) => {
      const entering = i === index && slide.hidden;
      slide.hidden = i !== index;
      slide.classList.toggle('is-entering', entering);
    });
    gallery.querySelector('[data-count]').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    pause.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
  };
  const schedule = () => {
    clearInterval(timer);
    if (!paused && !document.hidden && !controls.matches(':hover') && !gallery.contains(document.activeElement)) {
      timer = setInterval(() => { index = (index + 1) % slides.length; render(); }, 6500);
    }
  };
  const move = (step) => {
    index = (index + step + slides.length) % slides.length;
    render(); schedule();
    announcement.textContent = `Image ${index + 1} of ${slides.length}: ${slides[index].querySelector('img').alt}`;
  };
  gallery.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  gallery.querySelector('[data-next]').addEventListener('click', () => move(1));
  pause.addEventListener('click', () => { paused = !paused; render(); schedule(); });
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  controls.addEventListener('mouseenter', schedule);
  controls.addEventListener('mouseleave', schedule);
  gallery.addEventListener('focusin', schedule);
  gallery.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; render(); schedule(); });
  render(); schedule();
}
