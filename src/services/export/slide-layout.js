import { SLIDE_SIZE as S,SLIDE_THEME as C } from '../../config/slides.js';

export function slideModel(slide,index,total,mode,labels){
  const d=slide.design||{},type=d.layout||'feature',tone=d.tone||'concept';
  const accent=C.tones[tone]||C.teal,tint=C.tints[tone]||C.tints.concept;
  const nodes=[];
  const rect=(x,y,w,h,fill,r=0)=>nodes.push({kind:'rect',x,y,w,h,fill,r});
  const line=(x,y,w,h,fill)=>rect(x,y,w,h,fill);
  const text=(value,x,y,w,h,size,color,opts={})=>nodes.push({kind:'text',value:String(value||''),x,y,w,h,size,color,bold:!!opts.bold,align:opts.align||'right',direction:opts.direction||'rtl',highlight:!!opts.highlight,animate:!!opts.animate});
  const art=(name,x,y,w,h,color=accent,panel=tint)=>nodes.push({kind:'art',name,x,y,w,h,color,panel,imageIndex:name===d.art?d.imageIndex:undefined});
  const mark=(name,x,y,size=52,color=accent)=>nodes.push({kind:'icon',name,x,y,w:size,h:size,color,panel:tint});
  const footer=(dark=false)=>{
    line(64,837,1472,2,dark?C.muted:C.line);
    text(slide.source?labels.source+': '+slide.source:'',64,849,1325,32,22,dark?C.lightMuted:C.muted);
    text(String(index+1).padStart(2,'0')+' / '+total,1390,849,146,32,22,dark?C.lightMuted:C.muted,{align:'center',direction:'ltr'});
  };
  if(mode==='rehearsal'){
    rect(0,0,S.width,S.height,C.deep);
    rect(0,0,16,S.height,C.aqua);
    art(d.art||'shield',64,50,220,172,C.aqua,C.navy);
    text(labels.private,320,55,1216,36,23,C.aqua,{bold:true});
    text(slide.title,320,108,1216,108,55,C.onDark,{bold:true,highlight:true});
    rect(64,258,1472,530,C.navy,26);
    text(slide.script,108,285,1384,476,44,C.onDark,{highlight:true});
    footer(true);return {width:S.width,height:S.height,nodes};
  }
  if(type==='cover'||type==='closing'){
    rect(0,0,S.width,S.height,C.navy);
    rect(0,0,570,S.height,C.deep);
    line(570,0,10,S.height,C.gold);
    art(d.art||'shield',45,125,480,600,C.aqua,C.navy);
    text(String(index+1).padStart(2,'0')+' / '+total,70,65,430,45,26,C.lightMuted,{align:'left',direction:'ltr'});
    text(slide.title,635,type==='cover'?140:238,900,type==='cover'?210:170,68,C.onDark,{bold:true,animate:true});
    text(slide.subtitle,635,type==='cover'?367:420,900,140,42,C.aqua,{bold:true});
    slide.points.forEach((point,i)=>{
      mark(d.icons?.[i]||'book',1458,545+i*68,46,C.aqua);
      text(point,635,540+i*68,800,57,30,C.lightMuted,{highlight:true});
    });
    line(635,820,900,2,C.muted);
    text(slide.source,635,840,900,35,22,C.lightMuted);
    return {width:S.width,height:S.height,nodes};
  }
  rect(0,0,S.width,S.height,C.paper);
  rect(0,0,S.width,12,accent);
  text(slide.source,64,44,1472,35,22,accent,{bold:true});
  text(slide.title,64,91,1472,92,58,C.ink,{bold:true,animate:true});
  text(slide.subtitle,64,190,1472,72,32,C.muted,{bold:true,highlight:true});
  const points=slide.points||[];
  const card=(p,i,x,y,w,h,compact=false)=>{
    rect(x,y,w,h,C.card,20);line(x+w-7,y,7,h,accent);
    mark(d.icons?.[i]||'check',x+w-83,y+20,54);
    text(p,x+26,y+15,w-129,h-30,compact?32:36,C.ink,{bold:true,highlight:true});
  };
  if(type==='metrics'&&d.metrics){
    const metrics=d.metrics, gap=24,w=(1472-gap*(metrics.length-1))/metrics.length;
    metrics.forEach((metric,i)=>{
      const x=1536-(i+1)*w-i*gap;
      rect(x,294,w,350,C.card,24);rect(x,294,w,12,accent,0);
      mark(d.icons?.[i]||'chart',x+w/2-42,332,84);
      text(metric.value,x+20,435,w-40,104,metrics.length>=4?49:metrics.length===3?60:68,accent,{bold:true,align:'center',animate:false});
      text(metric.label,x+20,550,w-40,65,30,C.ink,{bold:true,align:'center'});
      if(d.metrics.length===3&&slide.id==='slide-22'){
        const fractions=[153/287,191/287,1],track=w-60;
        rect(x+30,625,track,7,C.line,3);rect(x+30,625,track*fractions[i],7,accent,3);
      }
    });
    if(d.note){rect(64,670,1472,126,C.tints.warning,18);mark('alert',1442,698,64,C.tones.warning);text(d.note,92,684,1310,98,32,C.tones.warning,{bold:true});}
  }else if(type==='timeline'){
    const count=points.length,gap=24,w=(1472-gap*(count-1))/count;
    line(105,365,1390,5,accent);
    points.forEach((p,i)=>{
      const x=1536-(i+1)*w-i*gap;
      rect(x,400,w,348,C.card,22);
      rect(x+w/2-39,328,78,78,accent,39);
      text(i+1,x+w/2-39,337,78,60,36,C.onDark,{bold:true,align:'center'});
      mark(d.icons?.[i]||'map',x+w/2-36,432,72);
      text(p,x+20,525,w-40,195,35,C.ink,{bold:true,align:'center',highlight:true});
    });
  }else if(type==='trio'||type==='comparison'){
    const count=points.length,gap=24,w=(1472-gap*(count-1))/count;
    points.forEach((p,i)=>{
      const x=1536-(i+1)*w-i*gap;
      rect(x,290,w,488,C.card,24);rect(x,290,w,12,accent);
      art(d.icons?.[i]||d.art,x+w/2-96,321,192,172,accent,tint);
      text(p,x+28,520,w-56,220,38,C.ink,{bold:true,align:'center',highlight:true});
    });
  }else if(type==='grid'){
    const cols=points.length>4?3:2, rows=Math.ceil(points.length/cols),gap=20;
    const w=(1472-gap*(cols-1))/cols,h=(500-gap*(rows-1))/rows;
    points.forEach((p,i)=>{
      const row=Math.floor(i/cols),col=i%cols, n=Math.min(cols,points.length-row*cols);
      const right=1536-(cols-n)*(w+gap)/2;
      const x=right-(col+1)*w-col*gap,y=286+row*(h+gap);
      rect(x,y,w,h,C.card,20);
      mark(d.icons?.[i]||'check',x+w/2-36,y+20,72);
      text(p,x+20,y+102,w-40,h-116,34,C.ink,{bold:true,align:'center',highlight:true});
    });
  }else {
    art(d.art||'shield',64,282,460,500,accent,tint);
    const x=550,w=986,gap=16,h=(500-gap*Math.max(0,points.length-1))/Math.max(1,points.length);
    points.forEach((p,i)=>card(p,i,x,282+i*(h+gap),w,h,points.length>3));
  }
  footer(false);return {width:S.width,height:S.height,nodes};
}
