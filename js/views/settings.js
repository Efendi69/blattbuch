// Bildschirm 7: Einstellungen – Instrumente verwalten, Sprache, Info
import { state, sortedInstruments, instName, instShort, saveInstruments, saveSettings, reedsOf } from '../store.js';
import { newId } from '../model.js';
import { t, LANGS } from '../i18n.js';
import { esc, toast } from '../ui.js';

let editing = null;   // id des Instruments im Bearbeiten-Modus oder 'new'
export const APP_VERSION = '2.0.0';

export function render(installAvailable) {
  const list = sortedInstruments();
  return `<h2>${t('set.lang')}</h2>
    <div class="seg" role="group" aria-label="${t('set.lang')}">
      ${LANGS.map(([code, label]) => `<button type="button" data-act="set-lang" data-v="${code}" aria-pressed="${state.settings.lang === code}">${label}</button>`).join('')}
    </div>

    <h2>${t('set.instruments')}</h2>
    <p class="hint">${t('set.instHint')}</p>
    <ul class="list inst">${list.map((i, idx) => editing === i.id ? form(i) : `
      <li class="row">
        <label class="switch"><input type="checkbox" data-act="set-vis" data-id="${i.id}" ${i.visible ? 'checked' : ''}>
          <span><b>${esc(instName(i))}</b> <span class="meta">${esc(instShort(i))} · ${t('set.pack', { n: i.packSize })} · ${t('set.reedCount', { n: reedsOf(i.id).length })}</span></span></label>
        <span class="tools">
          <button type="button" class="icon" data-act="set-up" data-id="${i.id}" ${idx === 0 ? 'disabled' : ''} aria-label="${t('set.up')}">↑</button>
          <button type="button" class="icon" data-act="set-down" data-id="${i.id}" ${idx === list.length - 1 ? 'disabled' : ''} aria-label="${t('set.down')}">↓</button>
          <button type="button" class="icon" data-act="set-edit" data-id="${i.id}" aria-label="${t('btn.edit')}">✎</button>
        </span>
      </li>`).join('')}
      ${editing === 'new' ? form(null) : ''}
    </ul>
    ${editing === 'new' ? '' : `<button type="button" class="btn ghost block" data-act="set-edit" data-id="new">${t('set.add')}</button>`}

    ${installAvailable ? `<h2>${t('set.install')}</h2><button type="button" class="btn block" data-act="install">${t('set.installBtn')}</button>` : ''}

    <h2>${t('set.about')}</h2>
    <div class="card"><p>${t('set.privacy')}</p><p class="hint">Blattbuch ${APP_VERSION}</p></div>`;
}

function form(i) {
  const isNew = !i;
  return `<li class="row editing"><form id="instform" data-id="${isNew ? '' : i.id}" class="grid-form" novalidate>
    <div class="field"><label for="i-name">${t('set.name')}</label><input id="i-name" value="${esc(i?.name || '')}" placeholder="${esc(i ? instName({ ...i, name: '' }) : t('set.namePh'))}" maxlength="40"></div>
    <div class="grid2">
      <div class="field"><label for="i-short">${t('set.short')}</label><input id="i-short" value="${esc(i?.short || '')}" placeholder="${esc(i ? instShort({ ...i, short: '' }) : 'Bh')}" maxlength="6"></div>
      <div class="field"><label for="i-pack">${t('set.packSize')}</label><input id="i-pack" type="number" inputmode="numeric" min="1" max="99" value="${i?.packSize ?? 10}"></div>
    </div>
    ${i?.builtin ? `<p class="hint">${t('set.builtinHint')}</p>` : ''}
    <div class="actions">
      ${i && !i.builtin && !reedsOf(i.id).length ? `<button type="button" class="btn ghost danger-text" data-act="set-del" data-id="${i.id}">${t('btn.delete')}</button>` : ''}
      <button type="button" class="btn ghost" data-act="set-cancel">${t('btn.cancel')}</button>
      <button type="submit" class="btn">${t('btn.save')}</button>
    </div></form></li>`;
}

export async function submit() {
  const f = document.getElementById('instform');
  const name = document.getElementById('i-name').value.trim();
  const short = document.getElementById('i-short').value.trim();
  const packSize = Math.min(99, Math.max(1, parseInt(document.getElementById('i-pack').value, 10) || 10));
  if (!f.dataset.id) {
    if (!name) { toast(t('set.nameMissing')); return; }
    const order = Math.max(0, ...state.instruments.map(i => i.order)) + 1;
    state.instruments.push({ id: newId('i'), builtin: false, name, short, visible: true, order, packSize });
  } else {
    const i = state.instruments.find(x => x.id === f.dataset.id);
    if (!i.builtin && !name) { toast(t('set.nameMissing')); return; }
    Object.assign(i, { name, short, packSize });
  }
  editing = null;
  await saveInstruments();
}

async function move(id, dir) {
  const list = sortedInstruments();
  const idx = list.findIndex(i => i.id === id);
  const other = list[idx + dir];
  if (!other) return;
  list.forEach((i, k) => { i.order = k + 1; });
  [list[idx].order, other.order] = [other.order, list[idx].order];
  await saveInstruments();
}

export const actions = {
  'set-lang': el => saveSettings({ lang: el.dataset.v }),
  'set-vis': async el => { state.instruments.find(i => i.id === el.dataset.id).visible = el.checked; await saveInstruments(); },
  'set-up': el => move(el.dataset.id, -1),
  'set-down': el => move(el.dataset.id, 1),
  'set-edit': (el, rerender) => { editing = el.dataset.id; rerender(); document.getElementById('i-name')?.focus(); },
  'set-cancel': (el, rerender) => { editing = null; rerender(); },
  'set-del': async el => { state.instruments = state.instruments.filter(i => i.id !== el.dataset.id); editing = null; await saveInstruments(); },
};
