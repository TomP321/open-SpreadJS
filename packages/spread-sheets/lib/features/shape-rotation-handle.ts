/**
 * Rotation knob over the selection frame (shared by the shape handles and the group — the trial
 * shows one on a selected group too). Drag reports the angle in degrees, Shift snaps to 15°.
 */
export function attachRotationHandle(
  host: HTMLElement,
  getAngle: () => number,
  setAngle: (value: number) => void,
  selected: boolean,
  allowed: boolean,
): void {
  if (!selected || !allowed) {
    host.querySelector('.sheetsmith-shape-rotate')?.remove();
    return;
  }
  if (host.querySelector('.sheetsmith-shape-rotate')) return;
  const knob = document.createElement('div');
  knob.className = 'sheetsmith-shape-rotate';
  host.append(knob);
  knob.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    event.preventDefault();
    const box = host.getBoundingClientRect();
    const cx = box.left + box.width / 2,
      cy = box.top + box.height / 2;
    const startAngle =
      (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI;
    const origin = getAngle();
    const move = (e: PointerEvent): void => {
      const angle =
        (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      let next = origin + angle - startAngle;
      if (e.shiftKey) next = Math.round(next / 15) * 15;
      setAngle((next + 360) % 360);
    };
    const up = (): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  });
}
