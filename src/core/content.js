import { LOCALES,CONTENT_SETS } from '../config/app.js';
import { loadJson } from './i18n.js';
export async function loadContent(locale){
  const id=LOCALES[locale].content, config=CONTENT_SETS[id], base='content/'+id+'/';
  const [sections,batches,highlights,presentations,committeePresentations]=await Promise.all([
    Promise.all(config.sections.map(s=>loadJson(base+s+'.json'))),
    Promise.all(Array.from({length:config.questionFiles},(_,i)=>loadJson(base+'questions-'+(i+1)+'.json'))),
    loadJson(base+'highlights.json'),loadJson(base+'presentations.json'),loadJson(base+'committee-presentations.json')
  ]);
  const questions=batches.flat();
  if(new Set(questions.map(q=>q.id)).size!==questions.length||questions.some(q=>!q.id||!q.category||typeof q.question!=='string'||typeof q.answer!=='string'||typeof q.source!=='string'))throw Error('Invalid question catalog');
  if(sections.some((s,i)=>s.id!==config.sections[i]||!Array.isArray(s.lessons)||s.lessons.some(l=>!l.id||typeof l.title!=='string'||!Array.isArray(l.paragraphs)||l.paragraphs.some(p=>typeof p!=='string'))))throw Error('Invalid section catalog');
  if(!Array.isArray(presentations)||new Set(presentations.map(p=>p.id)).size!==presentations.length||presentations.some(p=>!p.id||typeof p.title!=='string'||typeof p.script!=='string'||!Array.isArray(p.points)))throw Error('Invalid presentation catalog');
  if(!Array.isArray(committeePresentations)||committeePresentations.length!==34||new Set(committeePresentations.map(p=>p.id)).size!==committeePresentations.length||committeePresentations.some(p=>!p.title||!p.script||!Array.isArray(p.points)))throw Error('Invalid committee catalog');
  return {locale:id,direction:config.direction,sections:Object.fromEntries(sections.map(s=>[s.id,s.lessons])),questions,highlights,presentations,committeePresentations};
}
