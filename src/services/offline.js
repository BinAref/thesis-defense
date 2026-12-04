import { CACHE_NAME } from '../config/app.js';
import { eraseLocalData } from '../core/storage.js';
import { el,action } from '../core/dom.js';
import { t } from '../core/i18n.js';
export function createOfflineManager(onErase){
  const root=new URL('../../',import.meta.url),status=el('p',{className:'offline-status',text:t('offline.preparing'),attrs:{role:'status'}});
  let installPrompt=null,erased=false,registration=null,updating=false;
  let hadController=Boolean(navigator.serviceWorker?.controller),reloading=false;
  navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(erased||reloading)return;if(hadController){reloading=true;location.reload();}hadController=true;});
  const install=action(t('offline.install'),async()=>{try{if(installPrompt){await installPrompt.prompt();installPrompt=null;}else status.textContent=t('offline.instructions');await navigator.storage?.persist?.();}catch{status.textContent=t('offline.instructions');}},{className:'button primary'});
  const erase=action(t('offline.erase'),async()=>{if(!window.confirm(t('offline.confirm')))return;try{erased=true;await eraseLocalData();onErase();status.textContent=t('offline.erased');erase.disabled=true;install.disabled=true;}catch{status.textContent=t('offline.failed');}},{className:'button danger'});
  const dialog=el('dialog',{className:'app-dialog'},[el('h2',{text:t('offline.title')}),status,install,el('p',{className:'notice',text:t('offline.uninstall')}),erase,action(t('common.close'),()=>dialog.close())]);
  document.body.append(dialog);
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
  async function checkReady(){if(erased||!('caches'in globalThis))return;const key=new URL('__offline_ready__',root).href;if(await caches.has(CACHE_NAME)){const c=await caches.open(CACHE_NAME);if(await c.match(key))status.textContent=t('offline.ready');}}
  if('serviceWorker'in navigator){
    navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='offline-ready')checkReady().catch(()=>{});});
    navigator.serviceWorker.register(new URL('sw.js',root),{updateViaCache:'none'}).then(async r=>{registration=r;await checkReady();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='activated')checkReady().catch(()=>{});});});await navigator.serviceWorker.ready;await checkReady();r.update().catch(()=>{});}).catch(()=>{status.textContent=t('offline.failed');});
  }else status.textContent=t('offline.unsupported');
  async function update(){
    if(updating)return;if(!dialog.open)dialog.showModal();updating=true;status.textContent=t('offline.checking');
    try{
      if(!registration)registration=await navigator.serviceWorker.getRegistration(root.href);
      if(!registration)throw Error('No worker');
      const remote=await fetch(new URL('src/config/precache.js?refresh='+Date.now(),root),{cache:'no-store'});
      if(!remote.ok)throw Error('Unable to check deployed version');
      const remoteText=await remote.text();
      const remoteRelease=JSON.parse(remoteText.slice(remoteText.indexOf('{'),remoteText.lastIndexOf('}')+1));
      if(!remoteRelease.cacheName?.startsWith('thesis-defense-v'))throw Error('Invalid deployed manifest');
      await registration.update();
      const pending=registration.installing||registration.waiting;
      if(pending){status.textContent=t('offline.updating');await new Promise((resolve,reject)=>{const check=()=>{if(pending.state==='activated')resolve();else if(pending.state==='redundant')reject(Error('Update failed'));};pending.addEventListener('statechange',check);check();});if(!reloading){reloading=true;location.reload();}}
      else if(remoteRelease.cacheName!==CACHE_NAME){
        if(await caches.has(remoteRelease.cacheName)){location.reload();}else throw Error('New release not installed');
      }else {
        if(!registration.active)throw Error('No active worker');
        await new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(Error('Refresh timed out'));},90000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(e.data?.ok)resolve();else reject(Error(e.data?.error||'Refresh failed'));};registration.active.postMessage({type:'refresh-cache'},[channel.port2]);});
        status.textContent=t('offline.current');reloading=true;location.reload();
      }
    }catch(error){console.error(error);status.textContent=t('offline.updateError');}finally{updating=false;}
  }
  return {open:()=>dialog.showModal(),update};
}
