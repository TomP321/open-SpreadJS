export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
): HTMLElementTagNameMap[K];
export function el(tag: string, className: string): HTMLElement;
export function el(tag: string, className: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

export function textNode(text: string, className: string): HTMLElement {
  const node = el('div', className);
  node.textContent = text;
  return node;
}

/** Whitespace between the children of a trial-style panel line (see the CSS note on
 *  `.gc-panel-all-field-item`): inside a `list-item` line it collapses to the space the trial's
 *  `innerText` starts with, without moving any glyph. */
export function gap(): Text {
  return document.createTextNode('\n            ');
}

/** Inline label of a panel line (the trial renders it as an inline-block `span`). */
export function labelSpan(text: string, className: string): HTMLElement {
  const node = el('span', className);
  node.textContent = text;
  return node;
}
