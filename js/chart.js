// Verlaufskurve der Gesamtwertung als SVG, ohne Bibliothek
import { ratingTotal, LAST_N } from './model.js';
import { t } from './i18n.js';

export function historyChart(reed) {
  const rs = reed.ratings || [];
  if (rs.length < 2) return `<p class="hint">${t('detail.chartLater')}</p>`;
  const W = 320, H = 130, pl = 24, pr = 10, pt = 10, pb = 20, n = rs.length;
  const x = i => pl + (i * (W - pl - pr)) / (n - 1);
  const y = v => pt + ((4 - v) * (H - pt - pb)) / 3;
  const pts = rs.map((q, i) => [x(i), y(ratingTotal(q))]);
  // gleitender Mittelwert der letzten 5 = Wertung im Zeitverlauf
  const avg = rs.map((_, i) => {
    const w = rs.slice(Math.max(0, i - LAST_N + 1), i + 1);
    return [x(i), y(w.reduce((s, q) => s + ratingTotal(q), 0) / w.length)];
  });
  const line = p => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const grid = [1, 2, 3, 4].map(v =>
    `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" class="grid"/>` +
    `<text x="${pl - 7}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join('');
  return `<figure class="chart">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('detail.chartAria')}">
      ${grid}
      <path d="${line(pts)}" class="single"/>
      ${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" class="dot"/>`).join('')}
      <path d="${line(avg)}" class="avg"/>
      <text x="${pl}" y="${H - 4}" class="ax">1.</text>
      <text x="${W - pr}" y="${H - 4}" text-anchor="end" class="ax">${n}.</text>
    </svg>
    <figcaption><span class="lg single"></span>${t('detail.legendSingle')} <span class="lg avg"></span>${t('detail.legendAvg')}</figcaption>
  </figure>`;
}
