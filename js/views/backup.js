// Bildschirm 6: Sicherung – Export/Import als JSON-Datei, Daten löschen
import { state, saveSettings, importData, importPreview, wipe } from '../store.js';
import { parseBackup, buildBackup } from '../migrate.js';
import { t, fmtDateLong } from '../i18n.js';
import { toast } from '../ui.js';

let pending = null;   // eingelesene, noch nicht übernommene Datei
let confirmWipe = false;

export const BACKUP_DAYS = 30;
export function backupDue() {
  if (!state.reeds.length) return false;
  const last = state.settings.lastBackup;
  const days = iso => (Date.now() - new Date(iso).getTime()) / 864e5;
  if (last) return days(last) > BACKUP_DAYS;
  // noch nie gesichert: erst erinnern, wenn das älteste Blatt eine Woche alt ist
  const oldest = state.reeds.map(r => r.created).sort()[0];
  return !!oldest && days(oldest) > 7;
}

const canShareFiles = () => {
  try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.json', { type: 'application/json' })] }); }
  catch { return false; }
};

export function render() {
  const nRatings = state.reeds.reduce((s, r) => s + (r.ratings || []).length, 0);
  let h = `<h2>${t('bk.title')}</h2>
    <div class="card">
      <p>${t('bk.count', { reeds: state.reeds.length, ratings: nRatings })}</p>
      <p class="hint">${state.settings.lastBackup ? t('bk.last', { d: fmtDateLong(state.settings.lastBackup) }) : t('bk.never')}</p>
      <p class="hint">${t('bk.why')}</p>
      <div class="actions">
        ${canShareFiles() ? `<button type="button" class="btn" data-act="bk-share">${t('bk.share')}</button>` : ''}
        <button type="button" class="btn ${canShareFiles() ? 'ghost' : ''}" data-act="bk-download">${t('bk.download')}</button>
      </div>
    </div>
    <h2>${t('bk.importTitle')}</h2>
    <div class="card">
      <p class="hint">${t('bk.importHint')}</p>
      <label class="btn ghost filebtn">${t('bk.choose')}<input type="file" id="importfile" accept="application/json,.json,.txt"></label>`;
  if (pending) {
    const p = importPreview(pending);
    h += `<div class="confirm ok">
        <p><b>${t('bk.found', { v: pending.version, n: p.total })}</b></p>
        <p>${t('bk.preview', { added: p.added, overwrite: p.overwrite })}${pending.skipped ? ' ' + t('bk.skipped', { n: pending.skipped }) : ''}</p>
        <div class="actions"><button type="button" class="btn ghost" data-act="bk-cancel">${t('btn.cancel')}</button>
        <button type="button" class="btn" data-act="bk-apply">${t('bk.apply')}</button></div></div>`;
  }
  h += `</div>
    <h2>${t('bk.wipeTitle')}</h2>
    <div class="card">
      <p class="hint">${t('bk.wipeHint')}</p>
      ${confirmWipe
        ? `<div class="confirm"><p><b>${t('bk.wipeConfirm')}</b></p><div class="actions">
            <button type="button" class="btn ghost" data-act="bk-wipeno">${t('btn.cancel')}</button>
            <button type="button" class="btn danger" data-act="bk-wipeyes">${t('bk.wipeYes')}</button></div></div>`
        : `<button type="button" class="btn ghost danger-text" data-act="bk-wipe">${t('bk.wipe')}</button>`}
    </div>`;
  return h;
}

function file() {
  const data = JSON.stringify(buildBackup(state.reeds, state.instruments, state.settings), null, 1);
  const name = `Blattbuch_${new Date().toISOString().slice(0, 10)}.json`;
  return new File([data], name, { type: 'application/json' });
}

async function done() { await saveSettings({ lastBackup: new Date().toISOString() }); toast(t('bk.saved')); }

export async function onFile(input, rerender) {
  const f = input.files[0];
  input.value = '';
  if (!f) return;
  try { pending = parseBackup(await f.text()); }
  catch (e) { pending = null; toast(e.code === 'newer' ? t('bk.newer') : t('bk.invalid')); }
  rerender();
}

export const actions = {
  'bk-share': async () => {
    try { await navigator.share({ files: [file()], title: 'Blattbuch' }); await done(); }
    catch (e) { if (e.name !== 'AbortError') toast(t('bk.failed')); }
  },
  'bk-download': async () => {
    const f = file();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    await done();
  },
  'bk-cancel': (el, rerender) => { pending = null; rerender(); },
  'bk-apply': async () => {
    const n = pending.reeds.length;
    await importData(pending);
    pending = null;
    toast(t('bk.imported', { n }));
  },
  'bk-wipe': (el, rerender) => { confirmWipe = true; rerender(); },
  'bk-wipeno': (el, rerender) => { confirmWipe = false; rerender(); },
  'bk-wipeyes': async () => { confirmWipe = false; await wipe(); toast(t('bk.wiped')); },
};
