import { it, expect } from 'vitest';
import { createSim, step, apply } from '../src/sim/sim.js';

it('an order to cancel something that is no place in the queue is ignored', () => {
  const S = createSim({ seed: 7, players: [{ realm: 'meshet' }, { realm: 'meshet' }] }); step(S); const h = S.ents.find((e) => e.type === 'hall' && e.p === 0);
  expect(apply(S, { p: 0, k: 'train', b: h.id, type: 'settler' })).toBe(true); for (const n of ['length', 'push', '__proto__', '0', 0.5, -1, 9, null, undefined, {}]) expect(apply(S, { p: 0, k: 'cancel', b: h.id, n }), String(n)).toBe(false);
  expect(h.queue).toHaveLength(1); expect(apply(S, { p: 0, k: 'cancel', b: h.id, n: 0 })).toBe(true); expect(h.queue).toHaveLength(0);
});
