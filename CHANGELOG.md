# Changelog

All notable changes to the Sheetsmith packages. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

### Changed

- **BREAKING (STD-05)**: the three Designer CSS entry points now ship the same structural styles, not a light/dark UI palette. Before: `designer.setTheme({ colorBrandBackground: '#217346' })` or importing `<file-prefix>.sheets.designer.dark.min.css` styled the Designer chrome. After: `designer.setConfigProviderTheme({ token: { colorPrimary: '#217346' } })` for the standalone Designer, or `<ConfigProvider theme={{ token: { colorPrimary: '#217346' }, algorithm: theme.darkAlgorithm }}><Designer /></ConfigProvider>` for React. The effective consumer theme takes precedence over the imperative theme, followed by Ant Design defaults; `setTheme(Partial<ITheme> | null)` and `getTheme(): ITheme` retain all historical keys, merge/reset semantics and explicit non-default host CSS overrides for extensions, but none of the legacy color, radius or shadow keys restyles the Ant Design UI. Workbook formatting, canvas theme and CSS filenames are unchanged. See [Designer theme migration](docs/MIGRATION.md#designer-theme-std-05).

- Minify CommonJS and add-on script-tag builds while preserving the module API names; leave ESM unminified for safe downstream bundling and tree shaking; mark pure internals and the React module entries as tree-shakeable without dropping registration scripts or CSS. Before → after: `import { GC } from '@sheetsmith/spread-sheets'`, `require('@sheetsmith/spread-sheets')`, `import '@sheetsmith/spread-sheets-io'` and existing CSS/script-tag URLs retain the same interface, with smaller production bundles and no migration. Explicit imports of the React script-tag now preserve its global registration when bundled.

- Build all 19 packages with Vite library mode and vite-plugin-dts instead of tsup. Consumer entry points are unchanged: e.g. `import { GC } from '@sheetsmith/spread-sheets'`, `require('@sheetsmith/spread-sheets')`, `import { SpreadSheets } from '@sheetsmith/spread-sheets-react'`, `import '@sheetsmith/spread-sheets-io'` and the existing script-tag URLs. Bundle sizes and internal chunk filenames change; no consumer migration is required for the bundler change.

- **BREAKING**: React wrapper peer minimum changes from `react/react-dom >=16.8` to `>=18.3.1`; the workspace uses React and React DOM 19.3.1 and React 19 types. Migration: install at least React and React DOM 18.3.1 together (or 19.3.1 with matching 19.x types). Existing wrapper props and JSX usage are unchanged; script-tag consumers keep React 18.3.1 UMD assets. Both wrappers use the consumer’s React runtime; the standalone Designer keeps its existing isolated bundle without installing another React dependency.

- Update the IO encryption dependency `@noble/ciphers` from 1.3.0 to 2.4.0. XLSX password options, public API, and Node.js 20.19+ prerequisite are unchanged.
- Update the core and IO hashing dependency `@noble/hashes` from 1.8.0 to 2.4.0. Sheet password protection, encrypted XLSX options, public API, and Node.js 20.19+ prerequisite are unchanged.

### Deprecated

### Removed

- **BREAKING (STD-03)**: public default exports are removed. Core and Designer: `import GC from '…'` → `import { GC } from '…'` (or `import * as GC from '…'`); Designer React: `import Designer from '…'` → `import { Designer } from '…'`; core Italian resources and Designer EN/IT resources: `import resources from '…'` → `import { resources } from '…'`. CommonJS returns the named exports rather than replacing the module object with GC: `require('…').Spread` still works, and `require('…').GC` accesses the shared root. Script-tag globals, package subpaths and side-effect registration stay unchanged. See [migration guide, § 2](docs/MIGRATION.md#2-bundler--module-format-notes).

### Fixed

- The npm Designer React wrapper now forwards the effective consumer Ant Design theme on mount and on actual changes, including an undefined context theme (imperative fallback or defaults), without recreating the control. Before: `<ConfigProvider theme={theme}><Designer /></ConfigProvider>` required manual synchronization via `designer.setConfigProviderTheme(theme)`; after: the same JSX inherits and updates automatically, with no new prop or effect required from the consumer.

- Fix strict TypeScript consumption of the Designer without importing Ant Design declarations through its public types. Before: `designer.setConfigProviderTheme(theme?: ThemeConfig)`; after: `designer.setConfigProviderTheme(theme?: DesignerConfigProviderTheme)` (exported by the Designer barrel, structurally accepts Ant Design's `ThemeConfig`). Existing theme calls and runtime peers are unchanged; no consumer migration or `skipLibCheck` is required for Designer-only imports.

- Preserve the script-tag wrapper namespaces after STD-08: `GC.Spread.Sheets.React` exposes only `Column`, `SpreadSheets`, `Worksheet` (previously also `SpreadSheetsContext`, `SpreadSheetsProvider`, `useSpreadSheets`); `GC.Spread.Sheets.Designer.React` exposes only `Designer` (previously also `DesignerContext`, `DesignerProvider`, `useDesigner`). Use the npm ESM/CJS entry points for context, provider and hook exports; existing script-tag component usage is unchanged.

- Update the IO ZIP/XLSX dependency `fflate` from 0.8.2 to 0.8.3 to address a security advisory. Public API and consumer usage are unchanged.

## 0.1.1 — 2026-12-02

Corrections release. Nothing in the public API was added or removed; every item below was
measured against the official 19.2.5 trial through the public API and the running UI only
(black-box, both sides driven by the same script) and is pinned by its own unit test
(TASK 152c, 155–161). Switching from 0.1.0 is a version bump.

Basic Excel behaviour (TASK 155, 157, 158, 159)

- `editCell` with a text `newValue` parses it like typing does (`1,234`, `50%`, `1/2/2024`,
  `$5`, `10:30`, `TRUE`) and keeps the recognised pattern as the cell's auto format;
  `autoFormat: false` stores the raw text.
- Formula building by pointing: clicking and Shift+clicking cells while typing a formula
  writes the reference into the editor and the formula bar.
- Manual calculation: `options.calculationMode = manual` now really stops recalculation
  until `calculate()`; a formula written while Manual still evaluates itself; Calculate
  Sheet and Shift+F9 recalculate the active sheet only; `calculate(type, '<sheet name>')`
  recalculates that sheet only.
- Custom names are stored in their canonical form (function names upper-cased, sheet
  qualifiers in the real sheet's spelling).
- Sheet tabs: rename, hide, insert/delete and Move or Copy follow the official's undo
  entries, copy names and quoting of sheet names in references.
- Alt+= and the AutoSum family type `=SUM(...)` (Average/Max/Min) into the editor without
  committing; comments, hyperlinks, Format as Table and Convert to Range record the
  official's undo labels.
- Data tab: Group/Ungroup with the outline level strip, Subtotal guard, Remove Duplicates,
  Text to Columns; View tab: the zoom slider follows the official's click/drag contract
  and zoom grid.
- A ribbon-set line border reports colour `black`; the Border button's main part applies
  the bottom border, Merge & Center's main part merges at once.

Designer (TASK 152c, 156, 159, 160)

- Name box: accepts whole rows (`2:3`), whole columns (`B:C`), lists (`A1:B2,D4`) and a
  sheet prefix; a reference beyond the sheet clamps to its last cell; the box shows the
  active cell after a plain reference, selects its text on focus and follows programmatic
  selection changes.
- File → New leaves one fresh `Sheet1`; the Save File dialog shows no file-type combo for
  single-type exports (CSV, SSJSON, JS, PDF).
- More Functions categories carry their glyphs (own drawings); Increase/Decrease Decimal
  works on percent, currency and accounting formats; the formula bar mirrors the cell
  editor while typing; ribbon drop-downs close after a command is chosen.
- Dialogs: dark theme for every dialog, the official's keyboard model (Escape/Enter rules,
  initial focus, radio groups as one Tab stop), and the remaining dialogs rebuilt to the
  official's geometry (Insert Chart, Page Setup, conditional-formatting rule dialogs,
  Go To Special, Text to Columns previews and the Margins gallery painted on canvas).
- Recorded "known gap" differences from TASK 130–158 closed or classified one by one
  (TASK 160): editor abandon on `fromJSON`, data-validation invalid-entry sequence, zoom
  knob position near the track ends.

Windows-first QA at 100 %, 125 % and 150 % display scaling (TASK 161)

- Ctrl+Enter in the cell editor inserts a line break and the editor grows by the font's
  natural line height; Ctrl+Shift+Enter commits the entry into every selected cell as one
  undo step; Cmd+Enter stays inert, like the official.
- Ctrl+A on an empty cell selects the touching data region or the whole sheet; Tab/Enter
  inside a whole-sheet selection walk the active cell and keep the selection.
- Pointer hit-testing floors to the integer pixel (resize zones, move band strips) so
  fractional device-pixel ratios hit the same targets as the official.
- Sheet-tab scroller: the next arrow is inert while every tab fits and stops at the
  official's last start index; the cut-off marker is the three-dot mark.
- Row/column header highlight no longer stays stale when a value and the selection change
  in the same frame.

Known differences recorded in `docs/STATUS.md` (not fixed in 0.1.1): Alt key tips on the
ribbon (the official overlays Excel-style key-tip badges; ours has none), gridline ink at
125 %/150 % (ours is a snapped 1-device-pixel line, 10–14 levels lighter), the 1 px white
line between selection fill and border, Function Arguments description texts (ours come
from our own catalog).

## 0.1.0 (stable) — 2026-12-01

Stable release. Same drop-in story as the RCs: every package replaces its
reference version 19.2.5 counterpart of the same package suffix through npm aliases, with the same public
`GC` API, export shapes and stylesheet file names. What changed since RC4 is the
TASK 131–145 hardening sweep — every one of those items was measured against the
official trial through the public API only (black-box, both sides driven by the same
script), and each behaviour fix is pinned by its own unit test. Nothing in the public
API was added or removed; switching from the official remains a package-alias change.

### Since RC4 (2026-11-27 → 11-29)

Windows tablets (touch and pen)

- Tap selects on release with the trial's event order (CellClick → SelectionChanged),
  tap-and-drag pans 1:1 without touching the selection, flings keep a kinetic run-out,
  two-finger pinch zooms continuously (zoom = start × finger-distance ratio, clamped
  0.5..4, ViewZooming/ViewZoomed per step), double-tap opens the editor with the trial's
  EditStarting → CellDoubleClick order, and pen behaves exactly like the mouse (TASK 131).

Data binding (TASK 132, measured with `setDataSource`/`bindColumns`/tables both sides)

- A bound sheet's values are virtual like the trial's: `toJSON()` carries no `dataTable`
  for bound cells, `getUsedRange` answers null, header text resolves from the binding.
- `autoGenerateColumns` true/false/`reset` follow the measured model (an explicit `true`
  forces regeneration and flips the flag back; `false` keeps existing bindings; row count
  follows the data length whatever `reset` says).
- `bindColumns`/`bindColumn`: `visible:false` hides the column (width 0, size survives in
  JSON), string sizes are ignored, `formatter` materializes as the column style and
  resolves for every row, `cellType` is the row editor, `value` functions compute and
  show in `getDataItem`, nested paths read/write through.
- Dirty tracking matches: `getDirtyRows()` reports `{row, item, originalItem}` with the
  pre-batch snapshot, pending inserts stay out of the dirty list, `clearPendingChanges`
  honors the `ClearPendingChangeType` mask; row ops splice the bound array.
- Tables from data: virtual header labels (`Column1`…), header-cell writes rename columns
  (collision → `value+position`), `table.insertRows/deleteRows` splice records without
  touching sheet row ops, `table.getDirtyRows()` follows its record through splices.
- `sortRange` on sheet-bound data reorders the SOURCE records; over a data-bound table
  range it is a no-op that reports success (trial behaviour).
- `CellBindingSource` + `setBindingPath` bind only through explicit paths; a plain array
  answers nothing through cell binding, like the trial.
- Header-area reads answer the trial's values: row headers their row number (column 0
  only), column headers the letter or the bound column name; `setDataSource(obj)` throws
  the trial's `The data source is not supported!` message yet keeps the object.
- 50,000 bound rows stay fast: bind 3 ms vs 135 ms, 1,000 edits + `getDirtyRows`
  20 ms vs 559 ms against the official.

Mouse feedback on Windows (TASK 133)

- Fill-handle cursor zone −3..+1 px, `crosshair` like the trial; cell buttons keep the
  arrow and show the `#d3d3d3` hover fill; hyperlink and comment cells keep the arrow.
- Row/column resize now paints the trial's 1 px black dotted guide lines at both edges
  while dragging; floating objects get `move` over the body, 13 px edge handles with
  `ns-/ew-resize`, and a `crosshair` rotate handle 20 px above; the tab-strip splitter is
  a 32 px `col-resize` grip; hovered sheet tabs go bold like the trial; Designer chrome
  (ribbon, splitters, panel handles) carries the trial's `pointer`/`w-resize`/`ns-resize`.

Public API behaviour (TASK 134/137, 11 both-sides batteries)

- Writes outside the row/column count are dropped, negative/fractional coordinates read
  null without throwing, `getTag` of a cleared cell is null, an unset
  `getDataValidator` reads `undefined`.
- `addRows/deleteRows/addColumns/deleteColumns` shift names, conditional formats,
  validations and spans like the trial; RowChanging/ColumnChanging carry the trial's
  argument shapes; named styles and `getActualStyle` composition fixed.
- API `setActiveCell`/`setSelection`/`addSelection` fire NO public selection events
  (the formula bar/name box ignores API `setSelection` and follows API `setActiveCell`,
  exactly like the official Designer); `clearSelection` resets the active cell to (0,0)
  announcing `ActiveCellChanged`.
- Comment API event sequence fixed: `comments.add/set` → `CellChanged('comment')`,
  `comment.text()` → `CommentChanged('text')` (single source — the UI commit no longer
  double-fires), `comments.remove` → `CommentRemoved` then `CellChanged`, no
  `CommentRemoving`.

Designer ribbon commands (TASK 135, all 482 commands run on both sides)

- Undo/Redo dropdown items no longer fall through into the Function Arguments dialog;
  `loadSchema`/`clearBindingPath` stay silent like the official; dialog notices for
  unimplemented add-ins carry the official titles; gallery "General" and the quick date
  buttons report their checked state like the trial; the custom-sort launchers select
  below the header row (A2:C5) like the official.
- Every ribbon command now produces the documented workbook model; the remaining JSON
  diffs recorded in docs/STATUS.md are serialization-shape details, not behaviour.

Clipboard (TASK 136/136b, 51 both-sides probes, 0 diffs left)

- `copyTo`/`moveTo` semantics measured cell by cell: formula re-basing (relative,
  absolute, cross-sheet, `#REF!` when a shifted reference falls off the sheet), materialised
  styles for public copies vs raw style records for UI cuts, partial-span clipping,
  conditional-format/validation carry-over with shifted duplicates and priority bumps,
  copy over bound table cells writing style-only records.
- Excel interop byte-for-byte: the official's clipboard flavours (full HTML document with
  deduplicated `.sjs1` styles, `rowSpan/colSpan class=N`, displayed text through the
  formatter, `mso-data-placement` fillers) and an Excel-made fixture pasting identically.
