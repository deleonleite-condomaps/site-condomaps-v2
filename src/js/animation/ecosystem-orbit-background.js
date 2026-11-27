/* =========================
EcosystemOrbitBackground
Fundo decorativo: a CondoMaps no centro e os 5 produtos percorrendo órbitas elípticas.
Uso: <Component src="src/components/pages/condomaps/ecosystem-orbit-background.htm" /> dentro de uma
<section class="relative overflow-hidden">. Ajustes finos: só no objeto CONFIG abaixo.
=========================== */

const CONFIG = {
  // área de desenho (o SVG se ajusta à área ("meet"), então isto define proporções, não pixels)
  width: 1200,
  height: 640,
  center: { x: 600, y: 330 },

  core: { color: '#EC6810', radius: 5, pulseScale: 1.25, pulseDuration: 3.2, haloRadius: 22, haloOpacity: 0.16 },

  orbit: { color: '#EC6810', opacity: 0.22, strokeWidth: 1 },

  dot: { radius: 4, glowRadius: 9, glowOpacity: 0.18 },

  // profundidade 3D: ponto na frente da órbita fica maior e mais opaco, atrás fica menor e apagado
  depth: { minScale: 0.7, maxScale: 1.2, minOpacity: 0.35, maxOpacity: 1 },

  // uma órbita por produto (cores oficiais da paleta). rx/ry = tamanho, tilt = inclinação (graus),
  // duration = segundos por volta, start = ângulo inicial (graus), direction = 1 horário / -1 anti-horário
  orbits: [
    { product: 'Direciona', color: '#787878', rx: 400, ry: 105, tilt: -12, duration: 46, start: 20, direction: 1 },
    { product: 'Realty', color: '#0C2D50', rx: 440, ry: 130, tilt: 14, duration: 54, start: 200, direction: 1 },
    { product: 'Connect', color: '#0370E5', rx: 340, ry: 150, tilt: -26, duration: 40, start: 110, direction: -1 },
    { product: 'Market', color: '#087F5B', rx: 470, ry: 95, tilt: 6, duration: 60, start: 300, direction: 1 },
    { product: 'Certifica', color: '#542080', rx: 380, ry: 160, tilt: 30, duration: 50, start: 250, direction: -1 },
  ],

  // celular/tablet: mais lento e sem brilho nos pontos
  mobile: { breakpoint: 768, speedFactor: 1.4, dotGlow: false },

  // parallax com o mouse (só desktop com mouse)
  parallax: { move: 14, rotate: 4, perspective: 1200, ease: 0.9 },
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs) => {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
};
const rad = (deg) => (deg * Math.PI) / 180;

// posição de um ponto na elipse inclinada + profundidade (-1 atrás ... 1 na frente)
export function orbitPoint({ rx, ry, tilt }, angleDeg, center = CONFIG.center) {
  const a = rad(angleDeg);
  const x = rx * Math.cos(a);
  const y = ry * Math.sin(a);
  const t = rad(tilt);
  return {
    x: center.x + x * Math.cos(t) - y * Math.sin(t),
    y: center.y + x * Math.sin(t) + y * Math.cos(t),
    depth: Math.sin(a),
  };
}

