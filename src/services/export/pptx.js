import { DECK } from '../../config/export.js';
import { zip } from './zip.js';
import { DECLARATION,NS,xml,relationships,contentTypes } from './xml.js';

const pns=' xmlns:p="'+NS.presentation+'" xmlns:a="'+NS.drawing+'" xmlns:r="'+NS.office+'"';
const group='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const solid=color=>'<a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill>';
const commonMap=' accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"';
const masterMap='<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
import { SLIDE_SIZE,SLIDE_THEME,SLIDE_MOTION } from '../../config/slides.js';
import { slideModel } from './slide-layout.js';
import { entranceFade } from './pptx-motion.js';
import { highlightSegments } from '../../utils/highlight.js';
const X=DECK.width/SLIDE_SIZE.width,Y=DECK.height/SLIDE_SIZE.height;
const pos=node=>'<a:xfrm><a:off x="'+Math.round(node.x*X)+'" y="'+Math.round(node.y*Y)+'"/><a:ext cx="'+Math.round(node.w*X)+'" cy="'+Math.round(node.h*Y)+'"/></a:xfrm>';
const geom=(round)=>'<a:prstGeom prst="'+(round?'roundRect':'rect')+'"><a:avLst>'+(round?'<a:gd name="adj" fmla="val 10000"/>':'')+'</a:avLst></a:prstGeom>';
function rectShape(id,node){
  return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Panel '+id+'"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>'+pos(node)+geom(node.r)+solid(node.fill)+'<a:ln><a:noFill/></a:ln></p:spPr></p:sp>';
}
function richRuns(node,lexicon){
  const parts=node.highlight?highlightSegments(node.value,lexicon):[{text:node.value,kind:null}];
  const dark=[SLIDE_THEME.onDark,SLIDE_THEME.lightMuted,SLIDE_THEME.aqua].includes(node.color);
  const tones={term:'theory',place:'theory',rule:'rule',person:'rule',keypoint:'concept',warning:'warning',number:'number'};
  return parts.map(part=>{
    const color=part.kind?(dark?(part.kind==='number'?SLIDE_THEME.gold:SLIDE_THEME.aqua):SLIDE_THEME.tones[tones[part.kind]]||node.color):node.color;
    const bold=node.bold||!!part.kind;
    return '<a:r><a:rPr lang="ar" sz="'+Math.round(node.size*60)+'" b="'+(bold?'1':'0')+'">'+solid(color)+'<a:latin typeface="'+DECK.font+'"/><a:cs typeface="'+DECK.font+'"/></a:rPr><a:t>'+xml(part.text)+'</a:t></a:r>';
  }).join('');
}
function textShape(id,node,rtl,lexicon){
  rtl=node.direction==='ltr'?false:rtl;
  const align={right:'r',left:'l',center:'ctr'}[node.align]||'r';
  const para='<a:p><a:pPr algn="'+align+'" rtl="'+(rtl?'1':'0')+'"><a:lnSpc><a:spcPct val="112000"/></a:lnSpc></a:pPr>'+richRuns(node,lexicon)+'<a:endParaRPr/></a:p>';
  return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Text '+id+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>'+pos(node)+geom(false)+'<a:noFill/><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" rtlCol="'+(rtl?'1':'0')+'" anchor="ctr" lIns="0" rIns="0" tIns="0" bIns="0"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+para+'</p:txBody></p:sp>';
}
function picture(id,node,rel){
  return '<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="Illustration '+id+'"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>'+pos(node)+geom(false)+'</p:spPr></p:pic>';
}
function slideXml(slide,index,total,mode,labels,rtl,options){
  const model=slideModel(slide,index,total,mode,labels),images=[],shapes=[];
  let id=2, animated=null;
  for(const node of model.nodes){
    const current=id++;
    if(node.kind==='text'){
      if(node.animate&&!animated)animated=current;
      shapes.push(textShape(current,node,rtl,options.highlights));
    }else if(node.kind==='rect')shapes.push(rectShape(current,node));
    else if(options.artwork){
      const rel='rIdArt'+(images.length+1);images.push({id:rel,bytes:options.artwork(node)});
      shapes.push(picture(current,node,rel));
    }else{
      shapes.push(rectShape(current,{...node,fill:node.panel,r:20}));
    }
  }
  const transition='<p:transition spd="'+SLIDE_MOTION.speed+'" advClick="1"><p:fade/></p:transition>';
  return {images,xml:DECLARATION+'<p:sld'+pns+'><p:cSld><p:spTree>'+group+shapes.join('')+'</p:spTree></p:cSld>'+masterMap+transition+(mode==='committee'&&animated?entranceFade(animated,SLIDE_MOTION.entranceMs):'')+'</p:sld>'};
}
function themeXml(t){
  const colors={dk1:t.ink,lt1:t.card,dk2:t.muted,lt2:t.background,accent1:t.accent,accent2:t.muted,accent3:t.accent,accent4:t.muted,accent5:t.accent,accent6:t.muted,hlink:t.accent,folHlink:t.muted};
  const fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const font='<a:latin typeface="'+DECK.font+'"/><a:ea typeface=""/><a:cs typeface="'+DECK.font+'"/>';
  return DECLARATION+'<a:theme xmlns:a="'+NS.drawing+'" name="Defense"><a:themeElements><a:clrScheme name="Defense">'+Object.entries(colors).map(([k,v])=>'<a:'+k+'><a:srgbClr val="'+v+'"/></a:'+k+'>').join('')+'</a:clrScheme><a:fontScheme name="Defense"><a:majorFont>'+font+'</a:majorFont><a:minorFont>'+font+'</a:minorFont></a:fontScheme><a:fmtScheme name="Defense"><a:fillStyleLst>'+fill.repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+[9525,25400,38100].map(w=>'<a:ln w="'+w+'">'+fill+'<a:prstDash val="solid"/></a:ln>').join('')+'</a:lnStyleLst><a:effectStyleLst>'+('<a:effectStyle><a:effectLst/></a:effectStyle>').repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+fill.repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>';
}
export function makePptx(slides,mode,labels,rtl=true,options={}){
  if(!['committee','rehearsal'].includes(mode))throw Error('Invalid deck mode');
  const prefix='application/vnd.openxmlformats-officedocument.presentationml.';
  const overrides=[
    ['ppt/presentation.xml',prefix+'presentation.main+xml'],
    ['ppt/slideMasters/slideMaster1.xml',prefix+'slideMaster+xml'],
    ['ppt/slideLayouts/slideLayout1.xml',prefix+'slideLayout+xml'],
    ['ppt/theme/theme1.xml','application/vnd.openxmlformats-officedocument.theme+xml'],
    ...slides.map((_,i)=>['ppt/slides/slide'+(i+1)+'.xml',prefix+'slide+xml'])
  ];
  const entries={
    '[Content_Types].xml':contentTypes(overrides).replace('</Types>','<Default Extension="png" ContentType="image/png"/></Types>'),
    '_rels/.rels':relationships([['rId1','officeDocument','ppt/presentation.xml']]),
    'ppt/presentation.xml':DECLARATION+'<p:presentation'+pns+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rIdMaster"/></p:sldMasterIdLst><p:sldIdLst>'+slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(i+1)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="'+DECK.width+'" cy="'+DECK.height+'" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>',
    'ppt/_rels/presentation.xml.rels':relationships([['rIdMaster','slideMaster','slideMasters/slideMaster1.xml'],...slides.map((_,i)=>['rId'+(i+1),'slide','slides/slide'+(i+1)+'.xml'])]),
    'ppt/slideMasters/slideMaster1.xml':DECLARATION+'<p:sldMaster'+pns+'><p:cSld><p:spTree>'+group+'</p:spTree></p:cSld><p:clrMap'+commonMap+'/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>',
    'ppt/slideMasters/_rels/slideMaster1.xml.rels':relationships([['rId1','slideLayout','../slideLayouts/slideLayout1.xml'],['rId2','theme','../theme/theme1.xml']]),
    'ppt/slideLayouts/slideLayout1.xml':DECLARATION+'<p:sldLayout'+pns+' type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>'+group+'</p:spTree></p:cSld>'+masterMap+'</p:sldLayout>',
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels':relationships([['rId1','slideMaster','../slideMasters/slideMaster1.xml']]),
    'ppt/theme/theme1.xml':themeXml(DECK[mode])
  };
  slides.forEach((slide,i)=>{
    const n=i+1,rendered=slideXml(slide,i,slides.length,mode,labels,rtl,options);
    entries['ppt/slides/slide'+n+'.xml']=rendered.xml;
    const rels=[['rId1','slideLayout','../slideLayouts/slideLayout1.xml']];
    rendered.images.forEach((image,j)=>{const name='slide-'+n+'-art-'+(j+1)+'.png';entries['ppt/media/'+name]=image.bytes;rels.push([image.id,'image','../media/'+name]);});
    entries['ppt/slides/_rels/slide'+n+'.xml.rels']=relationships(rels);
  });
  return zip(entries);
}
