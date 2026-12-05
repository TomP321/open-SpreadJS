# [Unreleased] — docsC track

### Changed

- Core: localize the Pivot enum, CalcEngine and custom function, report, named cell template and scenario JSDoc in Italian, including the documented limitations in the published ESM/CJS types. Before/after: `GC.Spread.Sheets.CalcEngine.evaluateFormulaAsync(sheet, 'SUM(A1:A2)')` → the same API with Italian usage guidance. No signature, behavior or migration change.
- Core: localize print, PDF font and classic/formula sparkline JSDoc in Italian, including the documented limitations in the published ESM/CJS types. Before/after: `sheet.printInfo().fitPagesWide(1)` and `sheet.setSparkline(3, 0, range, 0, 0)` → the same APIs with Italian usage guidance. No signature, behavior or migration change.
- Core: localize DataCharts and GanttSheet JSDoc in Italian, including the documented rendering, binding and scheduling limitations in the published ESM/CJS types. Before/after: `sheet.dataCharts.add('Sales', 0, 0, 300, 180, DataCharts.DataChartType.bar)` and `new GC.Spread.Sheets.GanttSheet.Project('Release')` → the same APIs with Italian usage guidance. No signature, behavior or migration change.
