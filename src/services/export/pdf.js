const encoder=new TextEncoder();
const utf8=value=>encoder.encode(String(value));
function concat(parts){
  const result=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let pos=0;
  for(const part of parts){result.set(part,pos);pos+=part.length;}return result;
}
// A standards-compliant image-based PDF, with a 16:9 page per rendered slide.
export function makePdf(images){
  if(!images.length)throw Error('Empty presentation');
  const parts=[utf8('%PDF-1.4\n%'),Uint8Array.from([226,227,207,211,10])],offsets=[0];
  let offset=parts.reduce((n,p)=>n+p.length,0);
  function object(id,body){
    offsets[id]=offset;
    const data=concat([utf8(id+' 0 obj\n'),...body,utf8('\nendobj\n')]);
    parts.push(data);offset+=data.length;
  }
  const n=images.length,ids=images.map((_,i)=>3+i*3);
  object(1,[utf8('<< /Type /Catalog /Pages 2 0 R >>')]);
  object(2,[utf8('<< /Type /Pages /Count '+n+' /Kids ['+ids.map(id=>id+' 0 R').join(' ')+'] >>')]);
  const W=960,H=540;
  images.forEach((image,i)=>{
    const page=ids[i],img=page+1,stream=page+2;
    object(page,[utf8('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im '+img+' 0 R >> >> /Contents '+stream+' 0 R >>')]);
    object(img,[utf8('<< /Type /XObject /Subtype /Image /Width '+image.width+' /Height '+image.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.bytes.length+' >>\nstream\n'),image.bytes,utf8('\nendstream')]);
    const commands=utf8('q\n'+W+' 0 0 '+H+' 0 0 cm\n/Im Do\nQ\n');
    object(stream,[utf8('<< /Length '+commands.length+' >>\nstream\n'),commands,utf8('endstream')]);
  });
  const start=offset,count=3*n+3;
  parts.push(utf8('xref\n0 '+count+'\n0000000000 65535 f \n'+offsets.slice(1).map(value=>String(value).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n'));
  return concat(parts);
}
