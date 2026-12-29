import { describe, it, expect } from 'vitest';
import { createSim, step, apply, addBuilding, fingerprint } from '../src/sim/sim.js';
import { health, dueOf, totalOf, marketRate, partners, feeFor, workOf, STATES, LOAN } from '../src/sim/credit.js';
import { pack, unpack } from '../src/net/snap.js';

const setup = { seed: 7, mode: 'credit', players: ['meshet', 'oyuun', 'hallin'].map((realm) => ({ realm })) }, SEASON = 1800;
const start = (o = {}) => { const S = createSim({ ...setup, ...o }); step(S); for (const P of S.players) { P.res = [1000, 1000, 1000, 1000]; const s = S.starts[P.id]; for (let r = 5; !S.ents.some((e) => e.type === 'market' && e.p === P.id); r++) addBuilding(S, P.id, 'market', s.x + r, s.y, true); } return S; };
const run = (S, n) => { for (let i = 0; i < n; i++) step(S); return S; }, gold = (S) => S.players.map((p) => p.res[3]);
const lend = (S, more = {}) => { expect(apply(S, { p: 0, k: 'lend', to: 1, n: 400, rate: 10, terms: 4, ...more })).toBe(true); expect(apply(S, { p: 1, k: 'answer', id: S.offers[0].id, yes: true })).toBe(true); return S.loans[0]; };

