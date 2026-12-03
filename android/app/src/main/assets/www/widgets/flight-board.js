// Flight board: a scene of the first page's stack (led-board.js SCENES). A split-flap departures board, amber on black;
// every few seconds the first flight leaves and the rows roll up, each flap stepping through its drum to the new letter.
// Styles: .flight-board in style.css.
// ponytail: made-up flights, no real feed; a "flights" source in options is the upgrade path if one is ever wanted
import { h, hour12, pad } from '../main.js';

const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-.'; // the order a flap turns through
const COLS = [['GATE', 3], ['FLIGHT', 6], ['DESTINATION', 12], ['TIME', 5], ['REMARKS', 9]];
const ROWS = 9, STEP = 60, ROLL = 12_000, CASCADE = 6; // ms per flap, ms between departures, flap steps one row waits for the row above
const CITIES = ['PARIS', 'LONDON', 'BERLIN', 'ROMA', 'MADRID', 'AMSTERDAM', 'VIENNA', 'ATHENS', 'DUBAI', 'TOKYO',
  'NEW YORK', 'BAKU', 'TBILISI', 'ANTALYA', 'IZMIR', 'TRABZON', 'OSLO', 'LISBON', 'PRAGUE', 'DOHA', 'CAIRO', 'ZURICH',
  'MILANO', 'BARCELONA', 'HELSINKI', 'BUDAPEST', 'SEOUL', 'SINGAPORE', 'REYKJAVIK', 'MARRAKECH'];
const AIRLINES = ['TK', 'PC', 'LH', 'AF', 'BA', 'KL', 'EK', 'QR', 'AJ', 'XQ'];
const REMARKS = ['ON TIME', 'ON TIME', 'ON TIME', 'BOARDING', 'GATE OPEN', 'DELAYED', 'LAST CALL', 'CANCELLED'];

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const flight = (min) => [pick('ABCDEF') + (1 + rnd(24)), pick(AIRLINES) + (100 + rnd(9900)), pick(CITIES),
  pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60), pick(REMARKS)];
// the next letter on the drum; one it lacks (or already there) jumps straight to the target
const next = (ch, to) => (ch === to || !DRUM.includes(ch) || !DRUM.includes(to) ? to : DRUM[(DRUM.indexOf(ch) + 1) % DRUM.length]);

export function flightBoard(el) {
  const flaps = []; // { el, ch, to, wait }
  const cells = (n) => Array.from({ length: n }, () => {
    const f = { el: h('span', 'fb-c'), ch: ' ', to: ' ', wait: 0 };
    flaps.push(f);
    return f;
  });
  const set = (list, text, after = 0) => list.forEach((f, i) => { f.to = text[i] || ' '; f.wait = after + rnd(4); }); // wait: a ragged start, like a real board
  const clock = cells(5);
  const rows = Array.from({ length: ROWS }, () => COLS.map(([, n]) => cells(n)));
  const head = COLS.map(([name, n]) => { const s = h('span', null, name); s.style.setProperty('--n', n); return s; });
  const board = h('div', 'flight-board',
    h('div', 'fb-in',
      h('div', 'fb-top', h('b', null, 'DEPARTURES'), h('span', 'fb-grp', ...clock.map((f) => f.el))),
      h('div', 'fb-row fb-head', ...head),
      ...rows.map((r) => h('div', 'fb-row', ...r.map((g) => h('span', 'fb-grp', ...g.map((f) => f.el)))))));
  board.setAttribute('role', 'img');
  el.append(board);

  let flights = [], anim = 0, roll = 0, shown = false;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turn = () => { // one flap step for every cell still on its way
    let busy = false;
    const jump = still();
    for (const f of flaps) {
      if (f.ch === f.to) continue;
      busy = true;
      if (f.wait-- > 0) continue;
      f.ch = jump ? f.to : next(f.ch, f.to);
      f.el.textContent = f.ch;
      f.el.classList.toggle('go', f.ch !== f.to && (f.up = !f.up)); // the top flap falls on every other step
    }
    if (!busy) { clearInterval(anim); anim = 0; }
  };
  const start = () => { if (!anim) anim = setInterval(turn, STEP); };
  const render = () => {
    flights.forEach((fl, r) => rows[r].forEach((g, c) => set(g, fl[c], r * CASCADE))); // row by row, top down
    board.setAttribute('aria-label', 'Departures: ' + flights.map((fl) => fl.slice(1).join(' ')).join(', '));
    start();
  };
  const depart = () => { // the first flight leaves, a later one joins at the bottom
    const r = board.getBoundingClientRect();
    if (document.hidden || r.right <= 0 || r.left >= innerWidth) return; // the page is turned away: save the flaps
    const [hh, mm] = flights[ROWS - 1][3].split(':').map(Number);
    flights = [...flights.slice(1), flight(hh * 60 + mm + 5 + rnd(20))];
    if (Math.random() < 0.5) flights[rnd(ROWS)][4] = pick(REMARKS); // and now and then a remark changes
    render();
  };
  const update = () => {
    if (!shown) return;
    const now = new Date(), H = now.getHours();
    set(clock, pad(hour12() ? H % 12 || 12 : H) + ':' + pad(now.getMinutes()));
    start();
  };
  const stop = () => { clearInterval(anim); clearInterval(roll); anim = roll = 0; };
  return {
    show(on) {
      shown = on;
      stop();
      if (!on) return;
      // every time it comes on screen the board starts blank and flaps in, from flights departing over the next hours
      flaps.forEach((f) => { f.ch = ' '; f.el.textContent = ' '; f.el.classList.remove('go'); });
      let min = new Date().getHours() * 60 + new Date().getMinutes();
      flights = Array.from({ length: ROWS }, () => flight((min += 5 + rnd(20))));
      render(); update();
      roll = setInterval(depart, ROLL);
    },
    update,
    destroy: stop,
  };
}

export const _test = { DRUM, next, flight, COLS }; // for tools/ui-tests/led-board.spec.js
