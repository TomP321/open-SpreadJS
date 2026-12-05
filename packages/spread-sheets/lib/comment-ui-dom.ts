import { ltext } from './localization.ts';

/** Comment/threaded-comment UI captions (`comments.*` language namespace). */
export const ctext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`comments.${key}`, fallback, ...args);

export interface CellPos {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const PANEL_CLASS = 'gc-comment-layoutPanel';
export const HOST_CLASS = 'gc-spread-host';
export const HOST_CONTAINER_CLASS = 'gc-spread-host-container';

export function el(
  tag: string,
  className: string,
  style: Partial<CSSStyleDeclaration> = {},
): HTMLElement {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.assign(node.style, { boxSizing: 'border-box' }, style);
  return node;
}
export const ABSOLUTE: Partial<CSSStyleDeclaration> = { position: 'absolute' };
