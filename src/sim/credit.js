// Boom and Bust: credit and open markets between realms, in the kinds of game that have them (rule.credit in modes.js). Realms lend each other gold, friend or foe,
// and get it back with interest, one part every season. An offer goes to one realm or to the open market, where whoever is first may take it.
// Every partner one deals with makes buying and selling cheaper, for both sides. The soundest and fastest economy gets a boom; whoever borrows too much sits on a fiscal bomb.
// Nobody can force a debtor to pay, but everybody can see who does not.
// Orders:  lend, borrow { to (-1: the open market), n, rate, terms }    answer { id, yes }  takes an offer, refuses it or withdraws one's own    repay { id }  all at once
import { TPS } from './data.js';
import { foes } from './sim.js';

/** n: gold, rate: per cent of what is still owed, every season, terms: seasons to pay it back in, most: debts at a time, wait: how long an offer stands. */
export const LOAN = { n: [50, 5000], rate: [0, 30], terms: [1, 12], most: 8, wait: 60 * TPS };
/** What an economy can be. work: what its people bring in, against the usual. */
export const STATES = {
  super: { name: 'Super Economy', rating: 'AAA', work: 1.1, note: 'Low debt and an income well above the others. Boom: villagers bring in 10 % more.' },
  solid: { name: 'Healthy Economy', rating: 'A', work: 1, note: 'Little or no debt. Room to borrow and invest.' },
  lever: { name: 'Leveraged Economy', rating: 'B', work: 1, note: 'Growing on borrowed gold. Fine, as long as the income keeps up.' },
  crisis: { name: 'Debt Crisis', rating: 'C', work: 1, note: 'Debts eat up the income, or a payment was missed. Pay back before it blows up.' },
  bomb: { name: 'Fiscal Bomb', rating: 'D', work: 0.9, note: 'More debt than this realm can carry. Austerity: villagers bring in 10 % less.' },
};
const SEASON = (S) => S.cal.len[0], BOOK = 30 * TPS, POOR = 150, MOST = 1e6, LEAD = 1.2, STEPS = ['solid', 'lever', 'crisis', 'bomb'];
/** Up to which share of a year's income the debts may grow, and up to which share of a season's income the payments: healthy, leveraged, in crisis. */
const BURDEN = [0.1, 0.3, 0.7], STRAIN = [0.1, 0.25, 0.5];
const whole = (v, [a, b]) => Number.isInteger(v) && v >= a && v <= b, trades = (S, p) => S.ents.some((e) => e.type === 'market' && e.p === p && e.done && e.hp > 0);

export function openBooks(S) { S.loans = []; S.offers = []; S.rates = []; for (const P of S.players) { P.books = [0]; P.income = 0; P.late = 0; P.economy = 'solid'; } }
/** What the next payment comes to: the interest, and an equal part of the rest. */
export const interestOf = (l) => Math.ceil(l.owed * l.rate / 100), dueOf = (l) => interestOf(l) + Math.ceil(l.owed / l.left);
/** Everything that is paid for a loan until it is settled, when every payment is made in time. */
export function totalOf(n, rate, terms) { let all = 0; const l = { owed: n, rate, left: terms }; while (l.owed > 0) { const due = dueOf(l); all += due; l.owed += interestOf(l) - due; l.left--; } return all; }
/** What gold costs just now: the interest of the last five deals, taken together; null before the first one. */
export const marketRate = (S) => (S.rates.length ? Math.round(S.rates.reduce((a, r) => a + r, 0) / S.rates.length) : null);

/** How many realms this one has a deal with that is honoured. */
export const partners = (S, p) => new Set(S.loans.filter((l) => !l.late && (l.from === p || l.to === p)).map((l) => (l.from === p ? l.to : l.from))).size;
/** What the market keeps: a quarter less for every partner, up to three. Never so little that buying and selling in turn would make gold out of nothing. */
export const feeFor = (S, p, fee) => (S.rule.credit ? Math.max(Math.min(fee, 0.08), fee * (1 - 0.25 * Math.min(3, partners(S, p)))) : fee);
/** What the people of a realm bring in, against the usual. */
export const workOf = (S, P) => (S.rule.credit && STATES[P.economy]?.work) || 1;

