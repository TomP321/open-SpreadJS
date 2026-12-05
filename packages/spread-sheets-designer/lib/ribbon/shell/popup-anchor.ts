import type {
  DesignerApi as Designer,
  RibbonMenuState,
} from '../../designer-api.ts';

export function popupAnchor(designer: Designer, menu: RibbonMenuState) {
  const hostRect = designer.host.getBoundingClientRect();
  let left = menu.anchor.left - hostRect.left;
  let top = menu.anchor.bottom - hostRect.top;
  if (menu.anchor.width === 0) {
    const control = designer.host.querySelector(
      `[data-command="ribbon.${menu.command}"]`,
    );
    const rect = control?.getBoundingClientRect();
    if (rect) {
      left = rect.left - hostRect.left;
      top = rect.bottom - hostRect.top + 1;
    }
  }
  return { hostRect, left, top };
}
