import { EXPORT_FILES,MIME } from '../../config/export.js';
import { makeDocx } from './docx.js';
import { makePptx } from './pptx.js';
import { slideModel } from './slide-layout.js';
import { artworkPng } from './slide-art.js';
import { jpegSlide } from './slide-canvas.js';
import { makePdf } from './pdf.js';
import { guideRecords } from './guide.js';
import { el } from '../../core/dom.js';

function download(bytes,mime,filename){
  const url=URL.createObjectURL(new Blob([bytes],{type:mime}));
  const anchor=el('a',{attrs:{href:url,download:filename}});
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export function downloadGuide(data,translate){
  download(makeDocx(guideRecords(data,translate),data.direction==='rtl'),MIME.docx,EXPORT_FILES.guide);
}
export function downloadPresentation(data,mode,translate){
  download(makePptx(data.presentations,mode,{source:translate('presentation.source'),private:translate('presentation.private')},data.direction==='rtl',{highlights:data.highlights,artwork:artworkPng}),MIME.pptx,EXPORT_FILES[mode]);
}
export function printGuide(data,translate){
  document.querySelector('.print-document')?.remove();
  const tag={Title:'h1',Heading1:'h2',Heading2:'h3',Normal:'p',Note:'small'};
  const doc=el('article',{className:'print-document',attrs:{dir:data.direction,lang:data.locale}},
    guideRecords(data,translate).map(record=>el(tag[record.kind]||'p',{text:record.text})));
  document.body.append(doc);document.body.classList.add('printing-guide');
  const cleanup=()=>{doc.remove();document.body.classList.remove('printing-guide');};
  window.addEventListener('afterprint',cleanup,{once:true});window.print();
}

export function downloadPresentationPdf(data,mode,translate){
  const labels={source:translate('presentation.source'),private:translate('presentation.private')};
  const images=data.presentations.map((slide,i)=>jpegSlide(slideModel(slide,i,data.presentations.length,mode,labels),data.highlights));
  download(makePdf(images),MIME.pdf,EXPORT_FILES[mode+'Pdf']);
}
