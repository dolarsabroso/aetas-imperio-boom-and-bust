// The kinds of game, and the short code that lets friends play the very same land again.
import { TPS } from './data.js';
import { MAPS, SIZES } from './map.js';
export const MODES = {
  conquest: { name: 'Conquest', note: 'The last side standing wins. So does a Wonder that stands for a year, or every relic under one roof for two.', seasons: [90, 90, 90, 90] },
  longfire: { name: 'The Long Fire', note: 'A fire burns in the middle of the land. Hold it alone for four minutes in all.', seasons: [90, 90, 90, 90], hold: 240 },
  greatwinter: { name: 'Great Winter', note: 'Short summers and long, harsh winters: rivers freeze, farms rest, and troops far from a fire suffer.', seasons: [70, 70, 80, 190], harsh: true },
  firstthaw: { name: 'Truce till the Thaw', note: 'Nobody can be harmed before the first thaw. Build in peace, then settle it.', seasons: [90, 90, 90, 90], truce: true, harsh: true },
  quickmarch: { name: 'Quick March', note: 'Full stores, the second age from the start, short years, and all work goes half again as fast. For a quick match.', seasons: [60, 60, 60, 60], start: [700, 650, 350, 350], charter: 2, folk: 8, brisk: 1.6 },
  crownguard: { name: 'Guard the King', note: 'Every realm has one King. Whoever loses theirs has lost the match. Hide them well.', seasons: [90, 90, 90, 90], crown: true, folk: 6 },
  fullstores: { name: 'Full Stores', note: 'The stores are full to the roof. Build an army at once and settle it by force.', seasons: [90, 90, 90, 90], start: [9000, 9000, 4000, 7000], charter: 2, folk: 8 },
  credit: { name: 'Boom and Bust', note: 'Lend and borrow gold at interest, even with rivals. Partners trade at lower fees, a Super Economy booms, and too much debt is a Fiscal Bomb. Best with three or more.', seasons: [90, 90, 90, 90], credit: true },
};
export const calendar = (mode) => { const s = (MODES[mode] || MODES.conquest).seasons.map((v) => v * TPS); return { len: s, from: [0, s[0], s[0] + s[1], s[0] + s[1] + s[2]], year: s[0] + s[1] + s[2] + s[3] }; };
/** Where in the year a step lies: 0 = first day of spring, 3.5 = midwinter. */
export function yearAt(cal, tick) { const y = tick % cal.year; let s = 3; while (y < cal.from[s]) s--; return s + (y - cal.from[s]) / cal.len[s]; }

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', maps = Object.keys(MAPS), sizes = Object.keys(SIZES), modes = Object.keys(MODES);
/** { map, size, mode, seed } <-> 'M2T-8KQ4X' */
export function toCode({ map, size, mode, seed }) { let s = '', v = (seed >>> 0) % 33554432; for (let i = 0; i < 5; i++) { s = ABC[v % 32] + s; v = Math.floor(v / 32); } return ABC[Math.max(0, maps.indexOf(map))] + ABC[Math.max(0, sizes.indexOf(size))] + ABC[Math.max(0, modes.indexOf(mode))] + '-' + s; }
export function fromCode(code) { const s = String(code).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (s.length !== 8 || [...s].some((c) => !ABC.includes(c))) return null; const [m, z, g] = [...s.slice(0, 3)].map((c) => ABC.indexOf(c)); if (!maps[m] || !sizes[z] || !modes[g]) return null; return { map: maps[m], size: sizes[z], mode: modes[g], seed: [...s.slice(3)].reduce((v, c) => v * 32 + ABC.indexOf(c), 0) }; }
