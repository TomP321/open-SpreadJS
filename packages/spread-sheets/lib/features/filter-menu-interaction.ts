import { ftext } from './filter-menu-conditions.ts';

export function attachFilterMenuInteraction(
  root: HTMLElement,
  close: () => void,
): void {
  const grip = document.createElement('div');
  grip.className = 'sheetsmith-filter-resize';
  grip.setAttribute('aria-label', ftext('resize', 'Resize filter'));
  root.append(grip);
  grip.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    event.stopPropagation();
    const x = event.clientX,
      y = event.clientY,
      width = root.offsetWidth,
      height = root.offsetHeight;
    grip.setPointerCapture(event.pointerId);
    const move = (e: PointerEvent) => {
      root.style.width = `${Math.max(239, width + e.clientX - x)}px`;
      root.style.height = `${Math.max(350, height + e.clientY - y)}px`;
    };
    const end = () => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('pointercancel', end);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const buttons = [
        ...root.querySelectorAll<HTMLButtonElement>(
          ':scope > button:not(:disabled)',
        ),
      ];
      const focusCandidates: readonly (Element | null)[] = buttons;
      const index = focusCandidates.indexOf(document.activeElement);
      e.preventDefault();
      buttons[
        (index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
          buttons.length
      ]?.focus();
    }
  });
}
