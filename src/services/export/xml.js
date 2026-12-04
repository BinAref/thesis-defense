export const DECLARATION='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export const NS={
  rel:'http://schemas.openxmlformats.org/package/2006/relationships',
  office:'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  types:'http://schemas.openxmlformats.org/package/2006/content-types',
  word:'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  presentation:'http://schemas.openxmlformats.org/presentationml/2006/main',
  drawing:'http://schemas.openxmlformats.org/drawingml/2006/main'
};
export function xml(value){
  return String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
}
export function relationships(items){
  return DECLARATION+'<Relationships xmlns="'+NS.rel+'">'+items.map(([id,type,target])=>'<Relationship Id="'+xml(id)+'" Type="'+NS.office+'/'+type+'" Target="'+xml(target)+'"/>').join('')+'</Relationships>';
}
export function contentTypes(overrides){
  return DECLARATION+'<Types xmlns="'+NS.types+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+overrides.map(([path,type])=>'<Override PartName="/'+xml(path)+'" ContentType="'+xml(type)+'"/>').join('')+'</Types>';
}
