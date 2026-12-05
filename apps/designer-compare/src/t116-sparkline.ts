/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 116 probe (dev-only): the Sparklines gallery + the Sparkline Design tab, both sides.
import { H, openTab, save } from './t116-lib.js';

export async function gallery(): Promise<any> {
  const h = H();
  await openTab(h.side === 'official' ? 'Insert' : 'Inserisci');
  const button = document.querySelector(
    '[data-command="ribbon.sparklineGallery"]',
  ) as HTMLElement | null;
  if (!button) return { error: 'no sparklineGallery' };
  h.clickAt(button, Math.round(button.getBoundingClientRect().width / 2), 8);
  await h.wait(600);
  const menu = h.menu();
  if (!menu) return { error: 'menu did not open' };
  const titles: any[] = [];
  const tiles: any[] = [];
  const host = document.querySelector(
    '.gc-designer-ribbon-dropdown',
  ) as HTMLElement;
  host.querySelectorAll('*').forEach((e: any) => {
    const rect = e.getBoundingClientRect();
    if (!rect.width) return;
    const own = Array.from(e.childNodes).some(
      (n: any) => n.nodeType === 3 && (n.textContent || '').trim(),
    );
    const dc = e.getAttribute('data-command');
    if (dc) {
      tiles.push({
        dc,
        aria: e.getAttribute('aria-label') || e.getAttribute('title') || '',
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        w: Math.round(rect.width),
        h: Math.round(rect.height),
      });
      return;
    }
    if (own) {
      const text = (e.textContent || '').trim();
      if (text && !e.querySelector('*'))
        titles.push({ text, y: Math.round(rect.y) });
    }
  });
  const out = {
    menu: { x: menu.x, y: menu.y, w: menu.w, ht: menu.ht },
    titles,
    tiles,
  };
  save('sparkGallery', out);
  h.escape();
  await h.wait(200);
  return out;
}
