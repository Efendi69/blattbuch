// Bildschirm 2: Bewerten – Ton, Ansprache, Widerstand, Speichern = 4 Fingertipps
import { reedById, saveReed, instrumentById, instName } from '../store.js';
import { addRating, ratingTotal, reedLabel } from '../model.js';
import { t, fmtNum } from '../i18n.js';
import { esc, pill, closeSheet, toast } from '../ui.js';
import { sortName } from './overview.js';

let s = null; // aktuelle Auswahl

export function render(id) {
  const r = reedById(id);
  if (!r) return `<p>${t('err.notFound')}</p>`;
  if (!s || s.id !== id) s = { id, tone: null, response: null, resistance: null, note: '', showNote: false };
  const ready = s.tone && s.response && s.resistance != null;
  const tot = ready ? ratingTotal(s) : null;
  const four = key => `<div class="opts four">${[1, 2, 3, 4].map(v =>
    `<button type="button" class="opt" data-act="pick" data-k="${key}" data-v="${v}" aria-pressed="${s[key] === v}">${t('q' + v)}</button>`).join('')}</div>`;
  return `
    <h3>${t('rate.title')} <span class="rid">${esc(reedLabel(r))}</span></h3>
    <p class="hint">${esc(sortName(r))} · ${esc(instName(instrumentById(r.instrument)))}</p>
    <fieldset class="cat"><legend>${t('rate.tone')}</legend>${four('tone')}</fieldset>
    <fieldset class="cat"><legend>${t('rate.response')}</legend>${four('response')}</fieldset>
    <fieldset class="cat"><legend>${t('rate.resistance')} <small>${t('rate.resistanceHint')}</small></legend>
      <div class="opts five">${[0, 1, 2, 3, 4].map(v =>
        `<button type="button" class="opt${v === 2 ? ' mid' : ''}" data-act="pick" data-k="resistance" data-v="${v}" aria-pressed="${s.resistance === v}">${t('wid' + v)}</button>`).join('')}</div>
    </fieldset>
    <div class="total"><span>${t('rate.total')}</span>${pill(tot)}</div>
    ${s.showNote
      ? `<div class="field"><label for="rnote">${t('rate.note')}</label><input id="rnote" data-bind="note" value="${esc(s.note)}" placeholder="${t('rate.notePh')}"></div>`
      : `<button type="button" class="link" data-act="shownote">${t('rate.addNote')}</button>`}
    <div class="actions">
      <button type="button" class="btn ghost" data-act="close">${t('btn.cancel')}</button>
      <button type="button" class="btn" data-act="saverate" ${ready ? '' : 'disabled'}>${t('btn.save')}</button>
    </div>`;
}

export const bind = (key, value) => { if (s) s[key] = value; };
export const reset = () => { s = null; };

export const actions = {
  pick: (el, rerender) => { s[el.dataset.k] = parseInt(el.dataset.v, 10); rerender(); },
  shownote: (el, rerender) => { s.showNote = true; rerender(); document.getElementById('rnote')?.focus(); },
  saverate: async () => {
    if (!(s.tone && s.response && s.resistance != null)) return;
    const r = addRating(reedById(s.id), s);
    const total = ratingTotal(s);
    s = null;
    closeSheet();
    await saveReed(r);
    toast(t('rate.saved', { id: reedLabel(r), v: fmtNum(total) }));
  },
};