const ecosystemOrbitBackground = {
  init() {
    document.querySelectorAll('[data-ecosystem-orbit]').forEach((root) => this.mount(root));
  },

  mount(root) {
    const { width, height, center } = CONFIG;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < CONFIG.mobile.breakpoint;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const canAnimate = typeof gsap !== 'undefined' && !reduceMotion;

    const stage = root.querySelector('[data-ecosystem-orbit-stage]') || root;
    stage.style.perspective = `${CONFIG.parallax.perspective}px`;
    const svg = el('svg', {
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: 'xMidYMid meet',
      class: 'h-full w-full',
      focusable: 'false',
    });
    stage.appendChild(svg);

    // órbitas
    CONFIG.orbits.forEach((o) => {
      svg.appendChild(
        el('ellipse', {
          cx: center.x,
          cy: center.y,
          rx: o.rx,
          ry: o.ry,
          transform: `rotate(${o.tilt} ${center.x} ${center.y})`,
          fill: 'none',
          stroke: CONFIG.orbit.color,
          'stroke-opacity': CONFIG.orbit.opacity,
          'stroke-width': CONFIG.orbit.strokeWidth,
          'vector-effect': 'non-scaling-stroke',
        }),
      );
    });

    // núcleo CondoMaps
    const halo = el('circle', { cx: center.x, cy: center.y, r: CONFIG.core.haloRadius, fill: CONFIG.core.color, 'fill-opacity': CONFIG.core.haloOpacity });
    const core = el('circle', { cx: center.x, cy: center.y, r: CONFIG.core.radius, fill: CONFIG.core.color });
    svg.append(halo, core);

    // pontos dos produtos
    const showGlow = !(isMobile && !CONFIG.mobile.dotGlow);
    const dots = CONFIG.orbits.map((o) => {
      const g = el('g', {});
      if (showGlow) g.appendChild(el('circle', { r: CONFIG.dot.glowRadius, fill: o.color, 'fill-opacity': CONFIG.dot.glowOpacity }));
      g.appendChild(el('circle', { r: CONFIG.dot.radius, fill: o.color }));
      svg.appendChild(g);
      return { orbit: o, node: g, state: { angle: o.start } };
    });

    const place = ({ orbit, node, state }) => {
      const p = orbitPoint(orbit, state.angle);
      const k = (p.depth + 1) / 2;
      const { minScale, maxScale, minOpacity, maxOpacity } = CONFIG.depth;
      const s = minScale + (maxScale - minScale) * k;
      node.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${s.toFixed(3)})`);
      node.setAttribute('opacity', (minOpacity + (maxOpacity - minOpacity) * k).toFixed(3));
    };
    dots.forEach(place);

    // sem GSAP ou com "reduzir movimento": fica parado, já desenhado
    if (!canAnimate) return;

    const factor = isMobile ? CONFIG.mobile.speedFactor : 1;
    const tweens = dots.map((d) =>
      gsap.to(d.state, {
        angle: d.orbit.start + 360 * d.orbit.direction,
        duration: d.orbit.duration * factor,
        ease: 'none',
        repeat: -1,
        onUpdate: () => place(d),
      }),
    );
    tweens.push(
      gsap.to(core, { attr: { r: CONFIG.core.radius * CONFIG.core.pulseScale }, duration: CONFIG.core.pulseDuration, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(halo, { attr: { r: CONFIG.core.haloRadius * CONFIG.core.pulseScale }, duration: CONFIG.core.pulseDuration, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
    );

    // pausa fora da tela
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => tweens.forEach((t) => (entry.isIntersecting ? t.resume() : t.pause()))).observe(root);
    }

    // parallax discreto: só desktop com mouse
    if (finePointer && !isMobile) {
      const section = root.closest('section') || root.parentElement;
      const { move, rotate, ease } = CONFIG.parallax;
      section.addEventListener(
        'mousemove',
        (event) => {
          const r = section.getBoundingClientRect();
          const nx = (event.clientX - r.left) / r.width - 0.5;
          const ny = (event.clientY - r.top) / r.height - 0.5;
          gsap.to(svg, { x: nx * move, y: ny * move, rotationY: nx * rotate, rotationX: -ny * rotate, duration: ease, ease: 'power2.out', overwrite: 'auto' });
        },
        { passive: true },
      );
      section.addEventListener('mouseleave', () => gsap.to(svg, { x: 0, y: 0, rotationX: 0, rotationY: 0, duration: 1.2, ease: 'power2.out' }));
    }
  },
};

if (typeof window !== 'undefined') {
  ecosystemOrbitBackground.init();
}
