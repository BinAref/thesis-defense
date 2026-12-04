import { DECK } from '../../config/export.js';
import { zip } from './zip.js';
import { DECLARATION,NS,xml,relationships,contentTypes } from './xml.js';

const pns=' xmlns:p="'+NS.presentation+'" xmlns:a="'+NS.drawing+'" xmlns:r="'+NS.office+'"';
const group='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const solid=color=>'<a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill>';
const commonMap=' accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"';
const masterMap='<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
function textShape(id,name,text,box,style,rtl){
  const [x,y,w,h]=box.map(Math.round);
  const size=style.size*100;
  const para='<a:p><a:pPr algn="'+(rtl?'r':'l')+'" rtl="'+(rtl?'1':'0')+'"><a:lnSpc><a:spcPct val="112000"/></a:lnSpc></a:pPr><a:r><a:rPr sz="'+size+'"'+(style.bold?' b="1"':'')+'>'+solid(style.color)+'<a:latin typeface="'+DECK.font+'"/><a:cs typeface="'+DECK.font+'"/></a:rPr><a:t>'+xml(text)+'</a:t></a:r><a:endParaRPr/></a:p>';
  return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+xml(name)+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="'+(style.fill?'roundRect':'rect')+'"><a:avLst/></a:prstGeom>'+(style.fill?solid(style.fill):'<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" rtlCol="'+(rtl?'1':'0')+'" anchor="ctr" lIns="120000" rIns="120000" tIns="45000" bIns="45000"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+para+'</p:txBody></p:sp>';
}
function slideXml(slide,index,mode,labels,rtl){
  const t=DECK[mode],W=DECK.width,H=DECK.height,pad=520000,contentW=W-2*pad;
  let id=2;const shapes=[];
  const add=(name,text,box,size,color,bold=false,fill=null)=>shapes.push(textShape(id++,name,text,box,{size,color,bold,fill},rtl));
  if(mode==='rehearsal'){
    add('Private',labels.private,[pad,170000,contentW,430000],14,t.muted);
    add('Title',slide.title,[pad,660000,contentW,900000],31,t.accent,true);
    add('Script',slide.script,[pad,1700000,contentW,4450000],29,t.ink,false,t.card);
  }else{
    add('Title',slide.title,[pad,280000,contentW,980000],34,t.accent,true);
    add('Subtitle',slide.subtitle,[pad,1260000,contentW,1050000],23,t.ink,true);
    const points=slide.points||[], area=3700000, gap=100000;
    const row=Math.min(1080000,(area-gap*Math.max(0,points.length-1))/Math.max(1,points.length));
    points.forEach((point,i)=>add('Point '+(i+1),(i+1)+'. '+point,[pad,2360000+i*(row+gap),contentW,row],points.length>4?22:24,t.ink,false,t.card));
    if(slide.source)add('Source',labels.source+': '+slide.source,[pad,H-540000,contentW-900000,350000],13,t.muted);
  }
  add('Page',String(index+1),[W-pad-800000,H-480000,800000,320000],12,t.muted);
  return DECLARATION+'<p:sld'+pns+'><p:cSld><p:bg><p:bgPr>'+solid(t.background)+'<a:effectLst/></p:bgPr></p:bg><p:spTree>'+group+shapes.join('')+'</p:spTree></p:cSld>'+masterMap+'</p:sld>';
}
function themeXml(t){
  const colors={dk1:t.ink,lt1:t.card,dk2:t.muted,lt2:t.background,accent1:t.accent,accent2:t.muted,accent3:t.accent,accent4:t.muted,accent5:t.accent,accent6:t.muted,hlink:t.accent,folHlink:t.muted};
  const fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const font='<a:latin typeface="'+DECK.font+'"/><a:ea typeface=""/><a:cs typeface="'+DECK.font+'"/>';
  return DECLARATION+'<a:theme xmlns:a="'+NS.drawing+'" name="Defense"><a:themeElements><a:clrScheme name="Defense">'+Object.entries(colors).map(([k,v])=>'<a:'+k+'><a:srgbClr val="'+v+'"/></a:'+k+'>').join('')+'</a:clrScheme><a:fontScheme name="Defense"><a:majorFont>'+font+'</a:majorFont><a:minorFont>'+font+'</a:minorFont></a:fontScheme><a:fmtScheme name="Defense"><a:fillStyleLst>'+fill.repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+[9525,25400,38100].map(w=>'<a:ln w="'+w+'">'+fill+'<a:prstDash val="solid"/></a:ln>').join('')+'</a:lnStyleLst><a:effectStyleLst>'+('<a:effectStyle><a:effectLst/></a:effectStyle>').repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+fill.repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>';
}
export function makePptx(slides,mode,labels,rtl=true){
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
    '[Content_Types].xml':contentTypes(overrides),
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
    const n=i+1;entries['ppt/slides/slide'+n+'.xml']=slideXml(slide,i,mode,labels,rtl);
    entries['ppt/slides/_rels/slide'+n+'.xml.rels']=relationships([['rId1','slideLayout','../slideLayouts/slideLayout1.xml']]);
  });
  return zip(entries);
}
