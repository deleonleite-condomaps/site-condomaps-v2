/* =========================
SmartMapBackground
Fundo decorativo: mapa urbano estilizado com pontos laranja surgindo, ondas de expansão e conexões
com pulsos de luz. É conceitual: nenhum ponto representa cidade, unidade ou franquia real.
Uso: <Component src="src/components/pages/condomaps/smart-map-background.htm" /> dentro de uma
<section class="relative overflow-hidden">. Ajustes finos: só no objeto CONFIG abaixo.
=========================== */

const CONFIG = {
  width: 1200,
  height: 600,
  seed: 7, // muda o desenho das ruas (sempre igual para o mesmo número: sem "pulo" no carregamento)

  // traçado das ruas (cor vem do CSS: currentColor no componente)
  streets: {
    rotate: -9, // inclinação geral do mapa (graus)
    spacing: 46, // distância entre ruas (densidade)
    spacingMobile: 72,
    majorEvery: 4, // a cada N ruas, uma avenida
    minorWidth: 0.8,
    majorWidth: 2.6,
    minorOpacity: 0.55,
    majorOpacity: 0.9,
    wobble: 10, // quanto as ruas entortam
  },

  color: '#EC6810', // laranja CondoMaps: pontos, ondas e conexões
  point: { radius: 4.5, ring: 9, ringOpacity: 0.35 },
  wave: { maxRadius: 30, opacity: 0.45, duration: 2.6, count: 2 },
  link: { width: 1, dash: '3 5', opacity: 0.55, drawDuration: 1.1 },
  pulse: { radius: 2.2, duration: 2.2 },
  sparks: { count: 10, radius: 2, opacity: 0.6 }, // pontinhos soltos que surgem junto

  // sequência
  appearEvery: 0.9, // segundos entre um ponto e o próximo
  hold: 4, // segundos com tudo aceso antes de recomeçar
  fade: 1.2,

  // pontos (coordenadas do desenho 1200×600) e conexões (índices). mobileOnly: subconjunto usado em telas pequenas
  points: [
    [170, 190], [330, 420], [140, 470], [620, 80], [960, 140],
    [1050, 330], [880, 440], [1110, 500], [560, 530],
  ],
  links: [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [5, 6], [5, 7], [6, 7], [1, 8], [8, 6]],
  mobilePoints: [0, 1, 4, 5, 6],

  mobileBreakpoint: 768,
  parallax: { move: 12, ease: 1 },
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
};

// gerador pseudoaleatório com semente (mulberry32): mesmo desenho em todo carregamento
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// linhas das ruas: horizontais e verticais levemente curvas, numa área maior que a tela (o mapa é girado)
export function streetPaths({ width, height }, { spacing, majorEvery, wobble }, rand) {
  const pad = 260;
  const paths = [];
  let i = 0;
  for (let y = -pad; y <= height + pad; y += spacing, i++) {
    const w = (rand() - 0.5) * 2 * wobble;
    paths.push({ d: `M ${-pad} ${y} Q ${width / 2} ${y + w} ${width + pad} ${y + (rand() - 0.5) * wobble}`, major: i % majorEvery === 0 });
  }
  i = 0;
  for (let x = -pad; x <= width + pad; x += spacing * 1.15, i++) {
    const w = (rand() - 0.5) * 2 * wobble;
    paths.push({ d: `M ${x} ${-pad} Q ${x + w} ${height / 2} ${x + (rand() - 0.5) * wobble} ${height + pad}`, major: i % majorEvery === 2 });
  }
  return paths;
}

