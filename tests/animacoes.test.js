// Cálculos puros das animações de fundo (órbitas da Sobre e mapa da Franquia).
import assert from 'node:assert/strict';
import test from 'node:test';
import { orbitPoint } from '../src/js/animation/ecosystem-orbit-background.js';
import { seeded, streetPaths } from '../src/js/animation/smart-map-background.js';

const round = (p) => [Math.round(p.x), Math.round(p.y)];

test('orbitPoint: posição na elipse e profundidade', () => {
  const c = { x: 0, y: 0 };
  assert.deepEqual(round(orbitPoint({ rx: 10, ry: 5, tilt: 0 }, 0, c)), [10, 0]);
  const front = orbitPoint({ rx: 10, ry: 5, tilt: 0 }, 90, c);
  assert.deepEqual(round(front), [0, 5]);
  assert.equal(front.depth, 1);
  assert.deepEqual(round(orbitPoint({ rx: 10, ry: 5, tilt: 90 }, 0, c)), [0, 10]);
});

test('seeded: mesma semente, mesma sequência, entre 0 e 1', () => {
  const a = seeded(7);
  const b = seeded(7);
  const xs = [a(), a(), a()];
  assert.deepEqual(xs, [b(), b(), b()]);
  assert.ok(xs.every((v) => v >= 0 && v < 1));
});

test('streetPaths: ruas e avenidas', () => {
  const paths = streetPaths({ width: 1200, height: 600 }, { spacing: 46, majorEvery: 4, wobble: 10 }, seeded(7));
  assert.ok(paths.length > 40);
  assert.ok(paths.some((p) => p.major));
  assert.ok(paths.every((p) => p.d.startsWith('M ')));
});
