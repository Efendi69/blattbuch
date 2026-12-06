// Sprachumschaltung. Texte stehen in lang/de.js und lang/en.js.
import de from './lang/de.js';
import en from './lang/en.js';

const dicts = { de, en };
let lang = 'de';

export function setLang(l) { lang = dicts[l] ? l : 'de'; document.documentElement.lang = lang; }
export const getLang = () => lang;
export const LANGS = [['de', 'Deutsch'], ['en', 'English']];

export function t(key, p = {}) {
  const s = dicts[lang][key] ?? dicts.de[key] ?? key;
  if (typeof s === 'function') return s(p);
  return s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? '');
}

const locale = () => (lang === 'de' ? 'de-DE' : 'en-GB');
export const fmtNum = v => (v == null ? '–' : v.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
export const fmtDate = iso => (iso ? new Date(iso).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–');
export const fmtDateLong = iso => (iso ? new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) : '–');