- `ClipboardChanging/Changed/Pasting/Pasted` order, arguments and both cancel paths;
  `copyPasteHeaderOptions`, `allowCopyPasteExcelStyle`, `allowExtendPasteRange`, tiling a
  single copied cell over a multi-cell target; cut references follow to the target (Excel).

Keyboard in the grid on Windows (TASK 138, 151 both-sides cases)

- Navigation: Ctrl+arrows jump over hidden rows/columns and into/out of merges, Ctrl+End
  uses the used range, PageUp/PageDown count pages in VISIBLE rows, Tab/Enter cycle in
  the trial's wrap order, Ctrl+PageUp/PageDown fire no sheet-change pair.
- Selection: Ctrl+Shift+arrows stay silent answering only the active-cell pair,
  Ctrl+Shift+Home/End do announce, Shift/Ctrl+Space are silent, F8 extend mode, Ctrl+A
  cycles region → whole sheet (×3 inside a Table).
- Editing: typed values auto-format and cache the format (`1,234` → `#,##0`, culture-aware
  `1.234,5`), commits announce the trial's event sequence, Ctrl+D/Ctrl+R over formulas
  fire the trial's four events per target and copy the RESOLVED style, Alt+Enter newline,
  Ctrl+Enter fill-then-enter, F2/Escape flows.
