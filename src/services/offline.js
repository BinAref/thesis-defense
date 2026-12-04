import { CACHE_PREFIX,VERSION } from '../config/app.js';
import { eraseLocalData } from '../core/storage.js';
import { el,action } from '../core/dom.js';
import { t } from '../core/i18n.js';
export function createOfflineManager(onErase){
  const root=new URL('../../',import.meta.url),status=el('p',{className:'offline-status',text:t('offline.preparing'),attrs:{role:'status'}});
  let installPrompt=null,erased=false;
  const install=action(t('offline.install'),async()=>{try{if(installPrompt){await installPrompt.prompt();installPrompt=null;}else status.textContent=t('offline.instructions');await navigator.storage?.persist?.();}catch{status.textContent=t('offline.instructions');}},{className:'button primary'});
  const erase=action(t('offline.erase'),async()=>{if(!window.confirm(t('offline.confirm')))return;try{erased=true;await eraseLocalData();onErase();status.textContent=t('offline.erased');erase.disabled=true;install.disabled=true;}catch{status.textContent=t('offline.failed');}},{className:'button danger'});
  const dialog=el('dialog',{className:'app-dialog'},[el('h2',{text:t('offline.title')}),status,install,el('p',{className:'notice',text:t('offline.uninstall')}),erase,action(t('common.close'),()=>dialog.close())]);
  document.body.append(dialog);
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
  async function checkReady(){if(erased||!('caches'in globalThis))return;const key=new URL('__offline_ready__',root).href;if(await caches.has(CACHE_PREFIX+VERSION)){const c=await caches.open(CACHE_PREFIX+VERSION);if(await c.match(key))status.textContent=t('offline.ready');}}
  if('serviceWorker'in navigator){
    navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='offline-ready')checkReady().catch(()=>{});});
    navigator.serviceWorker.register(new URL('sw.js',root)).then(async r=>{await checkReady();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='activated')checkReady().catch(()=>{});});});await navigator.serviceWorker.ready;await checkReady();r.update().catch(()=>{});}).catch(()=>{status.textContent=t('offline.failed');});
  }else status.textContent=t('offline.unsupported');
  return {open:()=>dialog.showModal()};
}
