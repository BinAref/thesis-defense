import { CHUNK_LIMIT } from '../config/app.js';
export function splitText(text,limit=CHUNK_LIMIT){
  const words=String(text).trim().match(/\S+\s*/gu)||[], chunks=[];let part='';
  for(const word of words){if(part&&part.length+word.length>limit){chunks.push(part.trim());part='';}part+=word;}
  if(part)chunks.push(part.trim());return chunks.length?chunks:[''];
}
export function normalizeSearch(value){return String(value).normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase().trim();}
export function containsSearch(value,query){return normalizeSearch(value).includes(normalizeSearch(query));}
export function clampIndex(index,length){return Math.max(0,Math.min(length-1,Number.isFinite(index)?index:0));}