const incomeOf = (P) => Math.max(POOR, P.income);
/** How a realm's finances are. income: everything it brought in during the last season; debt, lent: what is still owed; due: its next payments; late: payments missed and not made good. */
export function health(S, p) {
  const P = S.players[p]; let debt = 0, lent = 0, due = 0; for (const l of S.loans) { if (l.to === p) { debt += l.owed; due += dueOf(l); } if (l.from === p) lent += l.owed; }
  const base = incomeOf(P), step = (v, t) => (v <= t[0] ? 0 : v <= t[1] ? 1 : v <= t[2] ? 2 : 3), risk = Math.max(step(debt / (base * 4), BURDEN), step(due / base, STRAIN), P.late > 2 ? 3 : P.late ? 2 : 0);
  return { debt, lent, due, income: Math.floor(P.income), late: P.late, partners: partners(S, p), risk };
}
/** Every half minute, and when a payment was missed, everybody's economy is judged anew. */
function judge(S) {
  const all = S.players.filter((P) => P.alive), mean = all.reduce((a, P) => a + incomeOf(P), 0) / (all.length || 1);
  for (const P of all) { const h = health(S, P.id), now = !h.risk && all.length > 1 && S.tick >= SEASON(S) && h.income >= mean * LEAD ? 'super' : STEPS[h.risk]; if (now !== P.economy) { const was = P.economy; P.economy = now; S.events.push({ k: 'economy', p: P.id, now, was }); } }
}

/** The orders above: true when it was done. */
export function deal(S, P, c) {
  if (!S.rule.credit) return false; const tell = (what, l, n = 0) => S.events.push({ k: 'loan', what, from: l.from, to: l.to, by: l.by, n });
  switch (c.k) {
    case 'lend': case 'borrow': {
      if (!whole(c.to, [-1, S.players.length - 1]) || c.to === P.id || (c.to >= 0 && !S.players[c.to].alive) || !whole(c.n, LOAN.n) || !whole(c.rate, LOAN.rate) || !whole(c.terms, LOAN.terms) || !trades(S, P.id)) return false;
      const lends = c.k === 'lend'; if (lends && P.res[3] < c.n) return false; const o = { id: S.nextId++, by: P.id, from: lends ? P.id : c.to, to: lends ? c.to : P.id, n: c.n, rate: c.rate, terms: c.terms, end: S.tick + LOAN.wait };
      S.offers = S.offers.filter((q) => !(q.by === P.id && (q.by === q.from ? q.to : q.from) === c.to)); S.offers.push(o); tell('offer', o, o.n); return true; // a new offer to the same realm takes the place of the old one
    }
    case 'answer': {
      const o = S.offers.find((q) => q.id === c.id); if (!o) return false; const own = o.by === P.id, open = o.from < 0 || o.to < 0; if (own ? c.yes : open ? !c.yes : o.from !== P.id && o.to !== P.id) return false;
      if (!c.yes) { S.offers = S.offers.filter((q) => q !== o); if (!own) tell('refused', o, o.n); return true; }
      const l = { ...o, from: o.from < 0 ? P.id : o.from, to: o.to < 0 ? P.id : o.to }, A = S.players[l.from], B = S.players[l.to]; if (S.loans.filter((q) => q.to === B.id).length >= LOAN.most) return false;
      if (A.res[3] < o.n) { if (A === P) return false; S.offers = S.offers.filter((q) => q !== o); tell('void', l, o.n); return false; }
      S.offers = S.offers.filter((q) => q !== o); A.res[3] -= o.n; B.res[3] += o.n; S.loans.push({ id: o.id, by: o.by, from: A.id, to: B.id, owed: o.n, rate: o.rate, left: o.terms, next: S.tick + SEASON(S), late: 0 }); S.rates.push(o.rate); if (S.rates.length > 5) S.rates.shift(); tell('signed', l, o.n); return true;
    }
    case 'repay': { const l = S.loans.find((q) => q.id === c.id && q.to === P.id), n = l && l.owed + interestOf(l); if (!l || P.res[3] < n) return false; P.res[3] -= n; S.players[l.from].res[3] += n; S.loans = S.loans.filter((q) => q !== l); if (P.late) P.late = Math.max(0, P.late - Math.max(1, l.late)); tell('settled', l, n); return true; } // the interest of the running season is still owed
    default: return false;
  }
}