- Formatting chords: Ctrl+B/I/U, the number-format keys `~ ! @ # $ % ^ &`, Ctrl+9/0 and
  Shift variants hide/unhide with the trial's selection move, Ctrl+1 (Mac), Ctrl+K,
  Shift+F2 blur-commit comment editor, Shift+F10 context menu.
- The sheet JSON materializes an opened sheet's `defaultDataNode` records like the trial.

Undo/redo (TASK 139)

- Undo/redo parity sweep against the trial — command records, batching and event order on
  the Windows grid; see docs/STATUS.md TASK 139 for the measured list.

### Final regression sweep (TASK 140, 2026-11-29 → 11-30)

Re-ran every both-sides battery from TASK 132–138 plus the real-app drop-in check on the
Windows pages; five behaviour differences introduced or left over were re-measured on the
official and fixed, each with its own test:

- Ctrl+D / Ctrl+R with a ONE-cell selection now fill from the cell above / to the left (the
  selection is the target, like Excel), and a fill REPLACES the target's formula instead of
  keeping it; the trial's single-cell fill also announces no events (`task140-ctrld`).
- A custom function that throws now yields `#VALUE!` in the cell instead of propagating out of
  the calculation flush (the trial: `=BOOM(1)` → `#VALUE!`).
- Conditional-format color-scale rules serialize `minValue`/`maxValue` only when they were
  assigned — the ribbon presets no longer write spurious `0`s into the JSON.
