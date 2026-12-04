import { CATEGORY_TONES } from '../config/app.js';
import { t,language } from '../core/i18n.js';
import { el,action,selectControl } from '../core/dom.js';
import { splitText,containsSearch,clampIndex } from '../utils/text.js';
import { pager,searchPanel } from '../components/pager.js';
import { practicePage } from './practice.js';
import { studyCard,textBlock } from '../components/cards.js';

function resetAnswer(filter){filter.revealed=false;filter.answerPage=0;}

export function questionsPage(ctx,route){
  const data=ctx.data,session=route==='practice-session'?ctx.state.practice:null;
  if(route==='practice-session'&&!session)return practicePage(ctx);
  const filter=ctx.state.filters[route]??={query:'',category:'all',mastery:'all',revealed:false,answerPage:0};
  const base=session?session.ids.map(id=>data.questions.find(q=>q.id===id)).filter(Boolean):data.questions.filter(q=>route!=='critical'||q.category==='critical');
  const categories=[...new Set(base.map(q=>q.category))];
  const items=base.filter(q=>(filter.category==='all'||q.category===filter.category)&&
    (filter.mastery==='all'||Boolean(ctx.state.progress[q.id])===(filter.mastery==='yes'))&&
    containsSearch(q.question+' '+q.answer+' '+q.source,filter.query)).map(q=>({...q,title:q.question}));
  const index=clampIndex(ctx.state.positions[route],items.length), current=items[index];
  const setFilter=(key,value)=>{filter[key]=value;resetAnswer(filter);ctx.setPosition(route,0);ctx.render();};
  const clear=()=>{Object.assign(filter,{query:'',category:'all',mastery:'all'});resetAnswer(filter);ctx.setPosition(route,0);ctx.render();};
  const controls=[
    {key:'search',symbol:'search',label:t('common.search'),build:()=>searchPanel(filter.query,value=>setFilter('query',value))},
    {key:'filter',symbol:'filter',label:t('common.filter'),build:()=>el('div',{className:'filter-grid'},[
      el('label',{},[el('span',{text:t('question.category')}),selectControl([{value:'all',label:t('common.all')},...categories.map(id=>({value:id,label:t('category.'+id)}))],filter.category,v=>setFilter('category',v),t('question.category'))]),
      el('label',{},[el('span',{text:t('question.status')}),selectControl([{value:'all',label:t('common.all')},{value:'yes',label:t('question.mastered')},{value:'no',label:t('question.unmastered')}],filter.mastery,v=>setFilter('mastery',v),t('question.status'))]),
      action(t('common.reset'),clear)
    ])}
  ];
  let body=null;
  if(current){
    const children=[action(t(filter.revealed?'question.hide':'question.show'),()=>{filter.revealed=!filter.revealed;filter.answerPage=0;if(session&&filter.revealed)session.reviewed[current.id]=true;ctx.render();},{className:'button primary wide',attrs:{'aria-expanded':String(filter.revealed)}})];
    if(filter.revealed){
      const parts=splitText(current.answer), p=clampIndex(filter.answerPage,parts.length);
      children.push(textBlock(parts[p],data,t('question.model')));
      if(parts.length>1)children.push(el('div',{className:'answer-controls'},[
        action(t('common.previous'),()=>{filter.answerPage=p-1;ctx.render();},{disabled:p===0}),
        el('span',{className:'page-counter',text:t('common.page',{current:p+1,total:parts.length})}),
        action(t('common.next'),()=>{filter.answerPage=p+1;ctx.render();},{disabled:p===parts.length-1})
      ]));
      children.push(el('small',{className:'reference',attrs:{dir:data.direction,lang:data.locale},text:t('question.source')+' '+current.source}));
    }
    const checkbox=el('input',{attrs:{type:'checkbox',checked:Boolean(ctx.state.progress[current.id])},on:{change:e=>{ctx.mark(current.id,e.target.checked);if(filter.mastery!=='all'){resetAnswer(filter);ctx.render();}}}});
    children.push(el('label',{className:'mastered'},[checkbox,el('span',{text:t('question.mastered')})]));
    if(session)children.push(el('p',{className:'notice',text:t('practice.reviewed',{done:Object.keys(session.reviewed).length,total:session.ids.length})}),...(index===items.length-1?[action(t('practice.finish'),()=>ctx.navigate('practice'))]:[]));
    body=studyCard({title:current.question,meta:t('question.number',{number:data.questions.indexOf(base.find(q=>q.id===current.id))+1})+' · '+t('category.'+current.category),tone:CATEGORY_TONES[current.category]||'concept',data,children});
  }
  return pager({title:session?t('practice.'+session.key):t('route.'+route),items,index,controls:session?[]:controls,onReset:clear,onBack:()=>ctx.navigate(session?'practice':'home'),
    notice:data.locale!==language()?t('study.contentFallback'):null,
    onMove:value=>{resetAnswer(filter);ctx.setPosition(route,clampIndex(value,items.length));ctx.render();},body});
}
