import type { DesignerApi as Designer } from '../designer-api.ts';
import { normalizeSourceRef } from './source-reference.ts';
import { nextPivotName } from './active-pivot.ts';
import type { Worksheet } from '../core-internals.ts';
import { parseLocation } from './reference-address.ts';
import { messageText } from '../resolve.ts';
import { setDockPane } from '../dock-panes.ts';

/* --------------------------------------------------------- create / move --- */

/** The trial's defaults for a dialog-created pivot: outline layout, Light16. */
// Preserve the literal types and readonly contract of the defaults.
export const PIVOT_DIALOG_DEFAULTS = { layout: 1, theme: 'light16' } as const;

/** Create the pivot described by the Create PivotTable dialog payload. */
export function createPivot(
  d: Designer,
  data: { source: string; placement: string; location: string },
): void {
  const wb = d.getWorkbook();
  const source = normalizeSourceRef(d, data.source) ?? data.source;
  const name = nextPivotName(d);
  let sheet: Worksheet;
  let row = 2;
  let col = 0;
  if (data.placement === 'existing') {
    /* TASK 109 (trial, Create PivotTable > Existing Worksheet with an empty/invalid Location):
     * the dialog closes and the trial says "Destination reference is not valid" in an
     * Error Alert box — not a silent no-op, not a fallback to A1. */
    const at = parseLocation(d, data.location);
    if (!at)
      throw new Error(
        messageText(
          d,
          'destinationNotValid',
          'Destination reference is not valid',
        ),
      );
    sheet = wb.getSheetFromName(at.sheet) ?? wb.getActiveSheet();
    row = at.row;
    col = at.col;
  } else {
    // Trial: the new worksheet (auto-named SheetN by the core counter) is
    // inserted first and the report lands on A3.
    wb.addSheet(0);
    sheet = wb.getSheet(0);
    row = 2;
    col = 0;
  }
  sheet.pivotTables.add(
    name,
    source,
    row,
    col,
    PIVOT_DIALOG_DEFAULTS.layout,
    PIVOT_DIALOG_DEFAULTS.theme,
  );
  wb.setActiveSheet(sheet.name());
  // The trial leaves the selection on the pivot's top-left cell (contextual tabs appear).
  sheet.setActiveCell(row, col);
  // The trial opens the field list of the freshly created pivot (and arms the selection-follow
  // rule) and activates `PivotTable Analyze` — the trial's only automatic pivot-tab activation:
  // re-entering the pivot by selection later shows the tabs WITHOUT leaving the current tab
  // (probes t77-follow / t77-manualclose; see contextualTabsWithoutActivation).
  d._pivotFieldListMounted = true;
  setDockPane(d, 'pivot', true);
  d._pivotFieldListFollow = true;
  d._pivotFieldListName = name;
  d.activeTab = 'pivotTableAnalyze';
  d.invalidate();
}
