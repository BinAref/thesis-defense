import { el } from '../core/dom.js';
import { icon } from './icons.js';
import { highlight } from '../utils/highlight.js';
export function tile(label,symbol,tone,onClick){
  return el('button',{className:'tile',attrs:{type:'button','data-tone':tone},on:{click:onClick}},[icon(symbol),el('span',{text:label})]);
}
export function studyCard({title,meta,tone='concept',data,children=[]}){
  return el('article',{className:'study-card',attrs:{'data-tone':tone}},[
    meta?el('div',{className:'card-meta',text:meta}):null,
    el('h3',{className:'content-title',attrs:{dir:data.direction,lang:data.locale}},[highlight(title,data.highlights)]),...children
  ]);
}
export function textBlock(text,data,label){
  return el('div',{className:'study-block',attrs:{lang:data.locale,dir:data.direction}},[
    label?el('small',{className:'block-label',text:label}):null,el('p',{},[highlight(text,data.highlights)])
  ]);
}
export function mindMap(steps,data){
  const nodes=[];steps.forEach((step,i)=>{if(i)nodes.push(el('span',{className:'map-arrow',text:'↓',attrs:{'aria-hidden':'true'}}));nodes.push(el('div',{className:'map-node'},[highlight(step,data.highlights)]));});
  return el('div',{className:'mind-map',attrs:{lang:data.locale,dir:data.direction}},nodes);
}
