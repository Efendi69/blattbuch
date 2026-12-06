// Bildschirm 4: Neues Blatt (und Bearbeiten). Schlägt nächste Nr. und letzte Packung vor.
import { state, currentInstrument, instName, reedById, saveReed, instrumentById } from '../store.js';
import { suggestNew, nextSuffix, reedLabel, knownValues, newId, STATUSES } from '../model.js';
import { t } from '../i18n.js';
import { esc, datalist, closeSheet, toast, go } from '../ui.js';

let editId = null;

export function render(id = null) {
  editId = id;
  const r = id ? reedById(id) : null;
  if (id && !r) return `<p>${t('err.notFound')}</p>`;
  const inst = r ? instrumentById(r.instrument) : currentInstrument();
  if (!inst) return `<p>${t('ob.text')}</p>`;
  const v = r || { ...suggestNew(state.reeds, inst.id, inst.packSize), note: '', status: 'breakin' };
  const field = (key, list, ph) => `<div class="field"><label for="f-${key}">${t('reed.' + key)}</label>
      <input id="f-${key}" list="dl-${key}" value="${esc(v[key])}" placeholder="${ph}" autocomplete="off" autocapitalize="words">${datalist('dl-' + key, list)}</div>`;
  return `
    <h3>${r ? t('new.editTitle', { id: esc(reedLabel(r)) }) : t('new.title')} <small class="meta">${esc(instName(inst))}</small></h3>
    <form id="reedform" data-inst="${inst.id}" novalidate>
      <div class="grid3">
        <div class="field"><label for="f-nr">${t('reed.nr')}</label><input id="f-nr" type="number" inputmode="numeric" min="1" max="999" value="${v.nr}"></div>
        <div class="field"><label for="f-mon">${t('reed.mon')}</label><input id="f-mon" type="number" inputmode="numeric" min="1" max="12" value="${v.mon}"></div>
        <div class="field"><label for="f-yr">${t('reed.yr')}</label><input id="f-yr" type="number" inputmode="numeric" min="0" max="99" value="${String(v.yr).padStart(2, '0')}"></div>
      </div>
      <p class="hint" id="f-preview" aria-live="polite"></p>
      <div class="grid2">
        ${field('brand', knownValues(state.reeds, 'brand'), 'Vandoren')}
        ${field('type', knownValues(state.reeds, 'type'), 'V12')}
      </div>
      ${field('strength', knownValues(state.reeds, 'strength'), '3,5')}
      <div class="field"><label for="f-note">${t('reed.note')}</label><input id="f-note" value="${esc(v.note)}"></div>
      ${r ? `<div class="field"><label for="f-status">${t('detail.status')}</label><select id="f-status">${STATUSES.map(st =>
        `<option value="${st}" ${st === r.status ? 'selected' : ''}>${t('status.' + st)}</option>`).join('')}</select></div>` : ''}
      <div class="actions">
        <button type="button" class="btn ghost" data-act="close">${t('btn.cancel')}</button>
        <button type="submit" class="btn">${r ? t('btn.save') : t('new.create')}</button>
      </div>
    </form>`;
}

function read() {
  const f = document.getElementById('reedform');
  const g = id => document.getElementById(id)?.value.trim() ?? '';
  const nr = parseInt(g('f-nr'), 10), mon = parseInt(g('f-mon'), 10), yr = parseInt(g('f-yr'), 10);
  if (!(nr >= 1 && nr <= 999) || !(mon >= 1 && mon <= 12) || !(yr >= 0 && yr <= 99)) return null;
  const instrument = f.dataset.inst;
  const old = editId ? reedById(editId) : null;
  const samePack = old && old.nr === nr && old.mon === mon && old.yr === yr;
  const suffix = samePack ? old.suffix : nextSuffix(state.reeds, instrument, nr, mon, yr, editId);
  return { instrument, nr, mon, yr, suffix, brand: g('f-brand'), type: g('f-type'), strength: g('f-strength'), note: g('f-note'),
    ...(old ? { status: g('f-status') || old.status } : {}) };
}

export function afterRender() { preview(); }

export function preview() {
  const p = document.getElementById('f-preview');
  if (!p) return;
  const b = read();
  p.innerHTML = b
    ? `${t('new.label')} <span class="rid">${esc(reedLabel(b))}</span>${b.suffix && !(editId && reedById(editId)?.suffix === b.suffix) ? ' · ' + t('new.suffixAdded') : ''}`
    : t('new.invalid');
}

export async function submit() {
  const b = read();
  if (!b) { preview(); return; }
  if (editId) {
    const old = reedById(editId);
    await saveReed({ ...old, ...b });
    go('#/reed/' + editId, true);
    return;
  }
  const reed = { id: newId(), ...b, status: 'breakin', created: new Date().toISOString(), firstPlayed: null, ratings: [] };
  closeSheet();
  await saveReed(reed);
  toast(t('new.created', { id: reedLabel(reed) }));
}
