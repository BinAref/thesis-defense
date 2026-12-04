const ART_URL=new URL('../../../assets/images/slide-art-sprite.jpg',import.meta.url);
let sprite=null;
export function preloadSlideArtwork(){if(sprite)return Promise.resolve(true);return new Promise(resolve=>{const image=new Image();image.onload=()=>{sprite=image;resolve(true);};image.onerror=()=>resolve(false);image.src=ART_URL.href;});}
export function drawSlideArtwork(ctx,node){
  if(!sprite||node.kind!=='art'||!Number.isInteger(node.imageIndex)||node.imageIndex<0||node.imageIndex>12)return false;
  const side=sprite.naturalWidth/4,index=node.imageIndex,x=(index%4)*side,y=Math.floor(index/4)*side,{w,h}=node,ratio=w/h,sw=ratio<1?side*ratio:side,sh=ratio>1?side/ratio:side;
  ctx.save();ctx.beginPath();ctx.roundRect(node.x,node.y,w,h,Math.min(22,w/8,h/8));ctx.clip();ctx.drawImage(sprite,x+(side-sw)/2,y+(side-sh)/2,sw,sh,node.x,node.y,w,h);ctx.restore();return true;
}
