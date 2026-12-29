// The Economy window: how everybody is doing, what is offered and owed, and a new offer. The rules are in src/sim/credit.js.
import { el, clear, press, icon } from './dom.js';
import { TEAM_CSS } from '../view/shared.js';
import { TPS } from '../sim/data.js';
import { health, dueOf, interestOf, totalOf, marketRate, STATES, LOAN } from '../sim/credit.js';

const SUMS = [100, 200, 300, 500, 1000, 2000], RATES = [0, 5, 8, 10, 15, 20, 30], TERMS = [1, 2, 4, 6, 8, 12];

export function createLedger({ S, me, g, live, sound }) {
  const P = S.players[me]; let box = null, head = null, books = null, papers = null, sign = '', seen = '', to = -1, sum = 1, rate = 3, terms = 2;
  const shut = () => { box?.remove(); box = null; }, tap = (cls, text, f, off = false) => press(el('button.long' + cls, { disabled: off }, text), () => { sound?.ui('tap'); f(); }), who = (p) => (p < 0 ? 'The open market' : el('span', el('span.dot', { style: { background: TEAM_CSS[p % 8] } }), p === me ? 'You' : S.players[p].name)), seasons = (n) => `${n} season${n > 1 ? 's' : ''}`;
  function drawBooks() {
    const all = S.players.filter((p) => p.alive).map((p) => ({ p, h: health(S, p.id) })), r = marketRate(S), s = r + '|' + all.map(({ p, h }) => [p.id, p.economy, h.income, h.debt, h.lent, h.due, h.late, h.partners].join()).join('|'); if (s === seen) return; seen = s; const now = STATES[P.economy], n = Math.min(3, health(S, me).partners);
    clear(head).append(el('div.state.' + P.economy, el('b', now.name), el('span', now.note)), el('p', 'Market interest rate: ', el('b', r === null ? 'no deals yet' : r + ' %'), '. ', n ? `Free trade with ${n} partner${n > 1 ? 's' : ''}: your market fee is ${n * 25} % lower.` : 'Free trade: every realm you have a deal with makes your market fee a quarter lower, up to three. Theirs too.'));
    clear(books).append(el('tr', ['Realm', 'Rating', 'Economy', 'Income', 'Debt', 'Lent out', 'Next payments', 'Partners'].map((h) => el('th', h))), ...all.map(({ p, h }) => el('tr', el('td', who(p.id)), el('td', el('b.grade.' + p.economy, STATES[p.economy].rating)), el('td', { title: STATES[p.economy].note }, STATES[p.economy].name + (h.late ? `, ${h.late} missed` : '')), [h.income, h.debt, h.lent, h.due, h.partners].map((v) => el('td', String(v))))));
  }
  function drawPapers() {
    const others = S.players.filter((p) => p.alive && p.id !== me), mine = (o) => o.from === me || o.to === me, shown = S.offers.filter((o) => mine(o) || o.from < 0 || o.to < 0), open = P.alive && !S.over, market = S.ents.some((e) => e.type === 'market' && e.p === me && e.done && e.hp > 0); if (to >= 0 && !others.some((p) => p.id === to)) to = -1; const n = SUMS[sum];
    const s = [to, sum, rate, terms, open, market, P.res[3] >= n, others.length, ...shown.map((o) => [o.id, P.res[3] >= o.n]), ...S.loans.filter(mine).map((l) => [l.id, l.owed, l.left, l.late, P.res[3] >= l.owed + interestOf(l)])].join(); if (s === sign) return; sign = s; clear(papers);
    for (const o of shown) {
      const own = o.by === me, gives = o.by === o.from, other = gives ? o.to : o.from, text = el('b', `${o.n} gold, ${o.rate} % interest, ${seasons(o.terms)}`), all = ` (${totalOf(o.n, o.rate, o.terms)} to pay back)`;
      papers.append(el('div.paper.new', own ? el('p', who(other), gives ? ' can borrow from you: ' : ' can lend you: ', text, all) : el('p', who(o.by), gives ? ' offers a loan' : ' wants to borrow', other < 0 ? ' on the open market: ' : ': ', text, all), own ? tap('', 'Withdraw', () => g.answer(o.id, false), !open) : [tap('.gold', gives ? 'Borrow' : 'Invest', () => g.answer(o.id, true), !open || (!gives && P.res[3] < o.n)), other < 0 ? '' : tap('.nay', 'Refuse', () => g.answer(o.id, false), !open)]));
    }
    for (const l of S.loans.filter(mine)) { const all = l.owed + interestOf(l), owes = l.to === me; papers.append(el('div.paper', el('p', owes ? 'You owe ' : '', who(owes ? l.from : l.to), owes ? ' ' : ' owes you ', el('b', `${l.owed} gold`), `. Next payment ${dueOf(l)}, ${l.rate} % interest, ${seasons(l.left)} left${l.late ? `, ${l.late} missed` : ''}.`), owes ? tap('', `Pay off ${all}`, () => g.repay(l.id), !open || P.res[3] < all) : '')); }
    if (!open || !others.length) return; if (!market) { papers.append(el('p.lead', 'Build a Market to make offers of your own.')); return; }
    const pick = (label, list, at, set, name = String) => el('div.pickrow', el('span', label), el('div.pick.mini', list.map((v, i) => press(el('button' + (i === at ? '.on' : ''), name(v)), () => { sound?.ui('tap'); set(i); drawPapers(); })))), send = (k) => g.offer(k, to, n, RATES[rate], TERMS[terms]), whom = [-1, ...others.map((p) => p.id)];
    papers.append(el('div.offer', el('h3', 'New deal'), pick('With', whom, whom.indexOf(to), (i) => { to = whom[i]; }, (p) => (p < 0 ? 'Open market' : S.players[p].name)), pick('Gold', SUMS, sum, (i) => { sum = i; }), pick('Interest', RATES, rate, (i) => { rate = i; }, (v) => v + ' %'), pick('Seasons', TERMS, terms, (i) => { terms = i; }), el('p', 'The borrower gets ', el('b', String(n)), ' now and pays back ', el('b', String(totalOf(n, RATES[rate], TERMS[terms]))), ` in all, over ${seasons(TERMS[terms])}.`), el('div.row', tap('.gold', `Lend ${n}`, () => send('lend'), P.res[3] < n), tap('', `Borrow ${n}`, () => send('borrow')))));
  }
  return {
    shut, get shown() { return !!box; },
    open() { if (box) { shut(); return; } sign = seen = ''; head = el('div.lead'); books = el('table.tally'); papers = el('div.papers'); box = el('div.states.ledger.parch', el('div.head', el('h2', 'Economy'), press(el('button.btn', { 'aria-label': 'Close' }, icon('no')), shut)), head, el('div.wide', books), papers, el('p.lead', `Payments fall due every ${S.cal.len[0] / TPS} seconds. An offer stands for ${LOAN.wait / TPS} seconds. Nobody can force a realm to pay, but everybody sees who does not.`)); box.style.pointerEvents = 'auto'; for (const t of ['pointerdown', 'wheel']) box.addEventListener(t, (e) => e.stopPropagation()); live.append(box); this.update(); },
    /** Keeps up with what happens while it is open. */
    update() { if (box) { drawBooks(); drawPapers(); } },
  };
}
