// Bildschirm 5: Sorten-Vergleich je Instrument, inkl. aussortierter Blätter
import { state, currentInstrument, reedsOf, instName, saveSettings } from '../store.js';
import { compareGroups, reedLabel } from '../model.js';
import { t } from '../i18n.js';
import { esc, pill } from '../ui.js';

export function render() {
  const inst = currentInstrument();
  if (!inst) return `<div class="empty"><p>${t('ob.text')}</p></div>`;
  const level = state.settings.compareLevel || 3;
  const rows = compareGroups(reedsOf(inst.id), level);
  let h = `<h2>${t('cmp.title')} <span class="meta">${esc(instName(inst))}</span></h2>
    <div class="seg" role="group" aria-label="${t('cmp.groupBy')}">
      ${[1, 2, 3].map(l => `<button type="button" data-act="cmp-level" data-v="${l}" aria-pressed="${level === l}">${t('cmp.level' + l)}</button>`).join('')}
    </div>`;
  if (!rows.length) return h + `<div class="empty"><p>${t('cmp.empty')}</p></div>`;
  const name = parts => parts.map((p, i) => p ? (i === 2 ? t('reed.strengthShort', { s: p }) : p) : '').filter(Boolean).join(' · ') || t('reed.noType');
  h += `<div class="tbl"><table>
    <thead><tr><th>${t('cmp.sort')}</th><th class="n">${t('cmp.reeds')}</th><th class="n">${t('cmp.avg')}</th><th>${t('cmp.best')}</th></tr></thead>
    <tbody>${rows.map(x => `<tr>
      <td>${esc(name(x.parts))}<meter min="1" max="4" low="1.75" high="2.5" optimum="4" value="${x.avg ?? 1}"></meter></td>
      <td class="n">${x.count}${x.retired ? `<div class="meta">${t('cmp.retired', { n: x.retired })}</div>` : ''}</td>
      <td class="n">${pill(x.avg)}${x.rated < x.count ? `<div class="meta">${t('cmp.rated', { n: x.rated })}</div>` : ''}</td>
      <td>${x.best ? `<a class="rid" href="#/reed/${x.best.id}" data-nav>${esc(reedLabel(x.best))}</a>` : '–'}</td>
    </tr>`).join('')}</tbody></table></div>
    <p class="hint">${t('cmp.hint')}</p>`;
  return h;
}

export const actions = {
  'cmp-level': el => saveSettings({ compareLevel: parseInt(el.dataset.v, 10) }),
};
