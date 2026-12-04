import { EXPORT_FILES,MIME,STATIC_PRESENTATIONS,COMPONENT_LIBRARY } from '../../config/export.js';
import { makeDocx } from './docx.js';
import { guideRecords } from './guide.js';
import { el } from '../../core/dom.js';
function download(bytes,mime,filename){
  const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
  const anchor=el('a',{attrs:{href:url,download:filename}});
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function downloadGuide(data,translate){download(makeDocx(guideRecords(data,translate),data.direction==='rtl'),MIME.docx,EXPORT_FILES.guide);}
async function downloadOriginal(mode,format){
  const path=STATIC_PRESENTATIONS[mode]?.[format];if(!path)throw Error('Unknown presentation');
  const response=await fetch(new URL('../../../'+path,import.meta.url));if(!response.ok)throw Error('Presentation unavailable');
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(format==='pdf'&&String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Invalid PDF');
  if(format==='pptx'&&(bytes[0]!==80||bytes[1]!==75))throw Error('Invalid PPTX');
  download(bytes,MIME[format],EXPORT_FILES[mode+(format==='pdf'?'Pdf':'')]);
}
export function downloadPresentation(data,mode,translate){return downloadOriginal(mode,'pptx');}
export function downloadPresentationPdf(data,mode,translate){return downloadOriginal(mode,'pdf');}
export function printGuide(data,translate){
  document.querySelector('.print-document')?.remove();
  const tag={Title:'h1',Heading1:'h2',Heading2:'h3',Normal:'p',Note:'small'};
  const doc=el('article',{className:'print-document',attrs:{dir:data.direction,lang:data.locale}},guideRecords(data,translate).map(record=>el(tag[record.kind]||'p',{text:record.text})));
  document.body.append(doc);document.body.classList.add('printing-guide');
  window.addEventListener('afterprint',()=>{doc.remove();document.body.classList.remove('printing-guide');},{once:true});window.print();
}

export async function downloadComponentLibrary(){
  const response=await fetch(new URL('../../../'+COMPONENT_LIBRARY,import.meta.url));if(!response.ok)throw Error('Component library unavailable');
  const bytes=new Uint8Array(await response.arrayBuffer());if(bytes[0]!==80||bytes[1]!==75)throw Error('Invalid archive');
  download(bytes,'application/zip','thesis-defense-components.zip');
}
