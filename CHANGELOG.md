# Changelog

All notable changes to the OpenSheets packages. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.1.0 — 2026-11-27

First release. Each package is a drop-in replacement for its `@mescius/spread-sheets*`
19.2.5 counterpart through npm aliases (see README), with the same public `GC` API,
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

  | step | official | ours |
  |---|---|---|
  | open .xlsx → first paint | 3.5 s | 3.9 s (was 8.8 s) |
  | wheel 10,000 rows down / up | 38 / 44 s | 28 / 29 s (was 116 / 112 s) |
  | sort 1 key | 6.1 s | 1.8 s |
  | recalc 5,000 formulas | 281 ms | 98 ms |
  | copy / paste 10,000 × 20 | 24 / 26 s | 9 / 8 s |
  | export .xlsx | 11.5 s | faster than the official (was 16.7 s) |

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

- `@opensheets/spread-sheets` — framework-agnostic core: Workbook/Worksheet model with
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
  partial), and ESM/CJS/UMD builds plus `styles/gc.spread.sheets.css` and the seven
  official theme file names (our own CSS).
- `@opensheets/spread-sheets-react` — `<SpreadSheets>`, `<Worksheet>`, `<Column>` with
  the official wrapper props; React hosts the canvas only.
- `@opensheets/spread-sheets-io` — optional IO plugin: XLSX/CSV/SSJSON client-side
  import/export (independent OOXML reader/writer, cross-verified against the trial),
  password-protected XLSX basics. SJS `open`/`save` and encrypted OOXML report an
  explicit unsupported callback.
- `@opensheets/spread-sheets-designer` — the Designer component: ribbon (Home/Insert/
  Page Layout/Formulas/Data/Review/View/File + contextual tabs), formula bar, status
  bar, property/outline/format panels, galleries, dialogs (Format Cells, Data
  Validation, Sort, Find & Replace, comments…), context menus, clipboard paste modes,
  config/command/template customization (`DefaultConfig`, `CommandNames`,
  `TemplateNames`, `findControl`), three theme CSS files.
- `@opensheets/spread-sheets-designer-react` — `<Designer>` React wrapper with the
  official props.
- `@opensheets/spread-sheets-designer-resources-en` — English UI resources.
- Tooling: `pnpm coverage:api` (API-surface report against the official declarations:
  207/207 classes, 1796/1796 methods, 252/252 enums, 1369/1369 declarations),
  `pnpm dropin:check` (installs packed tarballs under the `@mescius` aliases and runs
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

### Clean-room

Implemented from the official public type declarations and public documentation only; the
official trial was used exclusively as a black-box reference. No official implementation or
stylesheet content was read or copied, and all icons/glyphs are original vector drawings.
