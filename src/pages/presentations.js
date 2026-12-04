import { t } from '../core/i18n.js';
import { el,action } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { pager } from '../components/pager.js';
import { highlight } from '../utils/highlight.js';
import { clampIndex } from '../utils/text.js';

export function presentationMenu(ctx){
  return el('section',{className:'directory-view'},[
    el('h2',{className:'directory-title',text:t('route.presentation')}),
    ...['committee','rehearsal'].map(route=>el('button',{className:'presentation-option',attrs:{type:'button','data-tone':route==='committee'?'concept':'rule'},on:{click:()=>ctx.navigate(route)}},[
      icon('presentation'),el('div',{},[el('strong',{text:t('route.'+route)}),el('p',{text:t('presentation.'+route+'Desc')})])
    ]))
  ]);
}

export function presentationPage(ctx,route){
  const data=ctx.data, items=data.presentations, index=clampIndex(ctx.state.positions[route],items.length);
  const slide=items[index], personal=route==='rehearsal';
  const content=personal?[
    el('small',{className:'slide-kicker',text:t('presentation.private')}),
    el('h3',{className:'slide-heading'},[highlight(slide.title,data.highlights)]),
    el('p',{className:'speaking-script'},[highlight(slide.script,data.highlights)])
  ]:[
    el('small',{className:'slide-kicker',text:t('presentation.slide',{number:index+1})}),
    el('h3',{className:'slide-heading'},[highlight(slide.title,data.highlights)]),
    el('p',{className:'slide-subtitle'},[highlight(slide.subtitle,data.highlights)]),
    el('div',{className:'slide-points'},slide.points.map((point,i)=>el('div',{className:'slide-point'},[
      el('span',{className:'point-number',text:i+1}),el('p',{},[highlight(point,data.highlights)])
    ]))),
    slide.source?el('small',{className:'reference',text:t('presentation.source')+': '+slide.source}):null
  ];
  const body=el('article',{className:'presentation-slide '+(personal?'personal-slide':'committee-slide'),attrs:{lang:data.locale,dir:data.direction}},content);
  return pager({title:t('route.'+route),items,index,onBack:()=>ctx.navigate('presentation'),body,
    controls:[{key:'fullscreen',symbol:'fullscreen',label:t('common.fullscreen'),build:()=>action(t('common.fullscreen'),()=>{const target=document.getElementById('content');if(document.fullscreenElement)document.exitFullscreen?.();else target.requestFullscreen?.().catch(()=>{});})}],
    onMove:value=>{ctx.setPosition(route,clampIndex(value,items.length));ctx.render();}});
}
