import { COMMITTEE_PREVIEW } from '../config/export.js';
import { t,contentTranslate } from '../core/i18n.js';
import { el,action } from '../core/dom.js';
import { icon } from '../components/icons.js';
import { pager } from '../components/pager.js';
import { highlight } from '../utils/highlight.js';
import { clampIndex } from '../utils/text.js';
import { slideModel } from '../services/export/slide-layout.js';
import { renderSlideCanvas } from '../services/export/slide-canvas.js';
import { downloadPresentation,downloadPresentationPdf } from '../services/export/download.js';

let previewImage;
function committeeCanvas(index,slide){
  const {path,width,height,columns}=COMMITTEE_PREVIEW;
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  const draw=()=>ctx.drawImage(previewImage,(index%columns)*width,Math.floor(index/columns)*height,width,height,0,0,width,height);
  const error=()=>{ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,width,height);ctx.fillStyle='#16334C';ctx.font='bold 26px Arial';ctx.textAlign='center';ctx.fillText(slide.title,width/2,height/2,width-40);};
  if(!previewImage){previewImage=new Image();previewImage.src=new URL('../../'+path,import.meta.url).href;}
  if(previewImage.complete){if(previewImage.naturalWidth)draw();else error();}else{previewImage.addEventListener('load',draw,{once:true});previewImage.addEventListener('error',error,{once:true});}
  return canvas;
}
function translator(data){return (key,values)=>contentTranslate(data.locale,key,values);}
function downloadActions(data,route,status){
  const translate=translator(data);
  function run(fn){return async()=>{status.textContent=t('files.generating');try{await fn(data,route,translate);status.textContent='';}catch(error){console.error(error);status.textContent=t('files.failed');}};}
  return el('div',{className:'deck-downloads'},[
    action(t('presentation.pptx'),run(downloadPresentation),{className:'button primary'}),
    action(t('presentation.pdf'),run(downloadPresentationPdf))
  ]);
}
export function presentationMenu(ctx){
  return el('section',{className:'directory-view'},[
    el('h2',{className:'directory-title',text:t('route.presentation')}),
    el('p',{className:'notice',text:t('presentation.structure',{main:ctx.data.committeePresentations.length,rehearsal:ctx.data.presentations.length})}),
    ...['committee','rehearsal'].map(route=>{
      const status=el('p',{className:'notice',attrs:{role:'status'}});
      return el('article',{className:'deck-option',attrs:{'data-tone':route==='committee'?'concept':'rule'}},[
        el('button',{className:'presentation-option',attrs:{type:'button'},on:{click:()=>ctx.navigate(route)}},[
          icon('presentation'),el('div',{},[el('strong',{text:t('route.'+route)}),el('p',{text:t('presentation.'+route+'Desc')})])
        ]),
        downloadActions(ctx.data,route,status),status
      ]);
    }),
    el('article',{className:'deck-option'},[el('strong',{text:t('presentation.assetsTitle')}),...['1','2'].map(n=>el('a',{className:'button',text:t('presentation.assets'+n),attrs:{href:new URL('../../documents/presentations/visual-assets-part'+n+'.zip',import.meta.url).href,download:'visual-assets-part'+n+'.zip'}}))])
  ]);
}
export function presentationPage(ctx,route){
  const data=ctx.data,items=route==='committee'?data.committeePresentations:data.presentations,index=clampIndex(ctx.state.positions[route],items.length),slide=items[index];
  const translate=translator(data), labels={source:translate('presentation.source'),private:translate('presentation.private')};
  const canvas=route==='committee'?committeeCanvas(index,slide):renderSlideCanvas(slideModel(slide,index,items.length,route,labels),data.highlights);
  canvas.className='deck-canvas';canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',[slide.title,route==='rehearsal'?slide.script:slide.subtitle+' '+slide.points.join('؛ ')].join(' — '));
  const personal=route==='rehearsal';
  const reading=personal&&(ctx.state.presentationReading??window.matchMedia('(max-width:650px) and (orientation:portrait)').matches);
  const body=reading?el('article',{className:'reading-slide',attrs:{dir:data.direction,lang:data.locale}},[
    el('small',{className:'reading-label',text:t('presentation.private')}),
    el('h3',{className:'reading-title'},[highlight(slide.title,data.highlights)]),
    el('p',{className:'reading-script'},[highlight(slide.script,data.highlights)])
  ]):el('article',{className:'deck-preview'},[canvas]);
  const status=el('p',{className:'notice',attrs:{role:'status'}});
  return pager({title:t('route.'+route),items,index,onBack:()=>ctx.navigate('presentation'),body,
    controls:[
      ...(personal?[{key:'reading',symbol:'book',label:t(reading?'presentation.slideView':'presentation.reading'),build:()=>action(t(reading?'presentation.slideView':'presentation.reading'),()=>{ctx.state.presentationReading=!reading;ctx.render();})}]:[]),
      ...(personal?[{key:'appendix',symbol:'list',label:t('presentation.appendix'),build:()=>action(t(slide.part==='appendix'?'presentation.main':'presentation.appendix'),()=>{const target=slide.part==='appendix'?0:items.findIndex(x=>x.part==='appendix');if(target>=0){ctx.setPosition(route,target);ctx.render();}})}]:[]),
      {key:'download',symbol:'download',label:t('presentation.download'),build:()=>el('div',{className:'deck-download-panel'},[downloadActions(data,route,status),status])},
      {key:'fullscreen',symbol:'fullscreen',label:t('common.fullscreen'),build:()=>action(t('common.fullscreen'),()=>{const target=document.getElementById('content');if(document.fullscreenElement)document.exitFullscreen?.();else target.requestFullscreen?.().catch(()=>{});})}
    ],
    onMove:value=>{ctx.setPosition(route,clampIndex(value,items.length));ctx.render();}});
}
