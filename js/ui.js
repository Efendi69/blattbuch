// Kleine Helfer für die Oberfläche
import { t, fmtNum } from './i18n.js';
import { quality } from './model.js';

export const $ = s => document.querySelector(s);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const pill = v => `<span class="pill q${quality(v)}">${fmtNum(v)}</span>`;

export const qualityLabel = v => t('q' + quality(v));

// Navigation innerhalb der App; merkt sich, dass „Zurück“ wieder in der App landet
export function go(hash, replace = false) {
  if (location.hash === hash) return;
  history[replace ? 'replaceState' : 'pushState']({ inApp: true }, '', hash);
  window.dispatchEvent(new Event('hashchange'));
}

// Overlay schließen: zurück, wenn wir es selbst geöffnet haben, sonst zur Übersicht
export function closeSheet() {
  if (history.state && history.state.inApp) history.back();
  else location.replace('#/');
}

let toastTimer;
export function toast(msg, action = null) {
  clearTimeout(toastTimer);
  let el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button" id="toast-action">${esc(action.label)}</button>` : ''}`;
  el.hidden = false;
  if (action) $('#toast-action').onclick = () => { el.hidden = true; action.fn(); };
  toastTimer = setTimeout(() => { el.hidden = true; }, action ? 6000 : 2800);
}

export function datalist(id, values) {
  return `<datalist id="${id}">${values.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
}
