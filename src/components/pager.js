import { el,action,selectControl } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { iconButton } from './icons.js';
export function searchPanel(query,onApply){
  const field=el('input',{attrs:{type:'search',placeholder:t('search.placeholder'),'aria-label':t('common.search')}});field.value=query;
  const form=el('form',{className:'search-form',on:{submit:e=>{e.preventDefault();onApply(field.value.trim());}}},[
    field,el('button',{className:'button primary',text:t('common.apply'),attrs:{type:'submit'}}),action(t('common.clear'),()=>onApply(''))
  ]);
  queueMicrotask(()=>field.focus());return form;
}
export function pager({title,items,index,onMove,onBack,controls=[],notice,body,onReset}){
  const top=el('div',{className:'page-toolbar'},[iconButton('back',t('common.back'),onBack),el('h2',{className:'page-title',text:title})]);
  const panel=el('div',{className:'tool-panel',attrs:{hidden:true}}), specs=[...controls];
  if(items.length)specs.push({key:'index',symbol:'list',label:t('common.index'),build:()=>selectControl(items.map((x,i)=>({value:i,label:(i+1)+'. '+x.title})),index,v=>onMove(Number(v)),t('common.index'))});
  let active=null;const buttons=[];
  for(const spec of specs){
    const button=iconButton(spec.symbol,spec.label,()=>{const show=active!==spec.key;active=show?spec.key:null;buttons.forEach(b=>b.setAttribute('aria-expanded','false'));panel.replaceChildren();panel.hidden=!show;if(show){button.setAttribute('aria-expanded','true');panel.append(spec.build());}},{'aria-expanded':'false'});
    buttons.push(button);top.append(button);
  }
  const progress=el('progress',{className:'pager-progress',attrs:{max:Math.max(items.length,1),value:items.length?index+1:0,'aria-label':t('common.page',{current:items.length?index+1:0,total:items.length})}});
  const stage=el('div',{className:'pager-stage'});
  if(notice)stage.append(el('p',{className:'notice',text:notice}));
  if(body)stage.append(body);else stage.append(el('div',{className:'empty-state'},[el('p',{text:t('common.none')}),onReset?action(t('common.reset'),onReset):null]));
  const footer=el('div',{className:'pager-footer'},[
    action(t('common.previous'),()=>onMove(index-1),{className:'button primary',disabled:index<=0||!items.length}),
    el('span',{className:'page-counter',text:t('common.page',{current:items.length?index+1:0,total:items.length})}),
    action(t('common.next'),()=>onMove(index+1),{className:'button primary',disabled:index>=items.length-1||!items.length})
  ]);
  return el('section',{className:'pager-view'},[top,panel,progress,stage,footer]);
}