- `setDataSource(plainObject)` follows the trial's identity rule: the first bind stores the
  object and throws `The data source is not supported!`, re-binding the SAME object is a silent
  no-op whatever the binding path is, and an array/`null` bind drops the stored object again.
- Hiding rows at the top walks the sheet's serialized `topCellIndex` past the hidden band like
  the trial (unhiding never walks it back), and `Range.autoFormatter()` reads the cell's own
  style, as the trial's actual style carries no auto-formatter.
- `ClipboardPasting`/`ClipboardPasted` announce the raw clipboard text when the copied block is
  empty (a whole row/column of empty cells → `\r\n`, matching the trial).

### Performance and Firefox (TASK 141–142, 2026-11-30)

- Performance was re-measured against the TASK 119 large-workbook numbers and the official on the same
  machine. Three slow-downs introduced during this sweep were found and fixed: editing a cell that 5,000
  formulas depend on (441 → 188 ms; official 354 ms), Ctrl+C of a 10,000 × 20 block (33 s → 8.9 s; official
  23 s) and `.xlsx` export (up to 14 s → 8.5 s; official 9.7 s). Opening, wheel scrolling, sorting,
  filtering and paste are equal to or faster than the official (the JSON round trip too, after TASK 145).
- Every both-sides battery of TASK 132–139 was re-run in Firefox: all keys that match in Chromium match in
  Firefox too, after one Firefox-only fix (pasting Excel HTML from the clipboard).

