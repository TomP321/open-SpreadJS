# [Unreleased] — docsB track

### Changed

- Core: localize the shape and image-layout enums, search, fill, auto-merge, DOM controls and touch command JSDoc in Italian, preserving examples and documented implementation limits. Before/after: `sheet.search(new GC.Spread.Sheets.Search.SearchCondition())` → the same API with Italian usage guidance in the IDE. No signature, behavior or migration change.
- Core: localize slicer controls, models and styles, GC.Data and TableSheet JSDoc in Italian, retaining examples, constraints and implementation limits. Before/after: `workbook.dataManager().addTable('sales', { data: [{ amount: 10 }] }).addView('detail')` → the same API with Italian usage guidance in the IDE. No signature, behavior or migration change.
- Core: localize the pivot report, manager, saved view, field panel, theme and pivot slicer JSDoc in Italian, preserving examples, constraints and documented implementation limits. Before/after: `sheet.pivotTables.add('Summary', 'Data!A1:C10', 0, 0)` → the same API with Italian usage guidance in the IDE. No signature, behavior or migration change.
