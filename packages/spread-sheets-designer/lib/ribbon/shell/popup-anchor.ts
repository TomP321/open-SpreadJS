import type { DesignerApi as Designer, RibbonMenuState } from "../../designer-api.ts";

export function popupAnchor(d: Designer, menu: RibbonMenuState) {
  const hostRect = d.host.getBoundingClientRect();
  let left = menu.anchor.left - hostRect.left;
  let top = menu.anchor.bottom - hostRect.top;
  if (menu.anchor.width === 0) {
    const control = d.host.querySelector(
      `[data-command="ribbon.${menu.command}"]`,
    ) as HTMLElement | null;
    const rect = control?.getBoundingClientRect();
    if (rect) {
      left = rect.left - hostRect.left;
      top = rect.bottom - hostRect.top + 1;
    }
  }
  return { hostRect, left, top };
}
