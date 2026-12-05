// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { placeFlyouts } from '../lib/context-flyout-placement.ts';
import { BOTTOM_RESERVE } from '../lib/menu-placement.ts';

/** A surface with one open submenu row and one popup, laid out by stubbing the rectangles. */
function menu(
  rowTop: number,
  popup: { left: number; top: number; width: number; height: number },
) {
  const surface = document.createElement('div');
  surface.innerHTML =
    '<div class="ant-menu-submenu ant-menu-submenu-open"><div class="ant-menu-submenu-title"></div></div><div class="ant-menu-submenu-popup" style="top: 5px; left: 5px"></div>';
  const rect = (r: {
    left: number;
    top: number;
    width: number;
    height: number;
  }): DOMRect =>
    ({
      ...r,
      x: r.left,
      y: r.top,
      right: r.left + r.width,
      bottom: r.top + r.height,
      toJSON: () => r,
    }) as DOMRect;
  surface.getBoundingClientRect = () =>
    rect({ left: 100, top: 100, width: 250, height: 500 });
  surface.querySelector('.ant-menu-submenu-title')!.getBoundingClientRect =
    () => rect({ left: 100, top: rowTop, width: 250, height: 26 });
  const popupElement = surface.querySelector<HTMLElement>(
    '.ant-menu-submenu-popup',
  )!;
  popupElement.getBoundingClientRect = () => rect(popup);
  return { surface, popupElement };
}

describe('placeFlyouts', () => {
  it('keeps a popup that fits level with its row, one pixel above it', () => {
    const { surface, popupElement } = menu(300, {
      left: 350,
      top: 299,
      width: 190,
      height: 80,
    });
    placeFlyouts(surface, { width: 1440, height: 800 });
    expect(popupElement.style.top).toBe('5px');
  });

  it('pulls a tall popup up until its bottom keeps the reserve above the window bottom', () => {
    const { surface, popupElement } = menu(656, {
      left: 350,
      top: 426,
      width: 228,
      height: 260,
    });
    placeFlyouts(surface, { width: 1440, height: 800 });
    expect(popupElement.style.top).toBe(
      `${800 - BOTTOM_RESERVE - 260 - 100}px`,
    );
  });
});
