import { el } from '../core/dom.js';
const paths={
  refresh:'<path d="M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5M4 12a8 8 0 0 0 14 5"/>',
  shield:'<path d="M12 2 21 6v6c0 5-5 8-9 10-4-2-9-5-9-10V6z"/><path d="m8 12 3 3 5-6"/>',
  wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V5l14-3v3M21 10h-6v5h6M17 12.5h.1"/>',
  alert:'<path d="M12 3 22 21H2zM12 9v5M12 17h.1"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 6 5 12 0 18M12 3c-5 6-5 12 0 18"/>',
  users:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M17 14c3 0 4 2 4 5"/>',
  flag:'<path d="M5 22V3m0 1c5-5 9 4 15 0v12c-6 4-10-5-15 0"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/>',
  home:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>',
  book:'<path d="M12 5v16M3 4h5l4 2 4-2h5v15h-5l-4 2-4-2H3z"/>',
  quiz:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  chart:'<path d="M3 3v18h18M7 16v-5m5 5V7m5 9V4"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  scale:'<path d="M12 3v18M5 21h14M3 7h18M6 7l-4 8h8zM18 7l-4 8h8z"/>',
  chat:'<path d="M3 4h18v13H9l-6 4zM7 8h10M7 12h7"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  map:'<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="2" y="17" width="8" height="5" rx="1"/><rect x="14" y="17" width="8" height="5" rx="1"/><path d="M12 7v5M6 17v-5h12v5"/>',
  presentation:'<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4M8 21h8M7 12l4-4 3 3 3-4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  filter:'<path d="M4 6h16M7 12h10M10 18h4"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/>',
  list:'<path d="M8 5h12M8 12h12M8 19h12M4 5h.1M4 12h.1M4 19h.1"/>',
  back:'<path d="m9 5 7 7-7 7"/>',
  theme:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>',
  language:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 6 5 12 0 18M12 3c-5 6-5 12 0 18"/>',
  print:'<path d="M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6z"/>',
  fullscreen:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
};
export function icon(name){
  const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
  node.setAttribute('viewBox','0 0 24 24');node.setAttribute('class','icon icon-'+name);node.setAttribute('aria-hidden','true');node.innerHTML=paths[name]||paths.book;return node;
}
export function iconButton(name,label,onClick,attrs={}){
  return el('button',{className:'icon-button',attrs:{type:'button',title:label,'aria-label':label,...attrs},on:{click:onClick}},[icon(name)]);
}
