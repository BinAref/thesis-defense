import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { icon } from './icons.js';
import { highlight } from '../utils/highlight.js';

function nodeCard(node,index,data,layout){
  return el('div',{className:'map-card',attrs:{'data-tone':node.tone||'concept'}},[
    el('div',{className:'map-card-top'},[icon(node.icon||'book'),layout==='timeline'||layout==='flow'?el('span',{className:'map-step',text:index+1}):null]),
    el('strong',{className:'map-label'},[highlight(node.label,data.highlights)]),
    el('span',{className:'map-detail'},[highlight(node.detail||'',data.highlights)])
  ]);
}
export function mindMap(map,data){
  if(!map)return null;
  const center=map.center?el('div',{className:'map-center',attrs:{'data-tone':map.center.tone||'concept'}},[
    icon(map.center.icon),el('div',{},[el('strong',{},[highlight(map.center.label,data.highlights)]),el('small',{},[highlight(map.center.detail,data.highlights)])])
  ]):null;
  return el('div',{className:'visual-map map-'+map.layout,attrs:{lang:data.locale,dir:data.direction}},[
    el('div',{className:'map-type',text:t('map.'+map.layout)}),
    center,
    el('div',{className:'map-branches'},map.nodes.map((node,i)=>nodeCard(node,i,data,map.layout))),
    el('div',{className:'map-takeaway'},[icon('bolt'),el('div',{},[el('small',{text:t('map.takeaway')}),el('p',{},[highlight(map.takeaway,data.highlights)])])])
  ]);
}
