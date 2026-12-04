import { SLIDE_FONT,SLIDE_THEME } from '../../config/slides.js';
import { drawArtwork,dataUrlBytes } from './slide-art.js';
import { highlightSegments } from '../../utils/highlight.js';

const hex=v=>'#'+v;
function wrap(ctx,text,width){
  const result=[];
  for(const paragraph of String(text).split('\n')){
    let line='';
    for(const word of paragraph.split(/\s+/).filter(Boolean)){
      const next=line?line+' '+word:word;
      if(line&&ctx.measureText(next).width>width){result.push(line);line=word;}else line=next;
    }
    result.push(line);
  }
  return result;
}
function fit(ctx,node){
  let size=node.size,lines;
  do {
    ctx.font=(node.bold?'700 ':'400 ')+size+'px '+SLIDE_FONT;
    lines=wrap(ctx,node.value,node.w-4);
    if(lines.length*size*1.22<=node.h&&lines.every(line=>ctx.measureText(line).width<=node.w))break;
    size-=1;
  }while(size>15);
  return {size,lines};
}
function drawText(ctx,node,lexicon){
  const {size,lines}=fit(ctx,node);
  ctx.save();ctx.direction=node.direction||'rtl';ctx.textBaseline='middle';ctx.textAlign=node.align||'right';
  const x=node.align==='center'?node.x+node.w/2:node.align==='left'?node.x:node.x+node.w;
  const step=size*1.22,top=node.y+(node.h-lines.length*step)/2+step/2;
  ctx.fillStyle=hex(node.color);
  lines.forEach((line,i)=>{
    // Keep each Arabic line intact so the browser shapes joined Arabic letters correctly.
    ctx.font=(node.bold?'700 ':'400 ')+size+'px '+SLIDE_FONT;
    if(node.highlight&&lexicon&&highlightSegments(line,lexicon).some(s=>s.kind==='warning')){
      const dark=[SLIDE_THEME.onDark,SLIDE_THEME.lightMuted,SLIDE_THEME.aqua].includes(node.color);
      ctx.fillStyle=hex(dark?SLIDE_THEME.aqua:SLIDE_THEME.tones.warning);
    }else ctx.fillStyle=hex(node.color);
    ctx.fillText(line,x,top+i*step,node.w);
  });
  ctx.restore();
}
export function renderSlideCanvas(model,lexicon){
  const canvas=document.createElement('canvas');
  canvas.width=model.width;canvas.height=model.height;
  const ctx=canvas.getContext('2d',{alpha:false});
  for(const node of model.nodes){
    if(node.kind==='rect'){
      ctx.fillStyle=hex(node.fill);
      if(node.r){ctx.beginPath();ctx.roundRect(node.x,node.y,node.w,node.h,Math.min(node.r,node.w/2,node.h/2));ctx.fill();}
      else ctx.fillRect(node.x,node.y,node.w,node.h);
    }else if(node.kind==='text')drawText(ctx,node,lexicon);
    else drawArtwork(ctx,node);
  }
  return canvas;
}
export function jpegSlide(model,lexicon){
  return {width:model.width,height:model.height,bytes:dataUrlBytes(renderSlideCanvas(model,lexicon).toDataURL('image/jpeg',.94))};
}
