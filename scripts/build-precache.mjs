import { readdir,writeFile } from 'node:fs/promises';
import { CONTENT_SETS,CACHE_NAME,CACHE_PREFIX } from '../src/config/app.js';
const walk=async dir=>{
  const entries=await readdir(dir,{withFileTypes:true});
  const result=await Promise.all(entries.map(entry=>entry.isDirectory()?walk(dir+'/'+entry.name):[dir+'/'+entry.name]));
  return result.flat();
};
const source=(await walk('src')).filter(path=>/\.(js|json|css)$/.test(path));
const assets=(await walk('assets')).filter(path=>/\.(svg|png|webp|jpg|woff2?)$/.test(path));
const content=Object.keys(CONTENT_SETS).flatMap(id=>{
  const set=CONTENT_SETS[id],base='content/'+id+'/';
  return [...set.sections.map(section=>base+section+'.json'),...Array.from({length:set.questionFiles},(_,i)=>base+'questions-'+(i+1)+'.json'),base+'highlights.json',base+'presentations.json',base+'committee-presentations.json'];
});
const paths=[...new Set(['./','index.html','manifest.webmanifest',...source,...assets,...content,...(await walk('documents')).filter(path=>/\.(pdf|pptx|zip)$/.test(path)&&!/^documents\/presentations\/committee\.(pdf|pptx)$/.test(path))])].sort();
await writeFile('src/config/precache.js','self.TD_RELEASE = '+JSON.stringify({cacheName:CACHE_NAME,prefix:CACHE_PREFIX,files:paths},null,2)+';\n');
