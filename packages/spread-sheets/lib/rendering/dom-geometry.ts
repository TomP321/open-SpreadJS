export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  parent: HTMLElement,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  parent.append(node);
  return node;
}
export interface ScrollControl {
  root: HTMLDivElement;
  track: HTMLDivElement;
  handle: HTMLDivElement;
}
