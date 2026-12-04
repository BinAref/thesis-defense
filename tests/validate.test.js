import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SECTION_IDS,ROUTE_IDS,LOCALES,CONTENT_SETS,THEMES } from '../src/config/app.js';
import { splitText,containsSearch } from '../src/utils/text.js';
import { makeDocx } from '../src/services/export/docx.js';
import { makePptx } from '../src/services/export/pptx.js';
import { crc32 } from '../src/services/export/zip.js';

const json=async path=>JSON.parse(await readFile(path,'utf8'));

test('locale keys match and registry labels exist',async()=>{
  const ar=await json('src/i18n/ar.json'),en=await json('src/i18n/en.json');
  assert.deepEqual(Object.keys(ar).sort(),Object.keys(en).sort());
  for(const id of ROUTE_IDS)assert.ok(ar['route.'+id]);
  for(const id of THEMES)assert.ok(ar['theme.'+id]);
  for(const id of Object.keys(LOCALES))assert.ok(ar['language.'+id]);
});
test('study content preserves unique IDs and all 176 questions',async()=>{
  assert.equal(SECTION_IDS.length,14);
  const ids=new Set();
  for(const id of SECTION_IDS){
    const section=await json('content/ar/'+id+'.json');assert.equal(section.id,id);
    for(const lesson of section.lessons){
      assert.ok(!ids.has(lesson.id));ids.add(lesson.id);assert.ok(lesson.title);assert.ok(Array.isArray(lesson.paragraphs));
    }
  }
  const batches=await Promise.all(Array.from({length:CONTENT_SETS.ar.questionFiles},(_,i)=>json('content/ar/questions-'+(i+1)+'.json')));
  const questions=batches.flat();assert.equal(questions.length,176);
  assert.equal(new Set(questions.map(q=>q.id)).size,176);
  assert.ok(questions.every(q=>q.question&&q.answer&&q.category&&typeof q.source==='string'));
  assert.equal(questions.filter(q=>q.category==='critical').length,26);
});
test('pagination and search preserve words',()=>{
  const text='اقتصاديات الأمن السيبراني في اليمن من منظور الاقتصاد الإسلامي';
  assert.equal(splitText(text,20).join(' '),text);
  assert.ok(containsSearch('الأمْن السيبراني','الأمن'));
});
test('presentations contain 20 synchronized slides',async()=>{
  const slides=await json('content/ar/presentations.json');
  assert.equal(slides.length,20);assert.ok(slides.every(s=>s.title&&s.script&&Array.isArray(s.points)));
});
test('precache files exist and version is synchronized',async()=>{
  const sw=await readFile('sw.js','utf8'),config=await readFile('src/config/app.js','utf8');
  const list=await readFile('src/config/precache.js','utf8');
  const assets=JSON.parse(list.slice(list.indexOf('['),list.lastIndexOf(']')+1));
  await Promise.all(assets.filter(p=>p!=='./').map(p=>readFile(p)));
  assert.equal(new Set(assets).size,assets.length);
  const version=config.match(/VERSION = '([^']+)'/)[1];assert.ok(sw.includes('thesis-defense-v'+version));
});
test('Office exports have valid ZIP signatures and CRC',async()=>{
  assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
  const slides=await json('content/ar/presentations.json');
  const doc=makeDocx([{kind:'Title',text:'اختبار'},{kind:'Normal',text:'Test & <XML>'}]);
  for(const bytes of [doc,makePptx(slides,'committee',{source:'Source',private:'Private'}),makePptx(slides,'rehearsal',{source:'Source',private:'Private'})]){
    const view=new DataView(bytes.buffer);assert.equal(view.getUint32(0,true),0x04034b50);
    assert.equal(view.getUint32(bytes.length-22,true),0x06054b50);
  }
});
