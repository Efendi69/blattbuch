// Einlesen von Sicherungsdateien: Version 1 (Claude-Artefakt) und Version 2 (diese App)
import { STATUSES, firstPlayedFrom, newId } from './model.js';

const V1_INST = { B: 'b-kl', Es: 'es-kl', AS: 'as' };
const V1_STATUS = { 'Einspielen': 'breakin', 'Im Einsatz': 'active', 'Konzertblatt': 'concert', 'Aussortiert': 'retired' };

const int = (v, min, max) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
const str = v => (v == null ? '' : String(v)).slice(0, 200);
const iso = v => { if (!v) return null; const d = new Date(v); return isNaN(d) ? null : d.toISOString(); };

function cleanRating(q, v1) {
  const tone = int(v1 ? q.ton : q.tone, 1, 4);
  const response = int(v1 ? q.an : q.response, 1, 4);
  const resistance = int(v1 ? q.wid : q.resistance, 0, 4);
  const at = iso(q.at);
  if (tone == null || response == null || resistance == null || !at) return null;
  return { at, tone, response, resistance, note: str(q.note) };
}

function cleanReed(r, v1) {
  const instrument = v1 ? V1_INST[r.inst] : str(r.instrument);
  const nr = int(r.nr, 1, 999), mon = int(r.mon, 1, 12), yr = int(r.yr, 0, 99);
  if (!instrument || nr == null || mon == null || yr == null) return null;
  const ratings = (Array.isArray(r.ratings) ? r.ratings : []).map(q => cleanRating(q || {}, v1)).filter(Boolean)
    .sort((a, b) => a.at.localeCompare(b.at));
  const status = v1 ? (V1_STATUS[r.status] || 'breakin') : (STATUSES.includes(r.status) ? r.status : 'breakin');
  return {
    id: str(r.id) || newId(),
    instrument, nr, mon, yr,
    suffix: /^[a-z]?$/.test(r.suffix || '') ? (r.suffix || '') : '',
    brand: str(v1 ? r.marke : r.brand),
    type: str(v1 ? r.sorte : r.type),
    strength: str(v1 ? r.staerke : r.strength),
    note: str(r.note),
    status,
    created: iso(r.created) || ratings[0]?.at || new Date().toISOString(),
    firstPlayed: firstPlayedFrom(ratings),
    ratings,
  };
}

function cleanInstrument(i) {
  if (!i || !i.id) return null;
  return {
    id: str(i.id), builtin: !!i.builtin, name: str(i.name), short: str(i.short).slice(0, 6),
    visible: i.visible !== false, order: int(i.order, 0, 9999) ?? 999, packSize: int(i.packSize, 1, 99) ?? 10,
  };
}

// Liefert { version, reeds, instruments, skipped } oder wirft einen Fehler mit code
export function parseBackup(text) {
  let j;
  try { j = JSON.parse(text); } catch { throw Object.assign(new Error('json'), { code: 'invalid' }); }
  const list = Array.isArray(j) ? j : j?.reeds;
  if (!Array.isArray(list)) throw Object.assign(new Error('format'), { code: 'invalid' });
  if (j && !Array.isArray(j) && j.app && j.app !== 'Blattbuch') throw Object.assign(new Error('app'), { code: 'invalid' });
  const version = Array.isArray(j) || !j.version || j.version === 1 ? 1 : 2;
  if (version === 2 && j.version > 2) throw Object.assign(new Error('newer'), { code: 'newer' });
  const v1 = version === 1;
  const reeds = list.map(r => cleanReed(r || {}, v1)).filter(Boolean);
  const instruments = v1
    ? [...new Set(reeds.map(r => r.instrument))].map(id => ({ id, visible: true }))
    : (Array.isArray(j.instruments) ? j.instruments.map(cleanInstrument).filter(Boolean) : []);
  return { version, reeds, instruments, skipped: list.length - reeds.length };
}

export function buildBackup(reeds, instruments, settings) {
  return {
    app: 'Blattbuch', version: 2, exportedAt: new Date().toISOString(),
    settings: { lang: settings.lang }, instruments, reeds,
  };
}
