import type { Workbook } from '../workbook.ts';

export function createStripDom(
  workbook: Workbook,
  host: HTMLElement,
  popup: number,
): { wrapper: HTMLElement; table: HTMLTableElement } {
  // The optional document slot is a runtime fallback, not declared on Workbook.
  const doc =
    host.ownerDocument ||
    (workbook as { _document?: Document })._document ||
    document;
  // Trial wrapper structure (probe `touch:open-close` DOM dump, black-box):
  // DIV.gc-popup-gc-dialog<N> ui-widget gc-toolstrip-default ui-state-default well
  //   > TABLE > TR > TD.gc-toolstrip-item > BUTTON.gc-toolstrip-button
  //     gc-toolstrip-button-style ui-state-default ui-widget btn btn-default
  //     > SPAN.gc-toolstrip-image + SPAN.gc-toolstrip-text
  //   separator: TD.gc-toolstrip-item > DIV.gc-touch-sperate-line
  const wrapper = doc.createElement('div');
  wrapper.className = `gc-popup-gc-dialog${popup + 1} ui-widget gc-toolstrip-default ui-state-default well`;
  Object.assign(wrapper.style, {
    position: 'absolute',
    display: 'none',
    zIndex: '90',
    borderWidth: '1px',
    borderStyle: 'none',
    borderColor: '#c6c6c6',
    background: '#ffffff',
  });
  const table = doc.createElement('table');
  table.style.borderCollapse = 'collapse';
  wrapper.appendChild(table);
  host.appendChild(wrapper);
  return { wrapper, table };
}

export function positionStrip(
  wrapper: HTMLElement,
  host: HTMLElement,
  x: number,
  y: number,
): void {
  wrapper.style.display = 'block';
  const hostRect = host.getBoundingClientRect();
  const height = wrapper.offsetHeight;
  const viewportHeight = (host.ownerDocument?.defaultView || window)
    .innerHeight;
  let top = hostRect.top + y;
  if (top + height > viewportHeight) top = viewportHeight - height;
  wrapper.style.left = `${-hostRect.left}px`;
  wrapper.style.top = `${top}px`;
  void x;
}
