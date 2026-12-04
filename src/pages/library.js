import { LIBRARY_ROUTES,SECTION_TONES } from '../config/app.js';
import { t } from '../core/i18n.js';
import { el } from '../core/dom.js';
import { tile } from '../components/cards.js';
export function libraryPage(ctx){
  return el('section',{className:'directory-view'},[
    el('h2',{className:'directory-title',text:t('route.library')}),
    el('p',{className:'notice',text:t('library.heading')}),
    el('div',{className:'directory-grid'},LIBRARY_ROUTES.map(route=>tile(t('route.'+route),route==='critical'?'chat':'book',route==='critical'?'warning':SECTION_TONES[route]||'concept',()=>ctx.navigate(route))))
  ]);
}
