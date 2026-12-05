import type { DesignerApi } from '../designer-api.ts';

/* The chevrons of the core panel (`.gc-panel-field-area-list-item-dropdown` /
 * `.gc-panel-field-dropdown`) open the trial's field-settings menu; clicking
 * the item body of the list keeps the core checkbox/drag behaviour untouched. */

export function wireItemMenus(
  designer: DesignerApi,
  root: HTMLElement,
): () => void {
  root.dataset.pivotMenuWired = '1';
  const onClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const chevron = target.closest<HTMLElement>(
      '.gc-panel-field-area-list-item-dropdown, .gc-panel-field-dropdown',
    );
    if (!chevron) return;
    event.preventDefault();
    event.stopPropagation();
    const item = chevron.closest<HTMLElement>(
      '.gc-panel-area-item, .gc-panel-all-field-item',
    );
    if (!item) return;
    const name = item.dataset.displayname ?? item.dataset.name ?? '';
    if (!name) return;
    const rect = chevron.getBoundingClientRect();
    designer._pivotItemMenu = {
      fieldName: name,
      x: rect.left,
      y: rect.bottom + 2,
      nonce: (designer._pivotItemMenu?.nonce ?? 0) + 1,
    };
    designer.invalidate();
  };
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('click', onClick);
    delete root.dataset.pivotMenuWired;
  };
}
