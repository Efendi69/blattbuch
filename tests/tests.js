// Tests der Rechenregeln und des Imports. Im Browser über model.test.html, oder mit: node tests/tests.js
import * as M from '../js/model.js';
import { parseBackup, buildBackup } from '../js/migrate.js';

const results = [];
const eq = (name, got, want) => results.push({ name, ok: JSON.stringify(got) === JSON.stringify(want), got, want });
const near = (name, got, want) => results.push({ name, ok: Math.abs(got - want) < 1e-9, got, want });

const R = (tone, response, resistance, at = '2026-10-01T10:00:00.000Z') => ({ tone, response, resistance, at, note: '' });

// Punkte und Gesamt
near('Gesamt passend 4/4', M.ratingTotal(R(4, 4, 2)), 4);
near('Gesamt zu leicht', M.ratingTotal(R(4, 4, 0)), 3);
near('Gesamt etwas schwer', M.ratingTotal(R(2, 3, 3)), (2 + 3 + 3) / 3);
// Wertung = Mittel der letzten 5
const reed = { ratings: [R(1, 1, 0), R(4, 4, 2), R(4, 4, 2), R(4, 4, 2), R(4, 4, 2), R(4, 4, 2)] };
near('Wertung ignoriert 6. älteste', M.reedScore(reed), 4);
eq('Wertung ohne Bewertung', M.reedScore({ ratings: [] }), null);
// Kennung
eq('Kennung MMJJ', M.reedLabel({ nr: 1, mon: 10, yr: 26, suffix: '' }), '1/1026');
eq('Kennung Monat zweistellig', M.reedLabel({ nr: 3, mon: 3, yr: 27, suffix: 'b' }), '3/0327b');
const reeds = [{ id: 'a', instrument: 'b-kl', nr: 1, mon: 10, yr: 26, suffix: '' }, { id: 'b', instrument: 'b-kl', nr: 1, mon: 10, yr: 26, suffix: 'b' }];
eq('Doppelte Kennung → c', M.nextSuffix(reeds, 'b-kl', 1, 10, 26), 'c');
eq('Anderes Instrument → kein Buchstabe', M.nextSuffix(reeds, 'as', 1, 10, 26), '');
eq('Frei → kein Buchstabe', M.nextSuffix(reeds, 'b-kl', 2, 10, 26), '');
// Vorschlag
const now = new Date('2026-12-05T12:00:00Z');
eq('Vorschlag leer', M.suggestNew([], 'b-kl', 10, now), { nr: 1, mon: 12, yr: 26, brand: '', type: '', strength: '' });
eq('Vorschlag nächste Nr.', M.suggestNew([{ instrument: 'b-kl', nr: 4, mon: 10, yr: 26, created: '2026-11-01', brand: 'V', type: 'V12', strength: '3' }], 'b-kl', 10, now),
  { nr: 5, mon: 10, yr: 26, brand: 'V', type: 'V12', strength: '3' });
eq('Vorschlag nach voller Packung', M.suggestNew([{ instrument: 'b-kl', nr: 10, mon: 10, yr: 26, created: '2026-11-01' }], 'b-kl', 10, now).nr, 1);
// Rangliste
const rk = M.ranking([
  { id: 'x', status: 'active', ratings: [R(2, 2, 2), R(2, 2, 2)] },
  { id: 'y', status: 'active', ratings: [R(4, 4, 2), R(4, 4, 2)] },
  { id: 'z', status: 'active', ratings: [R(4, 4, 2)] },
  { id: 'w', status: 'retired', ratings: [R(4, 4, 2), R(4, 4, 2)] },
]);
eq('Rangliste ab 2 Bewertungen, ohne Aussortierte', rk.map(r => r.id), ['y', 'x']);
// Erstes Anspielen
const r1 = M.addRating({ ratings: [], firstPlayed: null }, { tone: 3, response: 3, resistance: 2 }, '2026-11-02T08:00:00.000Z');
eq('Erstes Anspielen automatisch', r1.firstPlayed, '2026-11-02T08:00:00.000Z');
eq('Erstes Anspielen nach Löschen neu', M.removeRating(r1, 0).firstPlayed, null);
// Vergleich
const cg = M.compareGroups([
  { brand: 'V', type: 'V12', strength: '3', status: 'retired', ratings: [R(2, 2, 2)] },
  { brand: 'V', type: 'V12', strength: '3', status: 'active', ratings: [R(4, 4, 2)] },
  { brand: 'R', type: 'X', strength: '3', status: 'active', ratings: [] },
], 3);
eq('Vergleich inkl. Aussortierter', [cg[0].count, cg[0].retired, cg[0].rated], [2, 1, 2]);