const smartMapBackground = {
  init() {
    document.querySelectorAll('[data-smart-map]').forEach((root) => this.mount(root));
  },

  mount(root) {
    const C = CONFIG;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < C.mobileBreakpoint;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canAnimate = typeof gsap !== 'undefined' && !reduceMotion;
    const rand = seeded(C.seed);

    const stage = root.querySelector('[data-smart-map-stage]') || root;
    const svg = el('svg', { viewBox: `0 0 ${C.width} ${C.height}`, preserveAspectRatio: 'xMidYMid slice', class: 'h-full w-full', focusable: 'false' });
    stage.appendChild(svg);

    // ruas
    const streets = el('g', { transform: `rotate(${C.streets.rotate} ${C.width / 2} ${C.height / 2})`, fill: 'none', stroke: 'currentColor' });
    const s = { ...C.streets, spacing: isMobile ? C.streets.spacingMobile : C.streets.spacing };
    streetPaths(C, s, rand).forEach(({ d, major }) =>
      streets.appendChild(el('path', { d, 'stroke-width': major ? s.majorWidth : s.minorWidth, 'stroke-opacity': major ? s.majorOpacity : s.minorOpacity, 'vector-effect': 'non-scaling-stroke' })),
    );
    svg.appendChild(streets);

    // pontos e conexões visíveis nesta tela
    const ids = isMobile ? C.mobilePoints : C.points.map((_, i) => i);
    const visible = new Set(ids);
    const links = C.links.filter(([a, b]) => visible.has(a) && visible.has(b));
    const layer = el('g');
    svg.appendChild(layer);

    const linkNodes = links.map(([a, b]) => {
      const [x1, y1] = C.points[a];
      const [x2, y2] = C.points[b];
      const g = el('g', { opacity: 0 });
      const line = el('line', { x1, y1, x2: x1, y2: y1, stroke: C.color, 'stroke-width': C.link.width, 'stroke-dasharray': C.link.dash, 'stroke-opacity': C.link.opacity, 'vector-effect': 'non-scaling-stroke' });
      const pulse = el('circle', { cx: x1, cy: y1, r: C.pulse.radius, fill: C.color, opacity: 0 });
      g.append(line, pulse);
      layer.appendChild(g);
      return { a, b, x1, y1, x2, y2, g, line, pulse };
    });

    const pointNodes = ids.map((i) => {
      const [x, y] = C.points[i];
      const g = el('g', { opacity: 0, transform: `translate(${x} ${y})` });
      const waves = Array.from({ length: C.wave.count }, () => el('circle', { r: C.point.radius, fill: 'none', stroke: C.color, 'stroke-width': 1, opacity: 0, 'vector-effect': 'non-scaling-stroke' }));
      const ring = el('circle', { r: C.point.ring, fill: 'none', stroke: C.color, 'stroke-width': 1, 'stroke-opacity': C.point.ringOpacity, 'vector-effect': 'non-scaling-stroke' });
      const core = el('circle', { r: C.point.radius, fill: '#fff', stroke: C.color, 'stroke-width': 2.2, 'vector-effect': 'non-scaling-stroke' });
      g.append(...waves, ring, core);
      layer.appendChild(g);
      return { i, g, waves };
    });

    // pontinhos soltos perto das conexões
    const sparkNodes = Array.from({ length: isMobile ? Math.ceil(C.sparks.count / 2) : C.sparks.count }, () => {
      const l = linkNodes[Math.floor(rand() * linkNodes.length)];
      const t = 0.2 + rand() * 0.6;
      const node = el('circle', { cx: l ? l.x1 + (l.x2 - l.x1) * t + (rand() - 0.5) * 30 : 0, cy: l ? l.y1 + (l.y2 - l.y1) * t + (rand() - 0.5) * 30 : 0, r: C.sparks.radius, fill: C.color, opacity: 0 });
      layer.appendChild(node);
      return node;
    });

    // estado final (sem animação): tudo aceso e parado
    const showStatic = () => {
      pointNodes.forEach(({ g }) => g.setAttribute('opacity', 1));
      linkNodes.forEach(({ g, line, x2, y2 }) => {
        g.setAttribute('opacity', 1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
      });
      sparkNodes.forEach((n) => n.setAttribute('opacity', C.sparks.opacity));
    };
    if (!canAnimate) return showStatic();

    // ondas e pulsos: contínuos, com pequenas variações para não ficarem sincronizados
    const loops = [];
    pointNodes.forEach(({ waves }) =>
      waves.forEach((w, k) => {
        const d = C.wave.duration * (0.85 + rand() * 0.3);
        loops.push(gsap.fromTo(w, { attr: { r: C.point.radius }, opacity: C.wave.opacity }, { attr: { r: C.wave.maxRadius }, opacity: 0, duration: d, ease: 'sine.out', repeat: -1, delay: (k * d) / C.wave.count + rand() * 0.6 }));
      }),
    );
    linkNodes.forEach((l) => {
      const d = C.pulse.duration * (0.8 + rand() * 0.5);
      loops.push(
        gsap.timeline({ repeat: -1, repeatDelay: 0.6 + rand() * 1.8, delay: rand() * 2 })
          .fromTo(l.pulse, { attr: { cx: l.x1, cy: l.y1 }, opacity: 0 }, { attr: { cx: l.x2, cy: l.y2 }, duration: d, ease: 'power1.inOut' })
          .to(l.pulse, { opacity: 0.9, duration: d * 0.25, yoyo: true, repeat: 1 }, 0)
          .set(l.pulse, { opacity: 0 }),
      );
    });

    // sequência principal: pontos surgem um a um, conexões se desenham quando as duas pontas existem
    const tl = gsap.timeline({ repeat: -1 });
    tl.set(layer, { opacity: 1 });
    const shown = new Set();
    pointNodes.forEach(({ i, g }, step) => {
      const at = step * C.appearEvery * (0.85 + rand() * 0.3);
      tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, at);
      shown.add(i);
      linkNodes
        .filter((l) => (l.a === i && shown.has(l.b)) || (l.b === i && shown.has(l.a)))
        .forEach((l) => {
          tl.set(l.g, { opacity: 1 }, at + 0.2);
          tl.fromTo(l.line, { attr: { x2: l.x1, y2: l.y1 } }, { attr: { x2: l.x2, y2: l.y2 }, duration: C.link.drawDuration, ease: 'power2.inOut' }, at + 0.2);
        });
    });
    const end = tl.duration();
    sparkNodes.forEach((n, k) => tl.fromTo(n, { opacity: 0 }, { opacity: C.sparks.opacity, duration: 0.5 }, (end * k) / sparkNodes.length));
    tl.to(layer, { opacity: 0, duration: C.fade, ease: 'power1.inOut' }, end + C.hold);
    // zera para o próximo ciclo (invisível, a camada está apagada)
    tl.set([...pointNodes.map((p) => p.g), ...linkNodes.map((l) => l.g), ...sparkNodes], { opacity: 0 });

    const all = [tl, ...loops];
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => all.forEach((t) => (entry.isIntersecting ? t.resume() : t.pause()))).observe(root);
    }

    // parallax discreto: só desktop com mouse
    if (finePointer && !isMobile) {
      const section = root.closest('section') || root.parentElement;
      section.addEventListener(
        'mousemove',
        (event) => {
          const r = section.getBoundingClientRect();
          const nx = (event.clientX - r.left) / r.width - 0.5;
          const ny = (event.clientY - r.top) / r.height - 0.5;
          gsap.to(svg, { x: nx * C.parallax.move, y: ny * C.parallax.move, duration: C.parallax.ease, ease: 'power2.out', overwrite: 'auto' });
        },
        { passive: true },
      );
      section.addEventListener('mouseleave', () => gsap.to(svg, { x: 0, y: 0, duration: 1.2, ease: 'power2.out' }));
    }
  },
};

if (typeof window !== 'undefined') {
  smartMapBackground.init();
}
