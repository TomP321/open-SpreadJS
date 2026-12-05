import { Workbook } from '../workbook.ts';
import {
  clearWorkbookHost,
  registerWorkbookHost,
} from '../features/controls.ts';
import { Events } from '../events.ts';
import {
  MINI_ROW_HEIGHT,
  MINI_CHECK_WIDTH,
  MINI_DEFAULT_SIZE,
} from './panel-constants.ts';
import { type PanelState } from './panel-state.ts';

export function createMini(this: PanelState): void {
  this.destroyMini();
  const sheet = this.sheet;
  const view = sheet?.getDataView();
  if (!sheet || !view) return;
  const box = this.fieldPanel.getBoundingClientRect();
  let width = Math.round(box.width) - 2;
  let height = Math.round(box.height) - 2;
  if (width < 20 || height < 20) [width, height] = MINI_DEFAULT_SIZE;
  const miniHost = document.createElement('div');
  miniHost.style.width = width + 'px';
  miniHost.style.height = height + 'px';
  this.fieldPanel.append(miniHost);
  const workbook = new Workbook(miniHost, {
    sheetCount: 1,
    showHorizontalScrollbar: false,
    showVerticalScrollbar: false,
    scrollbarMaxAlign: true,
    tabStripVisible: false,
    tabNavigationVisible: false,
    grayAreaBackColor: 'white',
    scrollByPixel: true,
    allowUserDragDrop: false,
    allowUserDragFill: false,
    allowUserZoom: false,
    allowUndo: false,
    allowContextMenu: false,
  });
  this.mini = workbook;
  // The reference exposes the mini-workbook through GC.Spread.Sheets.findControl on the
  // field-panel element itself; the workbook's inner host is invisible to findControl,
  // and after the panel is destroyed the field panel answers `undefined` again
  // (probe .probe/api-sweep-item1b.json: findControl(fieldPanel) -> workbook, after
  // destroy -> undefined).
  clearWorkbookHost(miniHost);
  registerWorkbookHost(this.fieldPanel, workbook);
  const mini = workbook.getActiveSheet();
  // Mini-sheet setup observed from the reference implementation.
  mini.options.rowHeaderVisible = false;
  mini.options.colHeaderVisible = false;
  mini.options.gridline = {
    color: 'rgb(212, 212, 212)',
    showHorizontalGridline: false,
    showVerticalGridline: false,
  };
  mini.options.showFormulas = true;
  mini.frozenRowCount(1);
  mini.selectionUnit(1); // rows
  mini.setColumnCount(2);
  mini.setColumnWidth(0, MINI_CHECK_WIDTH);
  mini.setColumnWidth(1, Math.max(0, width - MINI_CHECK_WIDTH));
  let updating = false;
  workbook.bind(Events.ValueChanged, (...args: unknown[]) => {
    // ValueChanged supplies its cell-change descriptor as the last callback argument.
    const info = args[args.length - 1] as {
      sheet?: unknown;
      row?: number;
      col?: number;
      newValue?: unknown;
    };
    if (updating || info.sheet !== mini) return;
    updating = true;
    try {
      if (info.col === 0 && typeof info.row === 'number') {
        const checked = info.newValue === true;
        if (info.row === 0) this.setAllVisible(checked);
        else this.setVisible(info.row - 1, checked);
      } else if (info.col === 1 && typeof info.row === 'number') {
        const value = info.newValue;
        // A formula typed into the trailing empty "+" row becomes a calculated field.
        if (
          info.row === mini.getRowCount() - 1 &&
          typeof value === 'string' &&
          value.startsWith('=')
        ) {
          view.addColumn({ value, caption: value });
          this.summaryDrafts = [];
        }
      }
    } finally {
      this.updateMini();
      this.renderGroups();
      updating = false;
    }
  });
  // Mouse-driven field drag: the reference starts a drag on mousedown + move over a row.
  miniHost.addEventListener('mousedown', (event: MouseEvent) => {
    const canvas = miniHost.querySelector('canvas');
    // A mousedown on this host targets an element; restrict it to the canvas.
    if (
      !canvas ||
      !event.target ||
      !(event.target as Element).closest('canvas')
    )
      return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1) return;
    const row = Math.floor((event.clientY - rect.top) / MINI_ROW_HEIGHT);
    const column = event.clientX - rect.left < MINI_CHECK_WIDTH ? 0 : 1;
    // Reference: a click inside the checkbox column toggles the checkbox (handled by the
    // cell-type click pipeline), the caption column starts the field drag instead
    // (probe .probe/api-sweep-item1b.json: x=2 and x=25 toggle, x=100 never toggles).
    if (column !== 1) return;
    const field = this.fieldName(this.columns()[row - 1]);
    if (row >= 1 && row <= this.columns().length && field)
      this.pointerDrag = {
        field,
        index: row - 1,
        group: false,
        x: event.clientX,
        y: event.clientY,
        active: false,
      };
  });
  // The reference starts with the view-name row fully selected (spanning both columns)
  // and renders selections with its gray Office-style lines instead of our defaults.
  mini.options.selectionBackColor = 'rgba(0,0,0,0)';
  mini.options.selectionBorderColor = '#242426';
  this.updateMini();
  mini.setSelection(0, 0, 1, 2);
}
