import { STORAGE, CACHE_PREFIX } from '../config/app.js';
export function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); }
  catch { return fallback; }
}
export function write(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); } catch {} }
export function loadProgress(questions) {
  const saved = read(STORAGE.progress,null);
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  const legacy = read('defenseDone',{}), migrated = {};
  questions.forEach((q,i)=>{if(legacy?.[i]===true)migrated[q.id]=true;});
  write(STORAGE.progress,migrated); return migrated;
}
export async function eraseLocalData() {
  if ('serviceWorker' in navigator) {
    const scope = new URL('../../',import.meta.url).href;
    for(const r of await navigator.serviceWorker.getRegistrations()) if(r.scope===scope) await r.unregister();
  }
  if ('caches' in globalThis) for(const key of await caches.keys()) if(key.startsWith(CACHE_PREFIX)) await caches.delete(key);
  try { for(const key of [...Object.values(STORAGE),'defenseDone','defenseTheme'])localStorage.removeItem(key); } catch {}
}
