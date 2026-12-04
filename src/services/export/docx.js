import { DOCUMENT_THEME as D } from '../../config/export.js';
import { zip } from './zip.js';
import { DECLARATION,NS,xml,relationships,contentTypes } from './xml.js';

function paragraph(record,rtl){
  return '<w:p><w:pPr><w:pStyle w:val="'+xml(record.kind)+'"/>'+(rtl?'<w:bidi/><w:jc w:val="right"/>':'')+'</w:pPr><w:r><w:rPr>'+(rtl?'<w:rtl/>':'')+'</w:rPr><w:t xml:space="preserve">'+xml(record.text)+'</w:t></w:r></w:p>';
}
function style(id,size,color,bold=false){
  return '<w:style w:type="paragraph" w:styleId="'+id+'"'+(id==='Normal'?' w:default="1"':'')+'><w:name w:val="'+id+'"/><w:pPr>'+(id==='Heading1'||id==='Heading2'?'<w:keepNext/>':'')+'<w:spacing w:after="120" w:line="300" w:lineRule="auto"/>'+'</w:pPr><w:rPr><w:rFonts w:ascii="'+D.font+'" w:hAnsi="'+D.font+'" w:cs="'+D.font+'"/>'+(bold?'<w:b/><w:bCs/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/><w:szCs w:val="'+size+'"/>'+'</w:rPr></w:style>';
}
export function makeDocx(records,rtl=true){
  const document=DECLARATION+'<w:document xmlns:w="'+NS.word+'"><w:body>'+records.map(r=>paragraph(r,rtl)).join('')+'<w:sectPr><w:pgSz w:w="'+D.pageWidth+'" w:h="'+D.pageHeight+'"/><w:pgMar w:top="'+D.margin+'" w:right="'+D.margin+'" w:bottom="'+D.margin+'" w:left="'+D.margin+'" w:header="567" w:footer="567" w:gutter="0"/>'+(rtl?'<w:bidi/>':'')+'</w:sectPr></w:body></w:document>';
  const styles=DECLARATION+'<w:styles xmlns:w="'+NS.word+'">'+[
    style('Normal',24,D.ink),style('Title',38,D.accent,true),style('Heading1',30,D.accent,true),
    style('Heading2',26,D.ink,true),style('Note',20,D.muted)
  ].join('')+'</w:styles>';
  return zip({
    '[Content_Types].xml':contentTypes([
      ['word/document.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'],
      ['word/styles.xml','application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml']
    ]),
    '_rels/.rels':relationships([['rId1','officeDocument','word/document.xml']]),
    'word/document.xml':document,'word/styles.xml':styles,
    'word/_rels/document.xml.rels':relationships([['rId1','styles','styles.xml']])
  });
}
