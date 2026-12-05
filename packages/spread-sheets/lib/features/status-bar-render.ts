import { ctext } from './control-captions.ts';
import { StatusBar } from './status-bar.ts';
import { type StatusBarState } from './status-bar-state.ts';

export function statusBarRender(receiver: StatusBar): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as StatusBarState;
  state.view.replaceChildren();
  for (const item of state.items) {
    const container = document.createElement('span');
    container.className = `sheetsmith-status-item status-${item.name}`;
    container.dataset.align = item.align;
    state.view.append(container);
    item.onCreateItemView(container);
    if (['progress', 'calcProgress'].includes(item.name))
      container.style.display = 'none';
    if (item.name === 'zoomSlider') {
      const input = document.createElement('input');
      input.type = 'range';
      input.min = '10';
      input.max = '400';
      input.value = String(item.value ?? 100);
      input.setAttribute('aria-label', ctext('zoom', 'Zoom'));
      input.addEventListener('input', () => {
        state.workbook?.getActiveSheet().zoom(Number(input.value) / 100);
        state.update();
      });
      container.replaceChildren(input);
    }
  }
}
