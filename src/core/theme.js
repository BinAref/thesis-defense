import { THEMES,DEFAULT_THEME,STORAGE } from '../config/app.js';
import { read,write } from './storage.js';
let selected=DEFAULT_THEME;
const preference=window.matchMedia('(prefers-color-scheme: dark)');
function apply(){
  document.documentElement.dataset.theme=selected==='system'?(preference.matches?'dark':'light'):selected;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
}
export function initTheme(){
  let saved=read(STORAGE.theme,null);
  if(!saved){try{saved=localStorage.getItem('defenseTheme');}catch{}}
  selected=THEMES.includes(saved)?saved:DEFAULT_THEME;
  apply();preference.addEventListener?.('change',()=>{if(selected==='system')apply();});
}
export function theme(){return selected;}
export function setTheme(id){if(THEMES.includes(id)){selected=id;write(STORAGE.theme,id);apply();}}
