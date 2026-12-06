// Start, Router und Ereignisse
import * as store from './store.js';
import { state, visibleInstruments, currentInstrument, instName, instShort, setInstrument } from './store.js';
import { t } from './i18n.js';
import { $, esc, go, closeSheet } from './ui.js';
import * as overview from './views/overview.js';
import * as rate from './views/rate.js';
import * as reed from './views/reed.js';
import * as newReed from './views/new-reed.js';
import * as compare from './views/compare.js';
import * as backup from './views/backup.js';
import * as settings from './views/settings.js';

const TABS = ['overview', 'compare', 'backup', 'settings'];
const SHEETS = { rate, reed, new: newReed, edit: newReed };
const actions = { ...overview.actions, ...rate.actions, ...reed.actions, ...compare.actions, ...backup.actions, ...settings.actions };

let installEvent = null;
let updateReady = false;
let lastSheetKey = '';

function parseRoute() {
  const [name = '', id = null] = location.hash.replace(/^#\/?/, '').split('/');
  if (SHEETS[name]) return { tab: 'overview', sheet: name, id };
  return { tab: TABS.includes(name) ? name : 'overview', sheet: null, id: null };
}

const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

function banners() {
  const out = [];
  if (updateReady) out.push(`<div class="banner"><span>${t('ban.update')}</span><button type="button" class="btn small" data-act="reload">${t('ban.reload')}</button></div>`);
  if (state.memoryOnly) out.push(`<div class="banner warn">${t('ban.memoryOnly')}</div>`);
  if (isIOS() && !isStandalone() && !state.settings.installHintDismissed)
    out.push(`<div class="banner"><span>${t('ban.iosInstall')}</span><button type="button" class="icon" data-act="dismiss-install" aria-label="${t('btn.close')}">✕</button></div>`);
  if (backup.backupDue() && parseRoute().tab !== 'backup')
    out.push(`<div class="banner"><span>${state.settings.lastBackup ? t('ban.backup', { n: backup.BACKUP_DAYS }) : t('ban.backupNever')}</span><a class="btn small" href="#/backup" data-nav>${t('ban.backupBtn')}</a></div>`);
  return out.join('');
}

function instrumentBar(tab) {
  const vis = visibleInstruments();
  if (!['overview', 'compare'].includes(tab) || vis.length < 2) return '';
  const cur = currentInstrument();
  const useShort = vis.length > 3;
  return `<div class="chips" role="group" aria-label="${t('nav.instrument')}">${vis.map(i =>
    `<button type="button" data-act="inst" data-id="${i.id}" aria-pressed="${cur && cur.id === i.id}" title="${esc(instName(i))}">${esc(useShort && instShort(i) ? instShort(i) : instName(i))}</button>`).join('')}</div>`;
}

function render() {
  if (!state.loaded) return;
  const { tab, sheet, id } = parseRoute();
  document.title = 'Blattbuch';
  $('#instbar').innerHTML = instrumentBar(tab);
  $('#banners').innerHTML = banners();
  const view = { overview, compare, backup, settings }[tab];
  $('#view').innerHTML = tab === 'settings' ? view.render(!!installEvent) : view.render();
  document.querySelectorAll('nav.bar a').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === tab));
  document.querySelectorAll('nav.bar a').forEach(a => { a.querySelector('span').textContent = t('nav.' + a.dataset.tab); });
  $('#fab').hidden = tab !== 'overview' || !currentInstrument() || !!sheet;
  $('#fab').textContent = t('ov.newReed');
  renderSheet(sheet, id);
}

function renderSheet(sheet, id) {
  const root = $('#sheet');
  const key = sheet ? sheet + '/' + id : '';
  if (!sheet) {
    if (lastSheetKey) { rate.reset(); reed.reset(); }
    root.hidden = true; root.innerHTML = ''; lastSheetKey = ''; document.body.classList.remove('locked');
    return;
  }
  const panel = root.querySelector('.panel');
  const keep = key === lastSheetKey && panel ? panel.scrollTop : 0;
  root.innerHTML = `<div class="scrim" data-act="close"></div>
    <div class="panel${key === lastSheetKey ? '' : ' enter'}" role="dialog" aria-modal="true"><div class="grip"></div><div class="in">${SHEETS[sheet].render(id)}</div></div>`;
  root.hidden = false;
  document.body.classList.add('locked');
  root.querySelector('.panel').scrollTop = keep;
  SHEETS[sheet].afterRender?.();
  lastSheetKey = key;
}

// ---- Ereignisse ----
document.addEventListener('click', async e => {
  const nav = e.target.closest('a[data-nav]');
  if (nav) { e.preventDefault(); go(nav.getAttribute('href'), nav.hasAttribute('data-replace')); return; }
  const a = e.target.closest('[data-act]');
  if (!a || a.disabled) return;
  const act = a.dataset.act;
  if (act === 'close') return closeSheet();
  if (act === 'inst') return setInstrument(a.dataset.id);
  if (act === 'reload') { const reg = await navigator.serviceWorker?.getRegistration(); if (reg?.waiting) reg.waiting.postMessage('skipWaiting'); else location.reload(); return; }
  if (act === 'dismiss-install') return store.saveSettings({ installHintDismissed: true });
  if (act === 'install' && installEvent) { installEvent.prompt(); installEvent = null; return render(); }
  if (actions[act]) await actions[act](a, render);
});

document.addEventListener('input', e => {
  if (e.target.dataset.bind) rate.bind(e.target.dataset.bind, e.target.value);
  if (e.target.closest('#reedform')) newReed.preview();
});

document.addEventListener('change', e => {
  if (e.target.id === 'importfile') backup.onFile(e.target, render);
});

document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'reedform') newReed.submit();
  if (e.target.id === 'instform') settings.submit();
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

window.addEventListener('hashchange', () => { render(); if (!parseRoute().sheet) window.scrollTo(0, 0); });

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; render(); });

// ---- Service Worker (offline) ----
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const sw = reg.installing;
      sw?.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) { updateReady = true; render(); }
      });
    });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updateReady && !reloaded) { reloaded = true; location.reload(); } });
}

store.onChange(render);
store.init().then(render);
