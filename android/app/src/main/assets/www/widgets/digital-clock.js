// Digital clock: a scene of the first page's stack (led-board.js SCENES). Black, at the top the date and a
// seven-segment clock (DSEG7, OFL, DSEG.LICENSE) over its own unlit "88:88"; the footer has the weather on the left
// (temperature | feels like, sky · city) and on the right whether the phone is on Wi-Fi and reaches the PC, green or red.
// Styles: .digital-clock in style.css.
import { D, LOCALE, cfg, h, hour12, icon, online, pad, store, t, transport, wxDeg, wxText } from '../main.js';

// the phone's own network: the WebView's Network Information API, else just whether it is online at all
const onWifi = () => (navigator.connection?.type ? navigator.connection.type === 'wifi' || navigator.connection.type === 'ethernet' : navigator.onLine);

// the text colours the top-right button steps through: [lit, softer, dim]; the first is the display's own warm white
export const INKS = [
  ['#f3efe8', '#b8b2aa', '#8b8680'], // white
  ['#ffb000', '#d69a1c', '#a87a20'], // amber
  ['#ff3b2f', '#d9473d', '#a8403a'], // red
  ['#4fb3ff', '#5b9fd6', '#4f80ab'], // blue
  ['#4dff6a', '#4fc862', '#3f9a4e'], // green phosphor
];

export function digitalClock(el) {
  const date = h('div', 'dc-date'), time = h('div', 'dc-time'), wx = h('div', 'dc-wx'), links = h('div', 'dc-links');
  // ponytail: the colour is kept on this phone only (store 'dc-ink'), not in the agent's config
  const ink = h('button', 'dc-ink', h('i', null)), root = h('div', 'digital-clock', date, time, h('div', 'dc-foot', wx, links), ink);
  ink.setAttribute('aria-label', t('dc.textColour'));
  const paint = (i) => { INKS[i].forEach((c, k) => root.style.setProperty(['--ink', '--ink-mid', '--ink-dim'][k], c)); };
  let inkAt = Math.min(Math.max(0, store.get('dc-ink', 0) | 0), INKS.length - 1);
  paint(inkAt);
  ink.addEventListener('click', () => { inkAt = (inkAt + 1) % INKS.length; store.set('dc-ink', inkAt); paint(inkAt); });
  el.append(root);
  let shown = false, last = '';
  const update = () => {
    if (!shown) return;
    const now = new Date(), H = now.getHours(), c = D.weather?.current, wifi = onWifi(), via = transport();
    const hh = pad(hour12() ? H % 12 || 12 : H), mm = pad(now.getMinutes());
    const key = [hh, mm, now.getDate(), c?.temperature_2m, c?.apparent_temperature, c?.weather_code, wifi, online, via].join('|');
    if (key === last) return; // changes once a minute, or when the weather or a link does
    last = key;
    time.textContent = `${hh}:${mm}`;
    date.textContent = now.toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
    // "6° | 2°  Light rain · Bursa": the bar stands for "feels like" (named for screen readers)
    const feels = h('span', 'dc-feels', wxDeg(c?.apparent_temperature) + '°');
    feels.setAttribute('aria-label', t('wx.feelsLike', { deg: wxDeg(c?.apparent_temperature) }));
    wx.replaceChildren(...(c ? [h('b', null, wxDeg(c.temperature_2m) + '°'), h('i', 'dc-bar'), feels,
      h('span', null, [wxText(c.weather_code), cfg.weather?.city].filter(Boolean).join(' · '))] : []));
    // ponytail: green or red only, no "connecting" state: the first tick after start shows red for a moment
    const pc = online ? (D.state?.host || 'PC') + (via === 'wifi' ? ' · ' + t('status.wiFi') : via === 'usb' ? ' · ' + t('status.usb') : '') : t('panel.pcNotConnected');
    // icons only; what they mean is their label
    const badge = (on, name, label) => { const s = h('span', on ? 'on' : 'off', icon(name)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); s.title = label; return s; };
    links.replaceChildren(badge(wifi, wifi ? 'wifi' : 'wifiOff', t('status.wiFi')), badge(online, 'monitor', pc));
  };
  return { show(on) { shown = on; if (on) { last = ''; update(); } }, update };
}
