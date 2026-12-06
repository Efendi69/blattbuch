// Bildschirm 1: Übersicht je Instrument
import { state, reedsOf, currentInstrument, instName, sortedInstruments, saveInstruments, setInstrument } from '../store.js';
import { ranking, reedScore, reedLabel, uses, daysSince, isRetired, MIN_RANK, LAST_N } from '../model.js';
import { t, fmtNum } from '../i18n.js';
import { esc, pill, qualityLabel } from '../ui.js';

export const sortName = r => [r.brand, r.type, r.strength && t('reed.strengthShort', { s: r.strength })].filter(Boolean).join(' · ') || t('reed.noType');

export function render() {
  const inst = currentInstrument();
  if (!inst) return onboarding();
  const all = reedsOf(inst.id);
  if (!all.length) return `<div class="empty">
      <p class="eyebrow">${esc(instName(inst))}</p>
      <p>${t('ov.emptyText')}</p>
      <p><a class="btn" href="#/new" data-nav>${t('ov.firstReed')}</a></p></div>`;

  const active = all.filter(r => !isRetired(r));
  const retired = all.filter(isRetired).sort((a, b) => (reedScore(b) ?? -1) - (reedScore(a) ?? -1));
  const ranked = ranking(all);
  const rest = active.filter(r => uses(r) < MIN_RANK).sort((a, b) => (b.created || '').localeCompare(a.created || ''));
  const top = ranked.slice(0, 3);

  let h = `<h2>${t('ov.best')}</h2>`;
  h += top.length
    ? `<ol class="podium">${top.map((r, i) => `
        <li><a class="best${i === 0 ? ' first' : ''}" href="#/reed/${r.id}" data-nav>
          <span class="rank">${i + 1}</span>
          <span class="who"><span class="rid">${esc(reedLabel(r))}</span><span class="sub">${esc(sortName(r))}</span></span>
          <span class="score"><b>${fmtNum(reedScore(r))}</b><small>${qualityLabel(reedScore(r))}</small></span>
        </a></li>`).join('')}</ol>`
    : `<div class="empty"><p>${t('ov.rankLater', { n: MIN_RANK })}</p></div>`;

  h += `<h2>${t('ov.all')} <span class="meta">${t('ov.activeCount', { n: active.length })}</span></h2>`;
  h += active.length ? `<ul class="list">${[...ranked, ...rest].map(row).join('')}</ul>` : `<div class="empty"><p>${t('ov.allRetired')}</p></div>`;
  if (retired.length) h += `<details class="retired"><summary>${t('ov.retired', { n: retired.length })}</summary><ul class="list">${retired.map(row).join('')}</ul></details>`;
  h += `<p class="hint">${t('ov.scoreHint', { n: LAST_N })}</p>`;
  return h;
}

function row(r) {
  const s = reedScore(r), n = uses(r), d = daysSince(r.firstPlayed);
  return `<li class="row">
    <a class="info" href="#/reed/${r.id}" data-nav>
      <span class="line1"><span class="rid">${esc(reedLabel(r))}</span>${pill(s)}<span class="chip st-${r.status}">${t('status.' + r.status)}</span></span>
      <span class="sub">${esc(sortName(r))}</span>
      <span class="meta">${t('ov.uses', { n })} · ${d == null ? t('ov.notPlayed') : t('ov.days', { n: d })}</span>
    </a>
    ${isRetired(r) ? '' : `<a class="btn small" href="#/rate/${r.id}" data-nav>${t('ov.rate')}</a>`}
  </li>`;
}

function onboarding() {
  return `<div class="card onboarding">
    <h2>${t('ob.title')}</h2>
    <p>${t('ob.text')}</p>
    <div class="choices">${sortedInstruments().map(i =>
      `<button type="button" class="opt" data-act="ob-toggle" data-id="${i.id}" aria-pressed="${!!i._pick}">${esc(instName(i))}</button>`).join('')}</div>
    <button type="button" class="btn block" data-act="ob-done">${t('ob.go')}</button>
    <p class="hint">${t('ob.hint')}</p>
  </div>`;
}

export const actions = {
  'ob-toggle': (el) => {
    const i = state.instruments.find(x => x.id === el.dataset.id);
    i._pick = !i._pick;
    el.setAttribute('aria-pressed', i._pick);
  },
  'ob-done': async () => {
    const picked = state.instruments.filter(i => i._pick);
    if (!picked.length) return;
    state.instruments.forEach(i => { i.visible = !!i._pick; delete i._pick; });
    await saveInstruments();
    await setInstrument(picked[0].id);
  },
};
