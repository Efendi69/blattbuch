// Speicherschicht: alles in IndexedDB auf dem Gerät. Für Stufe 2 (Capacitor) nur diese Datei austauschen.
const DB_NAME = 'blattbuch';
const DB_VERSION = 1;
let dbp = null;
let memoryOnly = false;
const mem = { reeds: new Map(), meta: new Map() };

function req(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    if (!('indexedDB' in self)) return reject(new Error('no-idb'));
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('reeds')) db.createObjectStore('reeds', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return dbp;
}

async function tx(stores, mode, fn) {
  const db = await open();
  const t = db.transaction(stores, mode);
  const out = fn(t);
  await new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
  return out;
}

export async function loadAll() {
  try {
    const db = await open();
    const t = db.transaction(['reeds', 'meta'], 'readonly');
    const reeds = await req(t.objectStore('reeds').getAll());
    const keys = await req(t.objectStore('meta').getAllKeys());
    const vals = await req(t.objectStore('meta').getAll());
    const meta = Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
    return { reeds, meta, memoryOnly: false };
  } catch (e) {
    memoryOnly = true;
    return { reeds: [], meta: {}, memoryOnly: true };
  }
}

export async function putReed(reed) {
  if (memoryOnly) return void mem.reeds.set(reed.id, reed);
  await tx(['reeds'], 'readwrite', t => t.objectStore('reeds').put(reed));
}

export async function putReeds(reeds) {
  if (memoryOnly) return void reeds.forEach(r => mem.reeds.set(r.id, r));
  await tx(['reeds'], 'readwrite', t => { const s = t.objectStore('reeds'); reeds.forEach(r => s.put(r)); });
}

export async function deleteReed(id) {
  if (memoryOnly) return void mem.reeds.delete(id);
  await tx(['reeds'], 'readwrite', t => t.objectStore('reeds').delete(id));
}

export async function putMeta(key, value) {
  if (memoryOnly) return void mem.meta.set(key, value);
  await tx(['meta'], 'readwrite', t => t.objectStore('meta').put(value, key));
}

export async function clearAll() {
  if (memoryOnly) { mem.reeds.clear(); mem.meta.clear(); return; }
  await tx(['reeds', 'meta'], 'readwrite', t => { t.objectStore('reeds').clear(); t.objectStore('meta').clear(); });
}

// Bittet den Browser, die Daten nicht automatisch zu löschen
export async function requestPersist() {
  try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch {}
}