### Ribbon commands, macOS and JSON speed (TASK 143–145, 2026-11-30)

- Designer ribbon: 481 of the 482 commands run on both sides now leave exactly the workbook the official leaves
  (343 before): every Home, Formulas, Data, View, Settings and Page Layout command, and 103 of 104 on Insert (TASK 144).
- macOS: the keyboard, clipboard and undo shortcuts and the mouse/trackpad gestures were re-measured with the official
  Mac behaviour (Cmd chords, Backspace as delete, Ctrl+click, trackpad pinch and horizontal scroll). Cmd+1 and Cmd+H do
  nothing, like the official (TASK 143).
- `toJSON` is now about 2x faster and `fromJSON` about 3x faster than the official on the large-workbook benchmark, with
  byte-identical output (TASK 145).

### Designer dialogs, icons and sorting (TASK 146–153, 2026-11-30 → 12-01)

- Designer dialogs: every option of every tab, the messages and the keyboard/position/drag behaviour
  checked against the trial in English and Italian (TASK 146, 148, 149); the dialog path and the API
  path now commit the same core values (TASK 149b).
- Context menus, status bar, name box, formula bar and side panels match the trial's items and
  states (TASK 147).
- Icons: every ribbon tab (TASK 150–151) and the drop-down menus, submenus and cell context menu
  (TASK 153) were reviewed at high DPI against the trial and redrawn where they were weak. All icons
  are our own vector geometry; letters and digits inside icons are set from the outlines of two
  open-licence fonts, converted to paths: Carlito (Copyright 2013 The Carlito Project Authors) and
  Liberation Serif (Copyright (c) 2010 Google Corporation, Copyright (c) 2012 Red Hat, Inc.), both
  under the SIL Open Font License 1.1.
- Sorting (user report): blank cells now always sort last in both directions, values order as in the
  trial (numbers and dates, errors, text case-insensitive, booleans; ties keep their order), and
  `sortRange`'s `sortInfo.index` / `RowFilter.sortColumn` take sheet columns like the trial, so ranges
  not starting at column A sort correctly from the ribbon, the Sort dialog, the filter menu and tables.

### What to expect when switching from the official

- Drop-in: same npm aliases, same `GC` namespace, same CSS file names, same JSON; files
  written by the official 19.2.5 open unchanged and round-trip (see the drop-in check).
