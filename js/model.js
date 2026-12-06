// Rechenregeln und Hilfsfunktionen ohne Oberfläche (in tests/model.test.html geprüft)

export const LAST_N = 5;          // Wertung = Mittel der letzten 5 Bewertungen
export const MIN_RANK = 2;        // Rangliste ab 2 Bewertungen
export const WID_POINTS = [1, 3, 4, 3, 1]; // zu leicht … zu schwer
export const STATUSES = ['breakin', 'active', 'concert', 'retired'];

// Vorlagen. Namen und Kürzel kommen aus der Sprachdatei, solange der Nutzer sie nicht ändert.
export const TEMPLATES = [
  { id: 'b-kl',  packSize: 10 },
  { id: 'es-kl', packSize: 10 },
  { id: 'a-kl',  packSize: 10 },
  { id: 'bkl',   packSize: 5 },
  { id: 'ss',    packSize: 10 },
  { id: 'as',    packSize: 10 },
  { id: 'ts',    packSize: 5 },
  { id: 'bs',    packSize: 5 },
];

export function defaultInstruments() {
  return TEMPLATES.map((t, i) => ({
    id: t.id, builtin: true, name: '', short: '', visible: false, order: i + 1, packSize: t.packSize,
  }));
}

export const ratingTotal = r => (r.tone + r.response + WID_POINTS[r.resistance]) / 3;

export function reedScore(reed, n = LAST_N) {
  const rs = (reed.ratings || []).slice(-n);
  if (!rs.length) return null;
  return rs.reduce((s, r) => s + ratingTotal(r), 0) / rs.length;
}

export const uses = reed => (reed.ratings || []).length;

export function quality(v) {
  if (v == null) return 0;
  if (v >= 3.5) return 4;
  if (v >= 2.5) return 3;
  if (v >= 1.75) return 2;
  return 1;
}

// Kennung Nr/MMJJ plus Buchstabe, z. B. 1/1026b
export const pack = r => String(r.mon).padStart(2, '0') + String(r.yr).padStart(2, '0');
export const reedLabel = r => `${r.nr}/${pack(r)}${r.suffix || ''}`;

export function nextSuffix(reeds, instrument, nr, mon, yr, ignoreId = null) {
  const taken = reeds
    .filter(r => r.instrument === instrument && r.nr === nr && r.mon === mon && r.yr === yr && r.id !== ignoreId)
    .map(r => r.suffix || '');
  if (!taken.includes('')) return '';
  return [...'bcdefghijklmnopqrstuvwxyz'].find(c => !taken.includes(c)) || 'z';
}

// Vorschlag für ein neues Blatt: nächste Nr. aus der letzten Packung, nach voller Packung Nr. 1 und aktueller Monat
export function suggestNew(reeds, instrument, packSize = 10, now = new Date()) {
  const own = reeds.filter(r => r.instrument === instrument)
    .sort((a, b) => (b.created || '').localeCompare(a.created || ''));
  const last = own[0];
  const fresh = { nr: 1, mon: now.getMonth() + 1, yr: now.getFullYear() % 100 };
  const base = !last ? fresh : last.nr >= packSize ? fresh : { nr: last.nr + 1, mon: last.mon, yr: last.yr };
  return { ...base, brand: last?.brand || '', type: last?.type || '', strength: last?.strength || '' };
}

export function isRetired(r) { return r.status === 'retired'; }

export function ranking(reeds) {
  return reeds
    .filter(r => !isRetired(r) && uses(r) >= MIN_RANK)
    .sort((a, b) => reedScore(b) - reedScore(a) || uses(b) - uses(a));
}

export function firstPlayedFrom(ratings) {
  if (!ratings || !ratings.length) return null;
  return ratings.map(r => r.at).sort()[0];
}

export function daysSince(iso, now = Date.now()) {
  if (!iso) return null;
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 864e5));
}

export function addRating(reed, { tone, response, resistance, note = '' }, at = new Date().toISOString()) {
  const ratings = [...(reed.ratings || []), { at, tone, response, resistance, note: note.trim() }];
  // Status bleibt bewusst manuell
  return { ...reed, ratings, firstPlayed: firstPlayedFrom(ratings) };
}

export function removeRating(reed, index) {
  const ratings = reed.ratings.filter((_, i) => i !== index);
  return { ...reed, ratings, firstPlayed: firstPlayedFrom(ratings) };
}

// Sorten-Vergleich: gruppiert nach Marke, Marke+Sorte oder Marke+Sorte+Stärke (inkl. aussortierter Blätter)
export function compareGroups(reeds, level = 3) {
  const groups = new Map();
  for (const r of reeds) {
    const parts = [r.brand, r.type, r.strength].slice(0, level).map(x => (x || '').trim());
    const key = parts.join('\u0001');
    if (!groups.has(key)) groups.set(key, { parts, reeds: [] });
    groups.get(key).reeds.push(r);
  }
  return [...groups.values()].map(g => {
    const scores = g.reeds.map(r => reedScore(r)).filter(v => v != null);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
    const best = g.reeds.filter(r => reedScore(r) != null).sort((a, b) => reedScore(b) - reedScore(a))[0] || null;
    return { parts: g.parts, count: g.reeds.length, rated: scores.length, retired: g.reeds.filter(isRetired).length, avg, best };
  }).sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1));
}

// Bisherige Eingaben als Vorschlagsliste
export function knownValues(reeds, field) {
  const count = new Map();
  for (const r of reeds) { const v = (r[field] || '').trim(); if (v) count.set(v, (count.get(v) || 0) + 1); }
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(e => e[0]);
}

export function newId(prefix = 'r') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
