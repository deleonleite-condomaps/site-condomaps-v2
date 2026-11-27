// Troca os banners dos produtos sozinho (a cada 5 s), com bolinhas e botão de pausa.
// Pausa com o mouse em cima ou foco dentro; com "reduzir movimento" no sistema, só troca pelo clique.
(() => {
  const root = document.querySelector('[data-destaques]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-destaque]')];
  const dots = [...root.querySelectorAll('[data-destaque-dot]')];
  const pauseBtn = root.querySelector('[data-destaque-pause]');
  const INTERVAL_MS = 5000;
  let current = 0;
  let timer = null;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovering = false;

  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('opacity-100', active);
      slide.classList.toggle('opacity-0', !active);
      slide.toggleAttribute('inert', !active);
      if (active) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('w-8', i === current);
      dot.classList.toggle('w-2.5', i !== current);
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (!paused && !hovering) timer = setInterval(() => show(current + 1), INTERVAL_MS);
  };
  const renderPause = () => {
    pauseBtn.setAttribute('aria-label', paused ? 'Retomar troca automática' : 'Pausar troca automática');
    pauseBtn.querySelector('[data-icon-pause]').classList.toggle('hidden', paused);
    pauseBtn.querySelector('[data-icon-play]').classList.toggle('hidden', !paused);
  };

  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {
      show(i);
      start();
    }),
  );
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    renderPause();
    start();
  });
  root.addEventListener('mouseenter', () => {
    hovering = true;
    stop();
  });
  root.addEventListener('mouseleave', () => {
    hovering = false;
    start();
  });
  root.addEventListener('focusin', () => {
    hovering = true;
    stop();
  });
  root.addEventListener('focusout', (event) => {
    if (root.contains(event.relatedTarget)) return;
    hovering = false;
    start();
  });

  renderPause();
  start();
})();
