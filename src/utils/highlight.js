const patterns=new WeakMap();
const escapePattern=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function compile(lexicon){
  if(patterns.has(lexicon))return patterns.get(lexicon);
  const lookup=new Map();
  for(const group of ['term','rule','warning','person','place','keypoint'])for(const word of lexicon[group]||[])if(word)lookup.set(word,group);
  const terms=[...lookup.keys()].sort((a,b)=>b.length-a.length).map(escapePattern);
  const units=[...(lexicon.units||[])].sort((a,b)=>b.length-a.length).map(escapePattern);
  const digits='[\\p{Nd}]+(?:[.,٫][\\p{Nd}]+)*';
  const number=digits+'(?:\\s*[–-]\\s*'+digits+')?(?:\\s*(?:%|٪'+(units.length?'|'+units.join('|'):'')+'))?';
  const compiled={regex:new RegExp([...terms,number].join('|'),'gu'),lookup};
  patterns.set(lexicon,compiled);return compiled;
}
export function highlight(text,lexicon){
  const fragment=document.createDocumentFragment(),{regex,lookup}=compile(lexicon);let last=0;
  for(const m of String(text).matchAll(regex)){
    fragment.append(document.createTextNode(text.slice(last,m.index)));
    const kind=lookup.get(m[0])||'number', node=document.createElement(kind==='number'?'mark':'strong');
    node.className='highlight highlight-'+kind;node.textContent=m[0];fragment.append(node);last=m.index+m[0].length;
  }
  fragment.append(document.createTextNode(text.slice(last)));return fragment;
}

export function highlightSegments(text,lexicon){
  if(!lexicon)return [{text:String(text),kind:null}];
  const {regex,lookup}=compile(lexicon);const result=[];let last=0;
  for(const m of String(text).matchAll(regex)){
    if(m.index>last)result.push({text:text.slice(last,m.index),kind:null});
    result.push({text:m[0],kind:lookup.get(m[0])||'number'});last=m.index+m[0].length;
  }
  if(last<text.length)result.push({text:text.slice(last),kind:null});
  return result;
}
