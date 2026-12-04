import { t,contentTranslate } from '../core/i18n.js';
import { el } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { downloadGuide,downloadPresentation,downloadPresentationPdf,downloadComponentLibrary,printGuide } from '../services/export/download.js';

export function filesPage(ctx){
  const data=ctx.data, translate=(key,values)=>contentTranslate(data.locale,key,values);
  const status=el('p',{className:'notice',attrs:{role:'status'}});
  const run=fn=>async()=>{status.textContent=t('files.generating');try{await fn();status.textContent='';}catch(error){console.error(error);status.textContent=t('files.failed');}};
  const rows=[
    ['book','files.word',()=>downloadGuide(data,translate)],
    ['print','files.pdf',()=>printGuide(data,translate)],
    ['presentation','files.committee',()=>downloadPresentation(data,'committee',translate)],
    ['download','files.committeePdf',()=>downloadPresentationPdf(data,'committee',translate)],
    ['layers','files.components',downloadComponentLibrary],
    ['presentation','files.rehearsal',()=>downloadPresentation(data,'rehearsal',translate)],
    ['download','files.rehearsalPdf',()=>downloadPresentationPdf(data,'rehearsal',translate)]
  ];
  return el('section',{className:'directory-view'},[
    el('h2',{className:'directory-title',text:t('files.heading')}),
    el('p',{className:'notice',text:t('files.description')}),
    ...rows.map(([symbol,key,fn])=>el('button',{className:'file-action',attrs:{type:'button'},on:{click:run(fn)}},[
      icon(symbol),el('span',{text:t(key)}),icon('download')
    ])),status
  ]);
}