// Import Version 1 (Format aus dem Claude-Artefakt)
const v1 = JSON.stringify({ app: 'Blattbuch', version: 1, exportiert: '2026-10-24T00:00:00Z', reeds: [
  { id: 'r1', inst: 'B', nr: 1, mon: 10, yr: 26, suffix: '', marke: 'Vandoren', sorte: 'V12', staerke: '3,5', note: 'Test', status: 'Konzertblatt',
    first: '2026-10-02T18:00:00.000Z', created: '2026-10-01T18:00:00.000Z',
    ratings: [{ at: '2026-10-02T18:00:00.000Z', ton: 4, an: 3, wid: 2, note: 'Probe' }, { at: '2026-10-05T18:00:00.000Z', ton: 3, an: 3, wid: 1, note: '' }] },
  { id: 'r2', inst: 'AS', nr: 2, mon: 9, yr: 26, suffix: 'b', marke: 'Rico', sorte: '', staerke: '2', note: '', status: 'Aussortiert', first: null, created: '2026-09-01T00:00:00.000Z', ratings: [] },
  { id: 'r3', inst: 'Es', nr: 'x', mon: 1, yr: 26, ratings: [] },
] });
const p1 = parseBackup(v1);
eq('v1: Version erkannt', p1.version, 1);
eq('v1: ungültiger Eintrag übersprungen', [p1.reeds.length, p1.skipped], [2, 1]);
eq('v1: Instrument B → b-kl', p1.reeds[0].instrument, 'b-kl');
eq('v1: Instrument AS → as', p1.reeds[1].instrument, 'as');
eq('v1: Status Konzertblatt → concert', p1.reeds[0].status, 'concert');
eq('v1: Status Aussortiert → retired', p1.reeds[1].status, 'retired');
eq('v1: Felder umbenannt', [p1.reeds[0].brand, p1.reeds[0].type, p1.reeds[0].strength], ['Vandoren', 'V12', '3,5']);
eq('v1: Bewertung umbenannt', p1.reeds[0].ratings[0], { at: '2026-10-02T18:00:00.000Z', tone: 4, response: 3, resistance: 2, note: 'Probe' });
eq('v1: erstes Anspielen', p1.reeds[0].firstPlayed, '2026-10-02T18:00:00.000Z');
eq('v1: Instrumente sichtbar', p1.instruments.map(i => i.id).sort(), ['as', 'b-kl']);
eq('v1: reines Array', parseBackup(JSON.stringify([{ id: 'q', inst: 'B', nr: 1, mon: 1, yr: 26, ratings: [] }])).reeds.length, 1);

// Rundreise Version 2
const back = JSON.stringify(buildBackup(p1.reeds, [{ id: 'b-kl', builtin: true, name: '', short: '', visible: true, order: 1, packSize: 10 }], { lang: 'de' }));
const p2 = parseBackup(back);
eq('v2: Version', p2.version, 2);
eq('v2: Rundreise verlustfrei', p2.reeds, p1.reeds);
let err = null; try { parseBackup('{"foo":1}'); } catch (e) { err = e.code; }
eq('Ungültige Datei erkannt', err, 'invalid');
err = null; try { parseBackup('{"app":"Blattbuch","version":3,"reeds":[]}'); } catch (e) { err = e.code; }
eq('Neuere Version erkannt', err, 'newer');

export default results;

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tests.js')) {
  const bad = results.filter(r => !r.ok);
  results.forEach(r => console.log((r.ok ? 'OK   ' : 'FAIL ') + r.name + (r.ok ? '' : `  got ${JSON.stringify(r.got)} want ${JSON.stringify(r.want)}`)));
  console.log(`\n${results.length - bad.length}/${results.length} bestanden`);
  process.exit(bad.length ? 1 : 0);
}
