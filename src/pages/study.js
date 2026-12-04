import { SECTION_TONES } from '../config/app.js';
import { el } from '../core/dom.js';
import { t,language } from '../core/i18n.js';
import { splitText,containsSearch,clampIndex } from '../utils/text.js';
import { pager,searchPanel } from '../components/pager.js';
import { studyCard,textBlock } from '../components/cards.js';
import { mindMap } from '../components/mind-map.js';

export function studyPage(ctx,route){
  const data=ctx.data;
  const query=ctx.state.searches[route]||'';
  const items=data.sections[route].flatMap((lesson,i)=>{
    if(route==='maps')return [{id:lesson.id,title:lesson.title,map:lesson.map,source:lesson.source,steps:[...lesson.paragraphs,...(lesson.map?.nodes||[]).map(n=>n.label+' '+n.detail),lesson.map?.takeaway||''],meta:t('study.map',{number:i+1})}];
    const parts=lesson.paragraphs.flatMap(p=>splitText(p));
    return parts.map((text,j)=>({id:lesson.id+'-'+(j+1),title:lesson.title,text,source:lesson.source,meta:t('study.lesson',{lesson:i+1,part:j+1,total:parts.length})}));
  }).filter(item=>containsSearch(item.title+' '+(item.text||item.steps?.join(' ')||''),query));
  const index=clampIndex(ctx.state.positions[route],items.length), current=items[index];
  const updateQuery=value=>{ctx.state.searches[route]=value;ctx.setPosition(route,0);ctx.render();};
  let notice=route==='enrichment'?t('study.enrichmentNotice'):null;
  if(data.locale!==language())notice=[notice,t('study.contentFallback')].filter(Boolean).join(' ');
  return pager({
    title:t('route.'+route),items,index,onBack:()=>ctx.navigate('library'),
    onMove:value=>{ctx.setPosition(route,clampIndex(value,items.length));ctx.render();},
    controls:[{key:'search',symbol:'search',label:t('common.search'),build:()=>searchPanel(query,updateQuery)}],
    notice,onReset:()=>updateQuery(''),
    body:current?studyCard({title:current.title,meta:current.meta,tone:SECTION_TONES[route]||'concept',data,children:[route==='maps'?mindMap(current.map,data):textBlock(current.text,data),current.source?el('small',{className:'reference',attrs:{dir:data.direction,lang:data.locale},text:t('question.source')+' '+current.source}):null]}):null
  });
}