describe('credit', () => {
  it('moves the gold when both agree, and pays it back with interest', () => {
    const S = start(), l = lend(S); expect(gold(S)).toEqual([600, 1400, 1000]); expect(dueOf(l)).toBe(140); run(S, SEASON - 2); expect(gold(S)[0]).toBe(600); run(S, 4); expect(gold(S)).toEqual([740, 1260, 1000]); expect([l.owed, l.left]).toEqual([300, 3]);
    run(S, SEASON * 3); expect(S.loans).toEqual([]); expect(gold(S)).toEqual([1100, 900, 1000]);
  });
  it('can be asked for, refused, withdrawn and left to lapse', () => {
    const S = start(), ask = () => apply(S, { p: 1, k: 'borrow', to: 0, n: 100, rate: 5, terms: 2 }); expect(ask()).toBe(true); expect(ask()).toBe(true); expect(S.offers).toHaveLength(1); const id = S.offers[0].id;
    expect(apply(S, { p: 1, k: 'answer', id, yes: true })).toBe(false); expect(apply(S, { p: 2, k: 'answer', id, yes: true })).toBe(false); expect(apply(S, { p: 0, k: 'answer', id, yes: false })).toBe(true); expect(S.offers).toEqual([]);
    ask(); expect(apply(S, { p: 1, k: 'answer', id: S.offers[0].id, yes: false })).toBe(true); ask(); run(S, LOAN.wait + 2); expect(S.offers).toEqual([]); expect(gold(S)).toEqual([1000, 1000, 1000]);
  });
  it('keeps what was not paid on the bill, and that ends in a debt crisis', () => { const S = start(), l = lend(S); S.players[1].res[3] = 50; run(S, SEASON + 2); expect(l.owed).toBe(390); expect([S.players[1].res[3], S.players[1].late]).toEqual([0, 1]); expect(['crisis', 'bomb']).toContain(S.players[1].economy); expect(health(S, 0)).toMatchObject({ risk: 0, lent: 390 }); expect(partners(S, 0)).toBe(0); S.players[1].res[3] = 1000; run(S, SEASON); expect(S.players[1].late).toBe(0); });
  it('can be paid back early, with the interest of the season', () => { const S = start(), l = lend(S); expect(apply(S, { p: 0, k: 'repay', id: l.id })).toBe(false); expect(apply(S, { p: 1, k: 'repay', id: l.id })).toBe(true); expect(gold(S)).toEqual([1040, 960, 1000]); expect(S.loans).toEqual([]); });
  it('is lost when the debtor falls', () => { const S = start(); lend(S); apply(S, { p: 1, k: 'resign' }); step(S); expect(S.loans).toEqual([]); expect(gold(S)[0]).toBe(600); });
  it('needs gold that is still there, and a market', () => { const S = start(); apply(S, { p: 0, k: 'lend', to: 1, n: 400, rate: 10, terms: 4 }); S.players[0].res[3] = 10; expect(apply(S, { p: 1, k: 'answer', id: S.offers[0].id, yes: true })).toBe(false); expect(gold(S)).toEqual([10, 1000, 1000]); for (const e of S.ents) if (e.type === 'market' && e.p === 0) e.hp = 0; expect(apply(S, { p: 0, k: 'borrow', to: 1, n: 100, rate: 5, terms: 2 })).toBe(false); });
  it('ignores nonsense', () => { const S = start(), good = { p: 0, k: 'lend', to: 1, n: 100, rate: 5, terms: 2 }; for (const bad of [-2, 0.5, 1e9, NaN, '1', 'length', '__proto__', null, undefined, {}, [], true]) for (const f of ['to', 'n', 'rate', 'terms']) expect(apply(S, { ...good, [f]: bad }), f + ' ' + String(bad)).toBe(false); for (const id of ['length', null, {}, -1]) for (const k of ['answer', 'repay']) expect(apply(S, { p: 0, k, id, yes: true })).toBe(false); expect(apply(S, { ...good, to: 0 })).toBe(false); });
  it('does not exist in the other kinds of game', () => { const S = start({ mode: 'conquest' }); expect(apply(S, { p: 0, k: 'lend', to: 1, n: 100, rate: 5, terms: 2 })).toBe(false); expect(S.loans).toBeUndefined(); });
  it('goes along with the picture for somebody who comes to watch', () => { const S = start(); lend(S); run(S, 100); const { players, ...rest } = setup, B = unpack(pack(S), { ...rest, players }); apply(S, { k: 'look' }); apply(B, { k: 'look' }); for (let i = 0; i < SEASON; i++) { step(S); step(B); } expect(B.loans).toEqual(S.loans); expect(fingerprint(B)).toBe(fingerprint(S)); });
  it('has an open market: the first to say yes gets the deal, and the deals make the market rate', () => {
    const S = start(); expect(marketRate(S)).toBe(null); expect(apply(S, { p: 0, k: 'lend', to: -1, n: 200, rate: 8, terms: 2 })).toBe(true); expect(apply(S, { p: 1, k: 'borrow', to: -1, n: 100, rate: 12, terms: 2 })).toBe(true); const [a, b] = S.offers;
    expect(apply(S, { p: 2, k: 'answer', id: a.id, yes: false })).toBe(false); expect(apply(S, { p: 0, k: 'answer', id: a.id, yes: true })).toBe(false); expect(apply(S, { p: 2, k: 'answer', id: a.id, yes: true })).toBe(true); expect(apply(S, { p: 1, k: 'answer', id: a.id, yes: true })).toBe(false);
    S.players[2].res[3] = 5; expect(apply(S, { p: 2, k: 'answer', id: b.id, yes: true })).toBe(false); expect(S.offers).toEqual([b]); expect(apply(S, { p: 0, k: 'answer', id: b.id, yes: true })).toBe(true); expect(S.loans.map((l) => [l.from, l.to])).toEqual([[0, 2], [0, 1]]); expect(marketRate(S)).toBe(10); step(S); expect(S.tick).toBeGreaterThan(0);
  });
  it('counts the income of exactly one season', () => { const S = start(), P = S.players[0]; for (let i = 0; i < 5000; i++) { P.tally.gathered++; step(S); } expect(P.income).toBe(SEASON); });
  it('tells beforehand what a loan costs in all', () => { const S = start(), l = lend(S); let paid = 0; for (let i = 0; i < SEASON * 4 + 4; i++) { step(S); for (const e of S.events) if (e.k === 'loan') paid += e.n; } expect(l.owed).toBe(0); expect(paid).toBe(totalOf(400, 10, 4)); });
  it('makes trade cheaper for both partners, but never gold out of nothing', () => {
    const S = start(); expect(feeFor(S, 0, 0.3)).toBe(0.3); lend(S); expect([feeFor(S, 0, 0.3), feeFor(S, 1, 0.3), feeFor(S, 2, 0.3)]).toEqual([0.3 * 0.75, 0.3 * 0.75, 0.3]);
    for (const [from, to] of [[0, 2], [0, 3], [0, 4]]) S.loans.push({ ...S.loans[0], id: 900 + to, from, to }); expect(feeFor(S, 0, 0.3)).toBe(0.08); expect(feeFor(S, 0, 0.05)).toBe(0.05);
    for (const price of [0.2, 0.23, 0.5, 1, 3, 8.9]) for (const res of [0, 1, 2]) { S.price = [1, 1, 1, 1]; S.price[res] = price; S.players[0].res = [1000, 1000, 1000, 1000]; const P = S.players[0]; apply(S, { p: 0, k: 'trade', give: 3, get: res }); const got = P.res[res] - 1000; if (got < 100) continue; const each = P.res[3]; apply(S, { p: 0, k: 'trade', give: res, get: 3 }); expect((P.res[3] - each) * got / 100, `${price} ${res}`).toBeLessThanOrEqual(100); }
  });
  it('knows a Super Economy, which booms, and a Fiscal Bomb, which does not', () => {
    const S = start(); S.tick = SEASON; S.players[0].tally.gathered = 9000; S.players[1].tally.gathered = 100; apply(S, { p: 2, k: 'lend', to: 1, n: 900, rate: 30, terms: 1 }); apply(S, { p: 1, k: 'answer', id: S.offers[0].id, yes: true }); const said = []; for (let i = 0; i < 601; i++) { step(S); said.push(...S.events.filter((e) => e.k === 'economy').map((e) => e.p + e.now)); }
    expect(S.players.map((p) => p.economy)).toEqual(['super', 'bomb', 'solid']); expect(said).toContain('0super'); expect(said).toContain('1bomb'); expect(workOf(S, S.players[0])).toBe(STATES.super.work); expect(workOf(S, S.players[1])).toBeLessThan(1); expect(workOf({ rule: {} }, S.players[0])).toBe(1);
  });
  it('is used by the computer players, the same way on every device', () => {
    const o = { ...setup, players: setup.players.map((p) => ({ ...p, ai: 'normal' })) }, A = start(o), B = start(o); let signed = 0; for (const S of [A, B]) { S.players[0].res[3] = 3000; S.players[1].res[3] = 20; }
    for (let i = 0; i < 4200; i++) { step(A); step(B); for (const e of A.events) if (e.k === 'loan' && e.what === 'signed') signed++; } expect(fingerprint(A)).toBe(fingerprint(B)); expect(signed).toBeGreaterThan(0);
  }, 60000);
});
