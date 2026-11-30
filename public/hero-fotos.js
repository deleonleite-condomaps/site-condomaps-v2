// Fotos do topo da home: troca a cada 5 s com fade. Pausa com o mouse em cima, fora da tela, ou pelo botão.
// Com "reduzir movimento" no sistema, começa pausado.
(() => {
  const root = document.querySelector('[data-hero-fotos]');
  if (!root) return;
  const fotos = [...root.querySelectorAll('[data-hero-foto]')];
  const btn = root.querySelector('[data-hero-fotos-pause]');
  const INTERVAL_MS = 5000;
  let atual = 0;
  let timer = null;
  let pausado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hover = false;
  let visivel = true;

  const mostra = (i) => {
    atual = i % fotos.length;
    fotos.forEach((f, k) => {
      f.classList.toggle('opacity-100', k === atual);
      f.classList.toggle('opacity-0', k !== atual);
      // a próxima foto começa a baixar antes de aparecer
      if (k === (atual + 1) % fotos.length) f.loading = 'eager';
    });
  };
  const para = () => {
    clearInterval(timer);
    timer = null;
  };
  const roda = () => {
    para();
    if (!pausado && !hover && visivel) timer = setInterval(() => mostra(atual + 1), INTERVAL_MS);
  };
  const desenhaBotao = () => {
    btn.setAttribute('aria-label', pausado ? 'Retomar troca das fotos' : 'Pausar troca das fotos');
    btn.querySelector('[data-icon-pause]').classList.toggle('hidden', pausado);
    btn.querySelector('[data-icon-play]').classList.toggle('hidden', !pausado);
  };

  btn.addEventListener('click', () => {
    pausado = !pausado;
    desenhaBotao();
    roda();
  });
  root.addEventListener('mouseenter', () => {
    hover = true;
    para();
  });
  root.addEventListener('mouseleave', () => {
    hover = false;
    roda();
  });
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    roda();
  }).observe(root);

  mostra(0);
  desenhaBotao();
  roda();
})();
