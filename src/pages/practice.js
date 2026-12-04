import { PRACTICE_PROFILES } from '../config/app.js';
import { t } from '../core/i18n.js';
import { el,action } from '../core/dom.js';
import { icon } from '../components/icons.js';
export function choosePractice(questions,profile,progress={},size=12,random=Math.random){
  const pool=questions.filter(q=>!profile.categories||profile.categories.includes(q.category));
  const rank=q=>({q,score:(progress[q.id]?1:0)+random()});
  return pool.map(rank).sort((a,b)=>a.score-b.score).slice(0,size).map(x=>x.q.id);
}
export function practicePage(ctx){
  const q=ctx.data.questions;
  const start=(key)=>{
    const ids=choosePractice(q,PRACTICE_PROFILES[key],ctx.state.progress);
    ctx.state.practice={key,ids,reviewed:{}};
    ctx.state.filters['practice-session']={query:'',category:'all',mastery:'all',revealed:false,answerPage:0};
    ctx.setPosition('practice-session',0);ctx.navigate('practice-session');
  };
  return el('section',{className:'directory-view'},[
    el('h2',{className:'directory-title',text:t('route.practice')}),
    el('p',{className:'notice',text:t('practice.intro')}),
    ...Object.entries(PRACTICE_PROFILES).map(([key,p])=>{
      const total=q.filter(x=>!p.categories||p.categories.includes(x.category)).length;
      return el('button',{className:'practice-option',attrs:{type:'button','data-tone':p.tone},on:{click:()=>start(key)}},[
        icon(p.icon),el('div',{},[el('strong',{text:t('practice.'+key)}),el('small',{text:t('practice.'+key+'Desc')})]),
        el('span',{className:'practice-count',text:t('practice.pool',{count:total})})
      ]);
    }),
    action(t('route.quiz'),()=>ctx.navigate('quiz'))
  ]);
}
