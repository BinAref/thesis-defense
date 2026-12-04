export function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = String(options.text);
  for (const [key, value] of Object.entries(options.attrs || {})) {
    if (value !== null && value !== undefined && value !== false) node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const [event, listener] of Object.entries(options.on || {})) node.addEventListener(event, listener);
  node.append(...children.filter(child => child !== null && child !== undefined));
  return node;
}
export function action(label, onClick, options = {}) {
  return el('button', {className: options.className || 'button', text: label,
    attrs: {type:'button', disabled:options.disabled, ...options.attrs}, on:{click:onClick}});
}
export function selectControl(options, value, onChange, label) {
  const node = el('select', {attrs:{'aria-label':label}, on:{change:e=>onChange(e.target.value)}},
    options.map(o=>el('option',{text:o.label,attrs:{value:o.value}})));
  node.value = String(value);
  return node;
}
