// js/store.js — IndexedDB-first KV store, safe v4 upgrade timeout & Virtual List
export const DB_NAME = 'mindlib_db';
export const DB_VERSION = 4;
export const STORES = ['summaries', 'debates', 'audio', 'cheatsheets', 'cases', 'kv'];

const MIGRATE_KEYS = [
  'mindlib_profile', 'mindlib_srs', 'mindlib_highlights', 'mindlib_notes',
  'mindlib_principles', 'mindlib_glossary_wiki', 'mindlib_exps', 'mindlib_stats',
  'mindlib_ui_prefs', 'mindlib_shelf', 'mindlib_custom_shelves', 'mindlib_tracks',
  'mindlib_playlists', 'mindlib_read_marks', 'mindlib_conf_map', 'mindlib_scroll_map'
];

const BULKY_KEYS = new Set(['mindlib_profile', 'mindlib_highlights', 'mindlib_notes']);

let dbPromise = null;
const memCache = new Map();

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (!('indexedDB' in window)) return resolve(null);
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => {
      const lbl = document.getElementById('idbStatusLabel');
      if (lbl) lbl.textContent = 'Storage Fallback';
      done(null);
    }, 2000);

    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((name) => {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: 'id' });
          }
        });
      };
      req.onsuccess = (e) => {
        clearTimeout(timer);
        const lbl = document.getElementById('idbStatusLabel');
        if (lbl) lbl.textContent = 'Offline DB ✓';
        done(e.target.result);
      };
      req.onerror = () => {
        clearTimeout(timer);
        done(null);
      };
      req.onblocked = () => {
        clearTimeout(timer);
        const lbl = document.getElementById('idbStatusLabel');
        if (lbl) lbl.textContent = 'Reload to upgrade DB';
        done(null);
      };
    } catch {
      clearTimeout(timer);
      done(null);
    }
  });
  return dbPromise;
}

export async function idbPut(store, rec) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((res) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(rec);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    } catch { res(false); }
  });
}

export async function idbGet(store, id) {
  const db = await openDB();
  if (!db) return null;
  return new Promise((res) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const rq = tx.objectStore(store).get(id);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => res(null);
    } catch { res(null); }
  });
}

export async function idbGetAll(store) {
  const db = await openDB();
  if (!db) return [];
  return new Promise((res) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const rq = tx.objectStore(store).getAll();
      rq.onsuccess = () => res(Array.isArray(rq.result) ? rq.result : []);
      rq.onerror = () => res([]);
    } catch { res([]); }
  });
}

export async function idbDelete(store, id) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((res) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    } catch { res(false); }
  });
}

export async function idbClearStore(store) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((res) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = () => res(true);
      tx.onerror = () => res(false);
    } catch { res(false); }
  });
}

export async function hydrateAndMigrateKV() {
  const db = await openDB();
  if (!db) return;

  const existing = await idbGetAll('kv');
  existing.forEach((rec) => {
    if (rec && typeof rec.id === 'string') memCache.set(rec.id, rec.value);
  });

  for (const key of MIGRATE_KEYS) {
    if (memCache.has(key)) continue;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        memCache.set(key, raw);
        await idbPut('kv', { id: key, value: raw, updatedAt: Date.now() });
      }
    } catch {}
  }
}

export function safeGet(key) {
  if (memCache.has(key)) return memCache.get(key);
  try { return localStorage.getItem(key); } catch { return null; }
}

export function safeSet(key, value) {
  const str = String(value);
  memCache.set(key, str);
  idbPut('kv', { id: key, value: str, updatedAt: Date.now() });
  if (!BULKY_KEYS.has(key)) {
    try { localStorage.setItem(key, str); } catch {}
  }
  return true;
}

export function safeRemove(key) {
  memCache.delete(key);
  idbDelete('kv', key);
  try { localStorage.removeItem(key); } catch {}
}

export function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

export function renderVirtualList(container, items, renderItemHtml, opts = {}) {
  if (!container) return;
  const estHeight = opts.rowHeight || 110;
  const chunkSize = opts.chunkSize || 24;
  let rendered = 0;

  if (container._vlObserver) {
    container._vlObserver.disconnect();
    container._vlObserver = null;
  }

  container.innerHTML = '';
  if (!items || !items.length) return;

  const sentinel = document.createElement('div');
  sentinel.style.height = '1px';
  sentinel.setAttribute('aria-hidden', 'true');
  container.appendChild(sentinel);

  function appendNext() {
    if (rendered >= items.length) {
      if (container._vlObserver) container._vlObserver.disconnect();
      sentinel.remove();
      return;
    }
    const slice = items.slice(rendered, rendered + chunkSize);
    const html = slice.map((item, i) => renderItemHtml(item, rendered + i)).join('');
    sentinel.insertAdjacentHTML('beforebegin', html);
    rendered += slice.length;
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) appendNext();
  }, { rootMargin: `${estHeight * 3}px 0px` });

  container._vlObserver = observer;
  appendNext();
  if (rendered < items.length) observer.observe(sentinel);
}
