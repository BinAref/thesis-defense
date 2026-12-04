import { HOME_TILES } from '../config/app.js';
import { t } from '../core/i18n.js';
import { el,action } from '../core/dom.js';
import { tile } from '../components/cards.js';
export function homePage(ctx){
  const total=ctx.data.questions.length, done=ctx.data.questions.filter(q=>ctx.state.progress[q.id]).length;
  return el('section',{className:'home-view'},[
    el('div',{className:'home-hero'},[
      el('h2',{text:t('home.heading')}),el('p',{text:t('app.subtitle')}),
      el('progress',{attrs:{max:total,value:done,'aria-label':t('home.progress',{done,total})}}),
      el('small',{text:t('home.progress',{done,total})}),
      el('div',{className:'home-counts'},[[total,'home.questions'],[ctx.data.sections.maps.length,'home.maps'],[ctx.data.committeePresentations.length,'home.slides']].map(([n,key])=>el('span',{},[el('strong',{text:n}),el('small',{text:t(key)})])))
    ]),
    el('div',{className:'home-grid'},HOME_TILES.map(([route,symbol,tone])=>tile(t('route.'+route),symbol,tone,()=>ctx.navigate(route)))),
    el('div',{className:'home-actions'},[action(t('home.start'),()=>ctx.navigate('preparation'),{className:'button primary start-button'}),action(t('route.practice'),()=>ctx.navigate('practice'),{className:'button start-button'})])
  ]);
}
