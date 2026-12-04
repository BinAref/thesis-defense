import { DEFAULT_LOCALE, LOCALES, STORAGE } from '../config/app.js';
import { read,write } from './storage.js';
let active=DEFAULT_LOCALE, fallback={}, messages={};
const root=new URL('../../',import.meta.url);
export async function loadJson(path) {
  const response=await fetch(new URL(path,root));
  if(!response.ok)throw Error('Resource unavailable: '+path);
  return response.json();
}
export async function initLocale() {
  const saved=read(STORAGE.locale,DEFAULT_LOCALE);
  active=Object.hasOwn(LOCALES,saved)?saved:DEFAULT_LOCALE;
  fallback=await loadJson('src/i18n/'+DEFAULT_LOCALE+'.json');
  messages=active===DEFAULT_LOCALE?fallback:await loadJson('src/i18n/'+active+'.json');
  document.documentElement.lang=active;document.documentElement.dir=LOCALES[active].direction;document.title=t('app.name');
  return active;
}
export function t(key,values={}) {
  return (messages[key]??fallback[key]??key).replace(/\{([a-zA-Z0-9_]+)\}/g,(_,name)=>Object.hasOwn(values,name)?String(values[name]):'{'+name+'}');
}
export function language(){return active;}
export function setLanguage(id){if(Object.hasOwn(LOCALES,id)&&id!==active){write(STORAGE.locale,id);location.reload();}}

export function contentTranslate(locale,key,values={}) {
  const catalog=locale===active?messages:fallback;
  const template=catalog[key]??fallback[key]??key;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g,(_,name)=>Object.hasOwn(values,name)?String(values[name]):'{'+name+'}');
}
