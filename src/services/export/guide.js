import { SECTION_IDS } from '../../config/app.js';

export function guideRecords(data, translate){
  const records=[{kind:'Title',text:translate('export.guideTitle')}];
  for(const id of SECTION_IDS){
    records.push({kind:'Heading1',text:translate('route.'+id)});
    if(id==='enrichment')records.push({kind:'Note',text:translate('study.enrichmentNotice')});
    for(const lesson of data.sections[id]||[]){
      records.push({kind:'Heading2',text:lesson.title});
      for(const text of lesson.paragraphs)records.push({kind:'Normal',text});
      if(lesson.source)records.push({kind:'Note',text:translate('question.source')+' '+lesson.source});
    }
  }
  records.push({kind:'Heading1',text:translate('export.questions')});
  for(const q of data.questions){
    records.push({kind:'Heading2',text:q.id.replace('q-','')+' · '+translate('category.'+q.category)+' — '+q.question});
    records.push({kind:'Normal',text:translate('export.answer')+': '+q.answer});
    records.push({kind:'Note',text:translate('question.source')+' '+q.source});
  }
  return records;
}
