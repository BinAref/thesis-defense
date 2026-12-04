import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SECTION_IDS,ROUTE_IDS,LOCALES,CONTENT_SETS,THEMES,CACHE_NAME } from '../src/config/app.js';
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
test('study content preserves unique IDs and all 235 questions',async()=>{
  assert.equal(SECTION_IDS.length,14);
  const ids=new Set();
  for(const id of SECTION_IDS){
    const section=await json('content/ar/'+id+'.json');assert.equal(section.id,id);
    for(const lesson of section.lessons){
      assert.ok(!ids.has(lesson.id));ids.add(lesson.id);assert.ok(lesson.title);assert.ok(Array.isArray(lesson.paragraphs));
    }
  }
  const batches=await Promise.all(Array.from({length:CONTENT_SETS.ar.questionFiles},(_,i)=>json('content/ar/questions-'+(i+1)+'.json')));
  const questions=batches.flat();assert.equal(questions.length,235);
  assert.equal(new Set(questions.map(q=>q.id)).size,235);
  assert.ok(questions.every(q=>q.question&&q.answer&&q.category&&typeof q.source==='string'));
  assert.equal(questions.filter(q=>q.category==='critical').length,47);
});
test('pagination and search preserve words',()=>{
  const text='اقتصاديات الأمن السيبراني في اليمن من منظور الاقتصاد الإسلامي';
  assert.equal(splitText(text,20).join(' '),text);
  assert.ok(containsSearch('الأمْن السيبراني','الأمن'));
});
test('previous study presentation contains 41 slides',async()=>{
  const slides=await json('content/ar/presentations.json');
  assert.equal(slides.length,41);assert.ok(slides.every(s=>s.title&&s.script&&Array.isArray(s.points)));
});
test('precache files exist and version is synchronized',async()=>{
  const sw=await readFile('sw.js','utf8');
  const list=await readFile('src/config/precache.js','utf8');
  const release=JSON.parse(list.slice(list.indexOf('{'),list.lastIndexOf('}')+1));
  const assets=release.files;
  await Promise.all(assets.filter(p=>p!=='./').map(p=>readFile(p)));
  assert.equal(new Set(assets).size,assets.length);
  assert.equal(release.cacheName,CACHE_NAME);assert.ok(sw.includes('self.TD_RELEASE.cacheName'));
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

test('visual maps use 18 records and seven meaningful layouts',async()=>{
  const maps=await json('content/ar/maps.json');
  assert.equal(maps.lessons.length,18);
  assert.equal(new Set(maps.lessons.map(l=>l.map.layout)).size,7);
  assert.ok(maps.lessons.every(l=>l.map.nodes.length>1&&l.map.nodes.every(n=>n.label&&n.icon&&n.tone)&&l.map.takeaway));
});
test('slide layout stays within the 16:9 canvas and covers both decks',async()=>{
  const {slideModel}=await import('../src/services/export/slide-layout.js');
  const slides=await json('content/ar/presentations.json');
  assert.ok(new Set(slides.map(s=>s.design.layout)).size>=7);
  for(const mode of ['committee','rehearsal'])for(let i=0;i<slides.length;i++){
    const model=slideModel(slides[i],i,slides.length,mode,{source:'Source',private:'Private'});
    assert.equal(model.width/model.height,16/9);
    for(const node of model.nodes)assert.ok(node.x>=0&&node.y>=0&&node.w>0&&node.h>0&&node.x+node.w<=model.width+0.01&&node.y+node.h<=model.height+0.01,slides[i].id+': '+JSON.stringify(node));
    assert.ok(model.nodes.some(n=>n.kind==='art'||n.kind==='icon'));
  }
});
test('direct PDF uses 20 page objects and exact cross-reference offsets',async()=>{
  const {makePdf}=await import('../src/services/export/pdf.js');
  const jpeg=Uint8Array.from([255,216,255,217]); // structural fixture only, not a rendered image
  const pdf=makePdf(Array.from({length:20},()=>({width:1600,height:900,bytes:jpeg})));
  const text=new TextDecoder('latin1').decode(pdf);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.equal((text.match(/\/Type \/Page\b/g)||[]).length,20);
  const xref=Number(text.match(/startxref\n(\d+)/)[1]);
  assert.equal(text.slice(xref,xref+4),'xref');
  const offsets=text.slice(xref).split('\n').slice(3,65);
  offsets.forEach((line,i)=>{const pos=Number(line.slice(0,10));assert.equal(text.slice(pos,pos+String(i+1).length+6),String(i+1)+' 0 obj');});
});

test('mock examiner uses unique questions and prioritizes unmastered',async()=>{
  const {choosePractice}=await import('../src/pages/practice.js');
  const qs=Array.from({length:20},(_,i)=>({id:String(i),category:i<15?'fiqh':'technology'}));
  const selected=choosePractice(qs,{categories:['fiqh']},{'0':true,'1':true,'2':true},12,()=>0.5);
  assert.equal(selected.length,12);assert.equal(new Set(selected).size,12);
  assert.ok(selected.every(id=>Number(id)>=3&&Number(id)<15));
});

test('official committee deck has independent 34-slide catalog and versioned binaries',async()=>{
  const c=await json('content/ar/committee-presentations.json');assert.equal(c.length,34);assert.equal(new Set(c.map(x=>x.id)).size,34);assert.ok(c.every(x=>x.title&&x.script&&Array.isArray(x.points)));
  const {STATIC_PRESENTATIONS,COMPONENT_LIBRARY,COMMITTEE_PREVIEW}=await import('../src/config/export.js');const ppt=await readFile(STATIC_PRESENTATIONS.committee.pptx);const pdf=await readFile(STATIC_PRESENTATIONS.committee.pdf);assert.equal(ppt.subarray(0,2).toString(),'PK');assert.equal(pdf.subarray(0,5).toString(),'%PDF-');assert.equal((await readFile(COMPONENT_LIBRARY)).subarray(0,2).toString(),'PK');assert.equal((await readFile(COMMITTEE_PREVIEW.path)).subarray(0,2).toString('hex'),'ffd8');
});
