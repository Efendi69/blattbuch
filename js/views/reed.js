// Bildschirm 3: Blatt-Detail mit Verlauf, Bewertungen, Status, Löschen
import { reedById, saveReed, deleteReed, instrumentById, instName } from '../store.js';
import { reedScore, reedLabel, ratingTotal, removeRating, uses, daysSince, STATUSES } from '../model.js';
import { t, fmtDate, fmtDateLong } from '../i18n.js';
import { esc, pill, qualityLabel, closeSheet, toast } from '../ui.js';
import { historyChart } from '../chart.js';
import { sortName } from './overview.js';

let confirmId = null;

export function render(id) {
  const r = reedById(id);
  if (!r) return `<p>${t('err.notFound')}</p>`;
  const s = reedScore(r), d = daysSince(r.firstPlayed);
  const list = (r.ratings || []).map((q, i) => ({ q, i })).reverse();
  return `
    <h3><span class="rid">${esc(reedLabel(r))}</span> ${pill(s)} <small class="meta">${qualityLabel(s)}</small></h3>
    <p class="hint">${esc(sortName(r))} · ${esc(instName(instrumentById(r.instrument)))}</p>
    <div class="stats">
      <div><b>${uses(r)}</b><span>${t('detail.uses')}</span></div>
      <div><b>${d ?? '–'}</b><span>${t('detail.days')}</span></div>
      <div><b>${r.firstPlayed ? fmtDate(r.firstPlayed) : '–'}</b><span>${t('detail.first')}</span></div>
    </div>
    ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
    <section><h4>${t('detail.chart')}</h4>${historyChart(r)}</section>
    <section><h4>${t('detail.status')}</h4>
      <div class="opts two">${STATUSES.map(st =>
        `<button type="button" class="opt" data-act="status" data-id="${r.id}" data-v="${st}" aria-pressed="${r.status === st}">${t('status.' + st)}</button>`).join('')}</div>
    </section>
    ${r.status !== 'retired' ? `<a class="btn block" href="#/rate/${r.id}" data-nav data-replace>${t('detail.rateNow')}</a>` : ''}
    <section><h4>${t('detail.ratings', { n: list.length })}</h4>
      ${list.length ? `<ul class="hist">${list.map(({ q, i }) => `
        <li><span class="d" title="${fmtDateLong(q.at)}">${fmtDate(q.at)}</span>
          <span class="v">${t('rate.tone')} ${t('q' + q.tone)} · ${t('rate.response')} ${t('q' + q.response)} · ${t('wid' + q.resistance)}${q.note ? `<br><i>${esc(q.note)}</i>` : ''}</span>
          ${pill(ratingTotal(q))}
          <button type="button" class="icon" data-act="delrating" data-id="${r.id}" data-i="${i}" aria-label="${t('detail.delRating')}">✕</button></li>`).join('')}</ul>`
        : `<p class="hint">${t('detail.noRatings')}</p>`}
    </section>
    ${confirmId === r.id
      ? `<div class="confirm"><p><b>${t('detail.delConfirm', { id: esc(reedLabel(r)) })}</b> ${t('detail.delConfirmHint')}</p>
          <div class="actions"><button type="button" class="btn ghost" data-act="delno">${t('btn.cancel')}</button>
          <button type="button" class="btn danger" data-act="delyes" data-id="${r.id}">${t('btn.delete')}</button></div></div>`
      : `<div class="actions">
          <button type="button" class="btn ghost" data-act="close">${t('btn.close')}</button>
          <a class="btn ghost" href="#/edit/${r.id}" data-nav data-replace>${t('btn.edit')}</a>
          <button type="button" class="btn ghost danger-text" data-act="delreed" data-id="${r.id}">${t('detail.delReed')}</button></div>`}`;
}

export const reset = () => { confirmId = null; };

export const actions = {
  status: async el => { const r = reedById(el.dataset.id); await saveReed({ ...r, status: el.dataset.v }); },
  delrating: async el => {
    const before = reedById(el.dataset.id);
    await saveReed(removeRating(before, parseInt(el.dataset.i, 10)));
    toast(t('detail.ratingDeleted'), { label: t('btn.undo'), fn: () => saveReed(before) });
  },
  delreed: (el, rerender) => { confirmId = el.dataset.id; rerender(); },
  delno: (el, rerender) => { confirmId = null; rerender(); },
  delyes: async el => {
    const r = reedById(el.dataset.id);
    confirmId = null;
    closeSheet();
    await deleteReed(r.id);
    toast(t('detail.reedDeleted', { id: reedLabel(r) }), { label: t('btn.undo'), fn: () => saveReed(r) });
  },
};

