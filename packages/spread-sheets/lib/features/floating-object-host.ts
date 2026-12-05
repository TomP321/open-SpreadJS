import { type WorkbookRenderer } from '../rendering.ts';
import { Events } from '../events.ts';
import { FloatingObject } from './floating-object.ts';
import { type FloatingObjectState } from './floating-object-state.ts';

export function createFloatingHost(
  receiver: FloatingObject,
  view: WorkbookRenderer,
): void {
  // Internal view of the original receiver; host listeners close over the same object.
  const state = receiver as unknown as FloatingObjectState;
  state.element = document.createElement('div');
  state.element.className = 'sheetsmith-floating-object';
  state.element.tabIndex = 0;
  const content = document.createElement('div');
  content.className = 'sheetsmith-floating-content';
  state.element.append(content);
  if (state.contentElement) content.append(state.contentElement);
  for (const dir of ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']) {
    const handle = document.createElement('div');
    handle.className = `sheetsmith-floating-handle handle-${dir}`;
    handle.dataset.direction = dir;
    state.element.append(handle);
  }
  state.element.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      // Right-click selects the object like the trial so the context menu applies to it.
      if (!event.ctrlKey)
        for (const item of [
          ...view.sheet!.floatingObjects.all(),
          ...view.sheet!.pictures.all(),
          ...(view.sheet!.shapes?.all() ?? []),
          ...view.sheet!.charts.all(),
          ...(view.sheet!.dataCharts?.all() ?? []),
        ])
          if (item !== receiver) item.isSelected(false);
      if (!event.ctrlKey)
        for (const slicer of view.sheet!.slicers?.all() ?? [])
          slicer.isSelected(false);
      state.isSelected(true);
      return;
    }
    // Protection settings are a raw options record; only this optional field is consulted.
    const protection = state._sheet?.options.protectionOptions as
      { allowEditObjects?: boolean } | undefined;
    const objectEditBlocked =
      !!state._sheet?.options.isProtected &&
      (protection?.allowEditObjects !== true || state.isLocked());
    if (event.button !== 0 || objectEditBlocked) return;
    // TASK 94 bug 1: `focus()` makes Chromium auto-scroll the nearest scrollable ancestor; the
    // floating layer is overflow:hidden but programmatically scrollable, so clicking a chart whose
    // bottom reaches the layer edge scrolled the whole layer and shifted every floating object up.
    event.stopPropagation();
    const element = state.element!;
    element.focus({ preventScroll: true });
    element.setPointerCapture(event.pointerId);
    if (!event.ctrlKey)
      for (const item of [
        ...view.sheet!.floatingObjects.all(),
        ...view.sheet!.pictures.all(),
        ...(view.sheet!.shapes?.all() ?? []),
        ...view.sheet!.charts.all(),
        ...(view.sheet!.dataCharts?.all() ?? []),
      ])
        if (item !== receiver) item.isSelected(false);
    if (!event.ctrlKey)
      for (const slicer of view.sheet!.slicers?.all() ?? [])
        slicer.isSelected(false);
    state.isSelected(true);
    // Pointer events on the host expose the HTML resize handle dataset, not typed by EventTarget.
    const dir = (event.target as HTMLElement).dataset.direction;
    const start = {
      x: event.clientX,
      y: event.clientY,
      left: Number(state.x()),
      top: Number(state.y()),
      width: Number(state.width()),
      height: Number(state.height()),
    };
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - start.x) / view.zoom,
        dy = (e.clientY - start.y) / view.zoom;
      if (dir && state.allowResize()) {
        if (dir.includes('e')) state.width(Math.max(1, start.width + dx));
        if (dir.includes('s')) state.height(Math.max(1, start.height + dy));
        if (dir.includes('w')) {
          state.x(Math.max(0, start.left + dx));
          state.width(Math.max(1, start.width - dx));
        }
        if (dir.includes('n')) {
          state.y(Math.max(0, start.top + dy));
          state.height(Math.max(1, start.height - dy));
        }
      } else if (state.allowMove()) {
        state.x(Math.max(0, start.left + dx));
        state.y(Math.max(0, start.top + dy));
      }
    };
    const up = () => {
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      state._sheet?._emit(
        dir ? Events.FloatingObjectChanged : Events.FloatingObjectChanged,
        {
          sheet: state._sheet,
          floatingObject: receiver,
          propertyName: dir ? 'size' : 'position',
        },
      );
    };
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
  });
  // TASK 158 (battery `shape_text`): double-clicking a text-bearing shape opens the trial's
  // inline shape editor. The host lives in the floating layer — a sibling branch of the grid
  // canvas — so the overlay's own `dblclick` listener can never see the gesture; the host
  // announces it. The Designer owns the editor and guards `text`/`lockText` itself, pictures
  // and charts simply carry no text accessors and stay inert here.
  state.element.addEventListener('dblclick', (event) => {
    if (event.button !== 0) return;
    // Text accessors are present only on text-bearing subclasses; host contract is structural.
    if (typeof (state as { text?: unknown }).text !== 'function') return;
    // The optional text lock belongs to text-bearing subclasses, not FloatingObject.
    if ((state as { lockText?: () => boolean }).lockText?.()) return;
    state._sheet?._emit(Events.ShapeDoubleClickInternal, {
      sheet: state._sheet,
      sheetName: state._sheet.sheetName,
    });
  });
  // TASK 116: the object owns the key (stopPropagation) so the sheet's own Delete path
  // (clear the selected cells) does not also run for it.
  state.element.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      state.isSelected(false);
      view.root.focus();
    }
    if (e.key === 'Delete') {
      e.stopPropagation();
      state._sheet?.floatingObjects.remove(String(state.name()));
      state._sheet?.pictures.remove(String(state.name()));
      state._sheet?.shapes?.remove(String(state.name()));
      state._sheet?.charts.remove(String(state.name()));
      state._sheet?.dataCharts?.remove(String(state.name()));
    }
  });
}
