const encoder = new TextEncoder();
const table = Uint32Array.from({length:256}, (_,i)=>{
  let c=i;
  for(let bit=0;bit<8;bit++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;
  return c>>>0;
});
export function crc32(bytes){
  let c=0xffffffff;
  for(const byte of bytes)c=table[(c^byte)&255]^(c>>>8);
  return (c^0xffffffff)>>>0;
}
function header(length){const data=new Uint8Array(length);return {data,view:new DataView(data.buffer)};}
function join(parts){const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}
export function zip(entries){
  const locals=[],centrals=[];let offset=0, count=0;
  for(const [path,content] of Object.entries(entries)){
    const name=encoder.encode(path),data=typeof content==='string'?encoder.encode(content):content,crc=crc32(data);
    const local=header(30),l=local.view;
    l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x0800,true);
    l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);
    l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);
    locals.push(local.data,name,data);
    const central=header(46),c=central.view;
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);
    c.setUint16(8,0x0800,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);
    c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
    c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
    centrals.push(central.data,name);
    offset+=30+name.length+data.length;count++;
  }
  const centralData=join(centrals),end=header(22),e=end.view;
  e.setUint32(0,0x06054b50,true);e.setUint16(8,count,true);e.setUint16(10,count,true);
  e.setUint32(12,centralData.length,true);e.setUint32(16,offset,true);
  return join([...locals,centralData,end.data]);
}