/** One step: what has fallen due is paid, as far as the gold goes. What is missing stays on the bill and bears interest. */
export function credit(S) {
  if (!S.rule.credit) return; let news = S.tick > 0 && S.tick % BOOK === 0; if (news) for (const P of S.players) { P.books.push(P.tally.gathered); if (P.books.length > SEASON(S) / BOOK + 1) P.books.shift(); P.income = P.tally.gathered - P.books[0]; }
  if (S.offers.length) S.offers = S.offers.filter((o) => S.tick < o.end && (o.from < 0 || S.players[o.from].alive) && (o.to < 0 || S.players[o.to].alive)); const tell = (what, l, n) => S.events.push({ k: 'loan', what, from: l.from, to: l.to, by: l.by, n });
  for (const l of S.loans) {
    const A = S.players[l.from], B = S.players[l.to]; if (!A.alive || !B.alive) { tell('lost', l, l.owed); l.owed = 0; continue; } if (S.tick < l.next) continue;      // a debt dies with either of them
    const due = dueOf(l), n = Math.min(due, Math.floor(B.res[3])); l.owed = Math.min(MOST, l.owed + interestOf(l) - n); l.left = Math.max(1, l.left - 1); l.next += SEASON(S); B.res[3] -= n; A.res[3] += n;
    if (n < due) { B.late++; l.late++; news = true; tell('late', l, due - n); } else { if (B.late) B.late--; l.late = 0; tell(l.owed ? 'paid' : 'settled', l, n); }
  }
  if (S.loans.length) S.loans = S.loans.filter((l) => l.owed > 0); if (news) judge(S);
}

/** The computer players: they answer offers, look at the open market, and make some of their own until they have three partners: trade is cheaper then. */
export function bank(S, P, give) {
  if (!S.rule.credit) return; const M = P.mind, own = health(S, P.id), least = (q) => (foes(S, P.id, q) ? 10 : 5), going = marketRate(S) ?? 10;
  for (const o of S.offers.slice()) {
    if (o.by === P.id) continue; const open = o.from < 0 || o.to < 0, takes = o.to === P.id || (o.to < 0 && P.res[3] < 500), lends = o.from === P.id || (o.from < 0 && P.res[3] > 500); if (!takes && !lends) continue;
    const yes = takes ? o.rate <= 12 && own.debt + o.n < incomeOf(P) * 4 * BURDEN[1] && !P.late && P.res[3] < 900 : P.res[3] >= o.n + 150 && o.rate >= least(o.to) && health(S, o.to).risk < 2; if (yes || !open) give({ k: 'answer', id: o.id, yes });
  }
  for (const l of S.loans.slice()) if (l.to === P.id && P.res[3] > (l.owed + interestOf(l)) * 2 + 500) give({ k: 'repay', id: l.id });
  if (S.tick < (M.bank ?? 3600)) return; M.bank = S.tick + 1800; const rate = Math.max(5, Math.min(12, going)); if (own.partners > 2 && P.res[3] < 900) return;
  if (P.res[3] >= 350) give({ k: 'lend', to: -1, n: 200, rate: Math.max(5, rate - 1), terms: 4 }); else if (!own.risk) give({ k: 'borrow', to: -1, n: 200, rate: Math.min(12, rate + 1), terms: 4 });      // whoever wants a deal goes a little below the others, or above them
}