- Deliberate deviations, all recorded in docs/STATUS.md: the in-place cell editor is a
  `TEXTAREA` (the trial's is a class-less contenteditable `div`) with identical observable
  behaviour; long-press on touch fires `TouchToolStripOpening` (the trial never does in
  Chromium); the trial's own inconsistencies in partial table rebinding and
  mutated-table JSON restore are not replicated; add-in dialogs we do not ship (cell-type
  settings galleries, sparkline per-type dialogs) stay silent no-ops.

## 0.1.0 — 2026-11-27

First release. Each package is a drop-in replacement for its matching reference package (same suffix) in
reference version 19.2.5 through npm aliases (see README), with the same public `GC` API,
export shapes and stylesheet file names. Release candidate 3 was tagged 2026-11-23
(`debb2e7`, squash of tasks F85–F100); RC4 closed the remaining gaps (tasks F101–F130,
docs/STATUS.md TASK 101–130).

### Since RC3 (2026-11-23 → 11-28)

Core

- The `NotImplemented` fallback list (`stubs.json`) is **empty**: the 266 stub entries that
  were still installed at RC3 were burned down in parts 3–5 (TASK 101: 70 entries,
  TASK 102: 94, TASK 105: 102) — Sparklines/Barcode/Shapes/Tables/
  FloatingObjects/Comments/Touch, Slicers/Gantt/FormulaPanel/CalcEngine/Charts/DataCharts/
  Pivot/DataRange/ContextMenu and the Workbook/Worksheet/CellRange/Style/Common/Commands/
  Report/GC.Data surface — each member
  verified by its own behavioural test (~1,800 new member tests in TASK 101/102/105). API coverage stays
  207/207 classes, 1796/1796 methods, 252/252 enums, 1369/1369 declarations (100%).
- Trial-mirroring behaviour fixes found by the member sweep (TASK 105): `Outlines` row-insertion
  level inheritance; `Filter.removeFilterItems` re-runs the filter and the overridable `onFilter`
  hook owns row hiding; `FormatterBase.formatString` answers the stored pattern; `ReportSheet`
  `renderMode` ignores values outside `RenderMode`; `CellRange.clear()` without a storage mask
  clears nothing (the trial has no `StorageType.all`); password protection stores its verifier
  in the sheet JSON only; `CustomThemeManagerBase` is generic over the theme type; `Commands.open*`
  run on any active cell and answer `true` with `canUndo:false`; `NameInfo.getExpression()`
  answers a `GC.Spread.CalcEngine.Expression` object; `getActualStyle` resolves theme tokens while
  the stored style keeps the raw token; `autoMerge(undefined)` is a no-op.
- Status-bar statistics formatted like the official (10 significant digits, float noise cleaned,
  Average divides by the numerical count) in the core and the Designer (TASK 103).
- Header selection details: Ctrl/Cmd+click adds/removes rows and columns, the trial's
  whole-row/column selection encoding, Shift+Arrow / Shift+Space / Ctrl+Space (TASK 103).
- Cells use a Calibri-metric sans face where Calibri is missing (macOS without Office, Linux)
  instead of a serif fallback; `General` date text is culture-driven (TASK 114: it `25/11/2026`).

Designer

- Ribbon icons redrawn as own SVG geometry where the user flagged them (Fill, Clear/eraser,
  collapsed Editing/Styles/Cells group icons, Fill Color bucket, Insert chart galleries,
  Camera, …) (TASK 104).
- MacBook user workflows, parts 1–6 (TASK 106–111): typing/editing cycles, keyboard clipboard via
  a focusable contenteditable sink (Cmd+C/V marquee, Escape), paste tiled over a larger multiple
  selection, fill handle double-click, header double-click auto-fit and drag-resize, navigation
  (Ctrl+End to the used range, whole-page PageUp/PageDown), formatting (Cmd+B/I/U, galleries,
  number formats, borders, merge variants, format painter check/lock semantics), sort & filter,
  Insert / Review / View tabs, sheet tabs, Page Layout, context menus, Format Cells tabs, Styles
  galleries, Editing group, View and Settings — all paired against the official trial.
- File/Data/Formulas workflows and the Italian UI (TASK 108): backstage New/Open/Save/Export/PDF,
  print-preview primitives, data-validation dropdown on the active cell, Stop/Warning/Information
  edit-alert modals, input-message hint, Remove Duplicates, Text to Columns wizard, Group/Ungroup
  on pre-selected rows/columns, Goal Seek.
- RC4 regression sweep (TASK 113): Format Table gallery height clamped to the host (internal
  scroll), Sort-dialog "My data has headers" guess re-derived from the current region, `.sjs`
  backstage Save/Open round trip verified on both sides.

IO

- Italian-user .xlsx fidelity (TASK 115): date-serial epoch fix for `d mmmm yyyy`/dd-MM-yyyy
  formats, decimal-comma format-slot parsing, `[$-0410]` locale tags ignored like the trial,
  built-in numFmt 40 `_` padding kept, `[Red]` section colour resolved through `getActualStyle`,
  data validation written back as one merged span (sqref off-by-one fixed), threaded comments
  read and written, hyperlink theme colour token, unique cfRule priorities, Excel `dxf`
  `<bgColor>` fills applied, iconSet `iconSetType`/`iconCriteria` restored on import,
  `charts.add()`-created charts now export their chart parts. Importing the same official file
  gives identical state on both engines, and the round trip official → ours → official is
  identical for all seven compared areas (formats, formulas, tables, both conditional-format
  sets, data validation, objects).
- Shared formulas (`si`/`sharedFormulas`) in a workbook JSON no longer fail the XLSX export
  (TASK 108).

Windows

- Display scaling (125/150/175 %, fractional device pixel ratios): cell backgrounds, gridlines,
  borders and the selection overlay snap to the device pixel grid, fixing pale/broken antialiased
  lines (TASK 112).
- Ctrl-chord parity measured on both sides: Ctrl+C/X/V, Ctrl+Z/Y, Ctrl+B/I/U/5, Ctrl+A,
  Ctrl+Home/End, Ctrl+arrows, Delete vs Backspace, F2, F4 reference toggle, Alt+Enter; Ctrl+D and
  Ctrl+R fill as ONE undo record and identical re-commits record nothing; Ctrl+1, Ctrl+K,
  Ctrl+Shift+Space, Ctrl+Shift+; and Ctrl+H are inert on Windows like the trial (Mac-only
  bindings kept).
- Clipboard with Excel for Windows: pasting Excel's HTML keeps exactly what the trial keeps
  (values with display formats, merges from spans, font colours, wrap/alignment) in one undo
  step; Ctrl+C now writes the Excel-shaped payload (`text/plain` tab-separated CRLF + `text/html`
  table with per-cell Calibri styles and `mso-data-placement` fillers) that round-trips through
  Excel in both directions.
- Mouse wheel/touchpad with Windows deltas: whole-row steps per event, Shift+wheel horizontal,
  Ctrl+wheel zoom 0.15 per event (TASK 112).

macOS

- MacBook keyboard semantics throughout the RC4 workflow sweeps (`?mac=1` paired runs): Cmd as
  the command modifier (chords with the other modifier ignored), Cmd+Shift+Z redo, Escape
  behaviour, Delete-key selection clearing, header Cmd+click, Mac-only Ctrl+Shift+; / Ctrl+H
  variants (TASK 106–112).
- Calibri-metric fallback (Carlito) for systems without Office.

Italian

- AltGr on Windows (TASK 114): `Ctrl+Alt` combos are never treated as chords — `@`/`€`/`#`/
  brackets type into cells (idle cells start the edit at keypress; editor keeps the browser
  insert), and Designer shell chords are `!altKey`-guarded. Dead keys/IME compose exactly one
  character into a fresh editor (no stray `´`).
- Decimal comma: typing and the numpad (`NumpadDecimal`) insert the culture separator (`3,5` →
  3.5; `1.234,5` → 1234.5); two-part dates `25/11` / `25-11` resolve to the current year;
  `12,5%` → 0.125.
- Italian formulas end to end: `=SOMMA(A1;A2)`, `=SE(A1>0;"sì";"no")` (case-insensitive, either
  separator) in cell, editor and formula bar; a paste regression was fixed where the localized
  text reached the calc engine and produced `#NAME?` — copy/paste now keeps the canonical store
  text and the dependency link.
- Italian Designer UI verified against the trial (TASK 108), Italian labels measured at startup
  keep the adaptive ribbon layout.

Charts, PivotTables and printing (TASK 116–117)

- Chart workflows checked as an Italian Windows user: chart elements (the Add Chart Element flyout
  follows the trial order), styles, Select Data, switch row/column, change type, move/resize,
  delete; chart number formats follow the cell formatter; Ctrl+C/X/V leave the cells alone while
  a chart or shape is selected.
- Italian-written number codes (`#.##0,00`) are read with the culture punctuation.
- PivotTable "Show Values As" survives a JSON round trip.
- Page setup (margins, scaling, centering, header/footer `&P &N &D &A` with accents, print titles,
  print area, headings, page breaks), print preview pages and PDF export with embedded fonts.

Performance (TASK 119)

- Measured on a 50,000 × 20 Italian workbook (5,000 formulas, table, conditional formats,
  filters), same harness on both sides (median of 3):

  | step                        | official  | ours                                  |
  | --------------------------- | --------- | ------------------------------------- |
  | open .xlsx → first paint    | 3.5 s     | 3.9 s (was 8.8 s)                     |
  | wheel 10,000 rows down / up | 38 / 44 s | 28 / 29 s (was 116 / 112 s)           |
  | sort 1 key                  | 6.1 s     | 1.8 s                                 |
  | recalc 5,000 formulas       | 281 ms    | 98 ms                                 |
  | copy / paste 10,000 × 20    | 24 / 26 s | 9 / 8 s                               |
  | export .xlsx                | 11.5 s    | faster than the official (was 16.7 s) |

- Fixes: batched wheel-scroll repaint, the xlsx export no longer re-walks every cell, import
  memoisations.
- No perf regressions in the RC4 sweeps (TASK 112/113/120 re-ran the paired gates and suites).

Fixes

- Insert/Delete Cells dialogs show the four options one per line in a titled group box,
  matching the trial (TASK 107).
- Sort dialog "My data has headers" default for lone-cell selections (TASK 112/113).
- Paste of a copied block over a larger multiple selection: tiling, formula rebasing per tile,
  selection preserved for context-menu Paste Options (TASK 106).
- Status-bar `Average: 153.33333333333334` float noise (TASK 103).
- DV sqref off-by-one (`J1:I5`) that made the trial reject our exported file (TASK 115).
- Final RC4 sweep (TASK 120, full designer and compare suites against the trial):
  - Ctrl+1 no longer opens Format Cells on Windows (the trial binds it on the Mac only, Cmd+1);
  - Ctrl+Shift+Arrow extends or shrinks a multi-cell selection like the trial instead of
    collapsing it to the anchor row;
  - Value Field Settings lists all 11 summary functions again.

### Added

- `@sheetsmith/spread-sheets` — framework-agnostic core: Workbook/Worksheet model with
  chunked sparse cell storage and Fenwick row/column prefix sums (1,000,000 x 16,384
  virtual sheets), canvas viewport renderer with rAF-coalesced dirty-region repaint,
  full interaction suite (selection, editing, autofill, drag, tabs, resize),
  Undo/redo command manager, named styles and the complete CellRange API,
  the SSF-backed number-format engine, a formula engine with an interval-indexed
  dependency graph and 494 built-in functions (incremental recalculation, dynamic
  arrays, iterative calculation), tables with the 60 built-in themes, sorting and
  filtering, conditional formatting (all 20 icon sets, data bars, colour scales),
  data validation, 17 cell types, comments (legacy + threaded API), hyperlinks,
  outlines, shapes, 24 sparkline types, barcodes (scanner-verified EAN/UPC/Data
  Matrix/QR/…), charts (12 standard families + DataCharts, trial-exact chartSpace
  serialization), pivot tables with panel/slicer/timeline integration, GC.Data
  TableView (partial), print/PDF (`Workbook.savePDF` with embedded TrueType subsets,
  partial), and ESM/CJS/UMD builds plus `styles/<file-prefix>.sheets.css` and the seven
  official theme file names (our own CSS).
- `@sheetsmith/spread-sheets-react` — `<SpreadSheets>`, `<Worksheet>`, `<Column>` with
  the official wrapper props; React hosts the canvas only.
- `@sheetsmith/spread-sheets-io` — optional IO plugin: XLSX/CSV/SSJSON client-side
  import/export (independent OOXML reader/writer, cross-verified against the trial),
  password-protected XLSX basics. SJS `open`/`save` and encrypted OOXML report an
  explicit unsupported callback.
- `@sheetsmith/spread-sheets-designer` — the Designer component: ribbon (Home/Insert/
  Page Layout/Formulas/Data/Review/View/File + contextual tabs), formula bar, status
  bar, property/outline/format panels, galleries, dialogs (Format Cells, Data
  Validation, Sort, Find & Replace, comments…), context menus, clipboard paste modes,
  config/command/template customization (`DefaultConfig`, `CommandNames`,
  `TemplateNames`, `findControl`), three theme CSS files.
- `@sheetsmith/spread-sheets-designer-react` — `<Designer>` React wrapper with the
  official props.
- `@sheetsmith/spread-sheets-designer-resources-en` — English UI resources.
- Tooling: `pnpm coverage:api` (API-surface report against the official declarations:
  207/207 classes, 1796/1796 methods, 252/252 enums, 1369/1369 declarations),
  `pnpm dropin:check` (installs packed tarballs under the reference aliases and runs
  five sample apps), `apps/compare` + `apps/designer-compare` black-box pixel/behaviour
  gates against the official trial, the 1373-case formula oracle.

Windows, Italian and real-app QA (TASK 121–130)

- Keyboard-only use of every Designer dialog and menu, as on the Windows trial: initial focus, Enter = default button,
  Escape = cancel, arrows in lists/radios/combos, context menus from the keyboard, visible focus rings (TASK 121).
- Italian Designer UI complete: 207 new resource keys (192 translated with Excel-Italia wording), long Italian captions
  fit their ribbon buttons, two dialog titles that rendered empty fixed (TASK 122).
- Windows laptops at 125 % / 150 % scaling: header resize grab zone, wrapped-text fit, crisp selection frame and fill
  handle (TASK 123).
- Formula functions: every registered function compared with the trial (3,647 cases); 475 of 486 differences fixed, 38
  missing functions added, 669 parity tests including the Italian function names (TASK 124/126).
- Firefox: wheel scrolling and Ctrl+wheel zoom like the trial in Firefox; ragged separators (`12,5` in en-US,
  `1.234,5`) stay text like Excel; copied text ends with CRLF like Excel (TASK 125).
- React wrapper in real apps: `zoom` prop clamped instead of throwing, reads after `destroy()` answer like the reference,
  host div class `container`, no SelectionChanged when clicking the already-selected cell (TASK 127).
- Italian CSV: `;` separator, decimal comma, `dd/mm/yyyy` dates, BOM, byte-identical export; Designer File menu Save File
  dialog and file names like the trial (TASK 128).
- Long sessions: the Designer no longer leaks its handlers on the global event bus after `destroy()`; image, font-metric,
  picture, PDF-font and chart-format caches are bounded (TASK 129).
- Screen readers (NVDA / Narrator): `enableAccessibility` announcements ("cell B2 has value 120, …", altText templates),
  ARIA roles of ribbon, name box, formula bar and dialogs like the trial (TASK 130).

### Known gaps in 0.1.0

- The `stubs.json` fallback list is empty since RC4 (TASK 105): every declared member has real
  code. Members that still throw/warn `NotImplemented` do so only for documented unsupported
  argument forms (remote `GC.Data` transport, exotic OOXML encryption, some `toJSON` options,
  …); they are listed in `docs/API_COVERAGE.md` and docs/STATUS.md.
- IO: no SJS protocol, no encrypted-OOXML interoperability, partial theme/advanced-feature
  mapping (docs/STATUS.md, M7a).
- Designer paired visual gates are green at DPR-1; 21 adaptive DPR-2 ribbon variants keep a
  documented sub-2% glyph-coverage-WEIGHT residual that A/B evidence shows is not reachable
  from our code (docs/STATUS.md, TASK 57, `.probe/t57/dpr2-evidence.md`).
- Print preview UI, GC.Data advanced filters/window formulas, TableSheet/Gantt/ReportSheet
  remain partial; see docs/STATUS.md per module.
- Designer ribbon: one of the 482 commands run on both sides (on the Insert tab) still leaves a workbook that
  differs from the official in a detail (docs/STATUS.md, TASK 144).

### Clean-room

Implemented from the official public type declarations and public documentation only; the
official trial was used exclusively as a black-box reference. No official implementation or
stylesheet content was read or copied, and all icons/glyphs are original vector drawings.
