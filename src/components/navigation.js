import { NAV_ROUTES,LIBRARY_ROUTES,SECTION_IDS,APP_ICON,LOCALES,THEMES,VERSION } from '../config/app.js';
import { t,language,setLanguage } from '../core/i18n.js';
import { theme,setTheme } from '../core/theme.js';
import { el,selectControl } from '../core/dom.js';
import { icon,iconButton } from './icons.js';
export function buildHeader(ctx){
  const menu=el('div',{className:'settings-menu',attrs:{hidden:true}});
  const brand=el('button',{className:'brand',attrs:{type:'button'},on:{click:()=>ctx.navigate('home')}},[el('img',{attrs:{src:APP_ICON,alt:'',width:36,height:36}}),el('h1',{text:t('app.name')}),el('small',{className:'version-label',text:'V'+VERSION})]);
  const toggle=iconButton('menu',t('settings.menu'),()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden));},{'aria-expanded':'false'});
  function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');}
  function setting(symbol,label,control){return el('label',{className:'setting-row'},[icon(symbol),el('span',{text:label}),control]);}
  function menuAction(symbol,key,handler){return el('button',{className:'menu-action',attrs:{type:'button'},on:{click:()=>{close();handler();}}},[icon(symbol),el('span',{text:t(key)})]);}
  menu.append(
    setting('language',t('settings.language'),selectControl(Object.keys(LOCALES).map(id=>({value:id,label:t('language.'+id)})),language(),setLanguage,t('settings.language'))),
    setting('theme',t('settings.theme'),selectControl(THEMES.map(id=>({value:id,label:t('theme.'+id)})),theme(),setTheme,t('settings.theme'))),
    menuAction('download','settings.offline',()=>ctx.offline.open()),
    menuAction('refresh','settings.update',()=>ctx.offline.update()),
    menuAction('home','settings.home',()=>ctx.navigate('home')),
    menuAction('print','common.print',()=>window.print())
  );
  const refresh=iconButton('refresh',t('settings.update'),()=>{close();ctx.offline.update();});
  const header=el('header',{className:'app-header'},[brand,el('div',{className:'header-actions'},[refresh,toggle]),menu]);
  document.addEventListener('click',e=>{if(!header.contains(e.target))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});return header;
}
export function bottomNavigation(ctx,route){
  const current=['questions','critical','quiz','practice','practice-session'].includes(route)?'quiz':[...SECTION_IDS,...LIBRARY_ROUTES].includes(route)?'library':['presentation','committee','rehearsal','files'].includes(route)?'files':route;
  return el('nav',{className:'bottom-nav',attrs:{'aria-label':t('settings.menu')}},NAV_ROUTES.map(([id,symbol,key])=>el('button',{className:'nav-item',attrs:{type:'button','aria-current':current===id?'page':null},on:{click:()=>ctx.navigate(id)}},[icon(symbol),el('span',{text:t(key)})])));
}
