import { drawSlideArtwork } from './slide-assets.js';
import { SLIDE_THEME as C } from '../../config/slides.js';

const glyphs={
  shield:'M50 9L85 22V48C85 69 69 84 50 92C31 84 15 69 15 48V22Z M34 50L45 62L68 37',
  lock:'M25 46H75V84H25Z M35 46V31A15 15 0 0 1 65 31V46 M50 60V72',
  check:'M50 12A38 38 0 1 1 49.9 12 M32 50L45 63L70 36',
  bolt:'M55 9L22 55H46L40 91L79 39H53Z',
  scale:'M50 12V86 M24 86H76 M12 28H88 M26 28L9 61H43Z M74 28L57 61H91Z',
  balance:'M50 12V86 M24 86H76 M12 28H88 M26 28L9 61H43Z M74 28L57 61H91Z',
  book:'M50 24Q29 10 11 21V78Q30 66 50 80Q70 66 89 78V21Q71 10 50 24V80',
  research:'M19 11H67L82 26V85H19Z M67 11V27H82 M30 37H68 M30 50H68 M30 63H52',
  layers:'M50 12L90 34L50 56L10 34Z M10 50L50 72L90 50 M10 65L50 87L90 65',
  globe:'M50 10A40 40 0 1 1 49.9 10 M10 50H90 M50 10C20 34 20 66 50 90 M50 10C80 34 80 66 50 90',
  map:'M12 14L37 25L63 14L88 25V86L63 75L37 86L12 75Z M37 25V86 M63 14V75',
  roadmap:'M12 76C30 76 20 30 47 30S65 76 88 25 M12 76A4 4 0 1 1 11.9 76 M47 30A4 4 0 1 1 46.9 30 M88 25A4 4 0 1 1 87.9 25',
  wallet:'M15 26V78H85V26Z M15 26L66 12V26 M85 45H62V62H85 M69 53H70',
  finance:'M14 85H87 M20 77V55H35V77 M43 77V35H58V77 M66 77V15H81V77',
  chart:'M14 85H87 M20 77V55H35V77 M43 77V35H58V77 M66 77V15H81V77',
  alert:'M50 9L91 86H9Z M50 34V57 M50 70H50.1',
  users:'M34 15A15 15 0 1 1 33.9 15 M8 85V72Q8 46 34 46T60 72V85 M70 18A13 13 0 0 1 70 44 M67 51Q92 52 92 75V85',
  flag:'M20 90V10 M20 17Q38 2 55 17T88 17V61Q71 75 55 61T20 61',
  network:'M50 50L17 20M50 50L83 20M50 50L17 80M50 50L83 80 M50 38A12 12 0 1 1 49.9 38 M17 13A7 7 0 1 1 16.9 13 M83 13A7 7 0 1 1 82.9 13 M17 73A7 7 0 1 1 16.9 73 M83 73A7 7 0 1 1 82.9 73',
  digital:'M15 16H85V68H15Z M50 68V85 M30 85H70 M30 34L41 45L30 56 M49 56H69',
  search:'M43 13A29 29 0 1 1 42.9 13 M64 64L88 88'
};
const hex=v=>'#'+v;
function rounded(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));
}
export function drawArtwork(ctx,node){
  if(drawSlideArtwork(ctx,node))return;
  const {x,y,w,h,color,panel,name}=node;
  ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);
  if(node.kind==='art'){
    ctx.fillStyle=hex(panel);rounded(ctx,0,0,100,100,9);ctx.fill();
    ctx.save();rounded(ctx,0,0,100,100,9);ctx.clip();ctx.strokeStyle=hex(color);ctx.globalAlpha=.15;ctx.lineWidth=.5;
    if(['network','digital','shield','lock'].includes(name)){
      for(let i=10;i<100;i+=15){for(let j=10;j<100;j+=15){ctx.beginPath();ctx.arc(i,j,.75,0,Math.PI*2);ctx.fillStyle=hex(color);ctx.fill();}}
      for(let i=10;i<95;i+=30){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,20);ctx.lineTo(i+15,20);ctx.lineTo(i+15,45);ctx.stroke();}
    }else if(['finance','chart','wallet'].includes(name)){
      for(let i=8;i<100;i+=14){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(100,i);ctx.stroke();}
      for(let i=8;i<100;i+=14){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,100);ctx.stroke();}
    }else if(['globe','map','roadmap','flag'].includes(name)){
      for(let i=8;i<100;i+=12){ctx.beginPath();ctx.ellipse(50,50,i,i*.62,Math.PI/4,0,Math.PI*2);ctx.stroke();}
    }else{
      for(let i=-70;i<=170;i+=12){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-100,100);ctx.stroke();}
    }
    ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(50,50,38,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.arc(50,50,44,0,Math.PI*2);ctx.stroke();ctx.restore();
    ctx.translate(50,50);const aspect=Math.min(w,h);ctx.scale(aspect/w*.64,aspect/h*.64);ctx.translate(-50,-50);
  }else{
    ctx.fillStyle=hex(panel);rounded(ctx,0,0,100,100,22);ctx.fill();ctx.translate(14,14);ctx.scale(.72,.72);
  }
  ctx.strokeStyle=hex(color);ctx.lineWidth=node.kind==='art'?4:5.5;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(new Path2D(glyphs[name]||glyphs.shield));
  ctx.restore();
}
export function artworkPng(node){
  const canvas=document.createElement('canvas');
  const scale=node.kind==='art'?1.5:2;
  canvas.width=Math.max(1,Math.round(node.w*scale));canvas.height=Math.max(1,Math.round(node.h*scale));
  const ctx=canvas.getContext('2d');ctx.scale(canvas.width/node.w,canvas.height/node.h);
  drawArtwork(ctx,{...node,x:0,y:0});
  return dataUrlBytes(canvas.toDataURL('image/png'));
}
export function dataUrlBytes(url){
  const raw=atob(url.slice(url.indexOf(',')+1));return Uint8Array.from(raw,ch=>ch.charCodeAt(0));
}
