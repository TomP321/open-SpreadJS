import type { Worksheet } from '../worksheet.ts';
import type { RowFilterBase } from './filters.ts';
import { Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import { menuIcon } from './menu-icons.ts';
import { CF, ftext } from './filter-menu-conditions.ts';
import { drawFilterScrollbar } from './filter-menu-scrollbar.ts';

export function addFilterValueList(
  root: HTMLElement,
  sheet: Worksheet,
  filter: RowFilterBase,
  range: Range,
  column: number,
  values: Map<string, unknown>,
  sorted: [string, unknown][],
  selected: Set<string>,
  close: () => void,
  apply: (conditions: Condition[]) => void,
): void {
  const search = document.createElement('input');
  search.type = 'text';
  search.placeholder = ftext('search', 'Search');
  search.setAttribute('aria-label', ftext('search', 'Search'));
  search.className = 'sheetsmith-filter-search';
  root.append(search);
  const actions = document.createElement('div');
  actions.className = 'sheetsmith-filter-check-actions';
  root.append(actions);
  const canvas = document.createElement('canvas');
  canvas.className = 'sheetsmith-filter-values';
  canvas.setAttribute('role', 'group');
  canvas.setAttribute('aria-label', ftext('filterValues', 'Filter values'));
  canvas.tabIndex = 0;
  root.append(canvas);
  let offset = 0,
    focus = 0;
  const matches = () =>
    sorted.filter(([key]) =>
      key.toLowerCase().includes(search.value.toLowerCase()),
    );
  const draw = () => {
    const width = Math.max(100, root.clientWidth - 46),
      height = Math.max(80, root.clientHeight - 260),
      dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, width, height);
    ctx.font = getComputedStyle(root).font;
    ctx.textBaseline = 'alphabetic';
    const list = matches(),
      rows = Math.floor((height - 2) / 20),
      scrollW = list.length > rows ? 22 : 0;
    offset = Math.max(0, Math.min(offset, Math.max(0, list.length - rows)));
    // The trial also paints the partially visible row under the last full one (clipped by
    // the canvas box), so the value list fills right down to its bottom border.
    const drawCount = Math.min(
      list.length,
      offset + Math.ceil((height - 2) / 20),
    );
    for (let i = offset; i < drawCount; i++) {
      const [key, value] = list[i],
        y = (i - offset) * 20;
      ctx.fillStyle = selected.has(key) ? '#000' : 'white';
      ctx.fillRect(11, y + 4, 12, 12);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.strokeRect(11.5, y + 4.5, 11, 11);
      if (!selected.has(key)) {
        ctx.strokeStyle = '#6d6d6d';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(12.25, y + 5.25, 9.5, 9.5);
        ctx.lineWidth = 1;
      }
      if (selected.has(key)) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(13, y + 10);
        ctx.lineTo(16, y + 13);
        ctx.lineTo(21, y + 7);
        ctx.stroke();
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y, width - scrollW, 20);
      ctx.clip();
      ctx.fillStyle = 'black';
      let label = key;
      if (value == null || key === '') label = ftext('blanks', '(Blanks)');
      else if (value instanceof Date)
        label = sheet.getText(
          range.row + [...values.keys()].indexOf(key),
          range.col + column,
        );
      ctx.fillText(label, 27, y + 13);
      ctx.restore();
    }
    if (scrollW) {
      drawFilterScrollbar(ctx, width, height, rows, list, offset);
    }
    ok.disabled = selected.size === 0;
  };
  const toggle = (key: string) => {
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    draw();
  };
  for (const all of [true, false]) {
    const b = document.createElement('button');
    const lbl = document.createElement('span');
    lbl.textContent = all
      ? ftext('checkAll', 'Check all')
      : ftext('uncheckAll', 'Uncheck all');
    b.append(lbl);
    b.prepend(menuIcon(all ? 'check' : 'uncheck'));
    b.addEventListener('click', () => {
      for (const [key] of matches()) {
        if (all) selected.add(key);
        else selected.delete(key);
      }
      draw();
    });
    actions.append(b);
  }
  search.addEventListener('input', () => {
    offset = 0;
    focus = 0;
    draw();
  });
  canvas.addEventListener('click', (e) => {
    const index =
      offset +
      Math.floor((e.clientY - canvas.getBoundingClientRect().top) / 20);
    const entry = matches()[index];
    if (entry) {
      focus = index;
      toggle(entry[0]);
    }
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      offset += Math.sign(e.deltaY);
      draw();
    },
    { passive: false },
  );
  canvas.addEventListener('keydown', (e) => {
    if (e.key === ' ' && matches()[focus]) {
      e.preventDefault();
      toggle(matches()[focus][0]);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focus = Math.max(
        0,
        Math.min(
          matches().length - 1,
          focus + (e.key === 'ArrowDown' ? 1 : -1),
        ),
      );
      if (focus < offset || focus >= offset + canvas.clientHeight / 20)
        offset = focus;
      draw();
    }
  });
  const footer = document.createElement('div');
  footer.className = 'sheetsmith-filter-footer';
  root.append(footer);
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.textContent = ftext('ok', 'OK');
  ok.addEventListener('click', () => {
    if (selected.size === sorted.length) {
      filter.unfilter(column);
      close();
    } else
      apply([
        new Condition(CF.ConditionType.areaCondition, {
          expected: sorted.filter(([k]) => selected.has(k)).map(([, v]) => v),
        }),
      ]);
  });
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = ftext('cancel', 'Cancel');
  cancel.addEventListener('click', close);
  footer.append(ok, cancel);
  requestAnimationFrame(draw);
  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(() => {
      if (root.isConnected) draw();
      else observer.disconnect();
    });
    observer.observe(root);
  }
}
