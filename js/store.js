// Zustand der App im Speicher, schreibt jede Änderung sofort über db.js auf das Gerät
import * as db from './db.js';
import { defaultInstruments, TEMPLATES } from './model.js';
import { t, setLang } from './i18n.js';

export const state = {
  reeds: [],
  instruments: [],
  settings: { lang: 'de', currentInstrument: null, lastBackup: null, installHintDismissed: false },
  memoryOnly: false,
  loaded: false,
};

let listener = () => {};
export const onChange = fn => { listener = fn; };
const changed = () => listener();

export async function init() {
  const { reeds, meta, memoryOnly } = await db.loadAll();
  state.reeds = reeds;
  state.memoryOnly = memoryOnly;
  const saved = meta.instruments || [];
  // neue Vorlagen späterer Versionen ergänzen, ohne Nutzereinstellungen zu verlieren
  const defaults = defaultInstruments().filter(d => !saved.some(s => s.id === d.id));
  state.instruments = [...saved, ...defaults];
  const browserLang = (navigator.language || 'de').slice(0, 2) === 'de' ? 'de' : 'en';
  state.settings = { ...state.settings, lang: meta.settings ? meta.settings.lang : browserLang, ...(meta.settings || {}) };
  setLang(state.settings.lang);
  state.loaded = true;
}

// ---- Instrumente ----
export const instName = i => (i ? i.name || (i.builtin ? t('inst.' + i.id) : i.id) : '');
export const instShort = i => (i ? i.short || (i.builtin ? t('instShort.' + i.id) : '') : '');
export const instrumentById = id => state.instruments.find(i => i.id === id);
export const visibleInstruments = () => state.instruments.filter(i => i.visible).sort((a, b) => a.order - b.order);
export const sortedInstruments = () => [...state.instruments].sort((a, b) => a.order - b.order);

export function currentInstrument() {
  const vis = visibleInstruments();
  return vis.find(i => i.id === state.settings.currentInstrument) || vis[0] || null;
}

export async function saveInstruments() {
  state.instruments.forEach((inst, idx) => { if (inst.order == null) inst.order = idx + 1; });
  await db.putMeta('instruments', state.instruments);
  changed();
}

export async function setInstrument(id) { await saveSettings({ currentInstrument: id }); }

// ---- Einstellungen ----
export async function saveSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  if (patch.lang) setLang(patch.lang);
  await db.putMeta('settings', state.settings);
  changed();
}

// ---- Blätter ----
export const reedById = id => state.reeds.find(r => r.id === id);
export const reedsOf = instId => state.reeds.filter(r => r.instrument === instId);

export async function saveReed(reed) {
  const i = state.reeds.findIndex(r => r.id === reed.id);
  if (i >= 0) state.reeds[i] = reed; else state.reeds.push(reed);
  changed();
  await db.putReed(reed);
  db.requestPersist();
}

export async function deleteReed(id) {
  state.reeds = state.reeds.filter(r => r.id !== id);
  changed();
  await db.deleteReed(id);
}

// Import zusammenführen: gleiche interne ID wird überschrieben, alles andere bleibt
export async function importData(parsed) {
  const byId = new Map(state.reeds.map(r => [r.id, r]));
  parsed.reeds.forEach(r => byId.set(r.id, r));
  state.reeds = [...byId.values()];
  for (const imp of parsed.instruments) {
    const own = instrumentById(imp.id);
    if (own) { if (imp.visible) own.visible = true; if (parsed.version === 2) Object.assign(own, imp); }
    else if (parsed.version === 2) state.instruments.push(imp);
  }
  // Instrumente, die im Import vorkommen, sichtbar machen
  parsed.reeds.forEach(r => { const i = instrumentById(r.instrument); if (i) i.visible = true; });
  await db.putReeds(parsed.reeds);
  await db.putMeta('instruments', state.instruments);
  db.requestPersist();
  changed();
}

export function importPreview(parsed) {
  const ids = new Set(state.reeds.map(r => r.id));
  const overwrite = parsed.reeds.filter(r => ids.has(r.id)).length;
  const unknownInst = parsed.reeds.filter(r => !instrumentById(r.instrument) && !parsed.instruments.some(i => i.id === r.instrument)).length;
  return { total: parsed.reeds.length, overwrite, added: parsed.reeds.length - overwrite, unknownInst };
}

export async function wipe() {
  await db.clearAll();
  state.reeds = [];
  state.instruments = defaultInstruments();
  state.settings = { ...state.settings, currentInstrument: null, lastBackup: null };
  await db.putMeta('settings', state.settings);
  changed();
}

export { TEMPLATES };
