import { findSheetControl } from './features/controls.ts';
import { PRINT_PREVIEW_HOOK, printPreviewApi } from './print-doc.ts';
import { ScenarioPanel } from './features/scenario-panel.ts';
import {
  PaperSize,
  PrintInfo,
  SheetPageInfo,
  WorkbookPaginator,
  WorksheetPaginator,
} from './print.ts';
import {
  ColorScheme,
  Theme,
  ThemeColors,
  ThemeFont,
  ThemeFonts,
  Themes,
} from './themes.ts';
import { GC as Enums } from './generated/enums.ts';
import { PivotTableManager } from './pivot/index.ts';
import { ScenarioManager } from './features/scenarios.ts';
import { DataRange, DataRangeManager } from './features/data-ranges.ts';
import { OutlineColumn } from './features/outline-column.ts';
import {
  CustomDocPropsManager,
  CustomThemeManagerBase,
  SheetTabStyleManager,
} from './features/workbook-managers.ts';
import { Outline, OutlineInfo } from './features/outlines.ts';
import { SearchCondition, SearchResult } from './search.ts';
import { PDFFontsManager } from './pdf/fonts-manager.ts';

export function sheetTools() {
  return {
    Outlines: { ...Enums.Spread.Sheets.Outlines, Outline, OutlineInfo },
    Scenarios: { ScenarioManager, ScenarioPanel },
    DataRange: { DataRange, DataRangeManager },
    OutlineColumn: { OutlineColumn },
    Search: { ...Enums.Spread.Sheets.Search, SearchCondition, SearchResult },
    PDF: { PDFFontsManager },
    Print: {
      ...Enums.Spread.Sheets.Print,
      PaperSize,
      PrintInfo,
      SheetPageInfo,
      WorksheetPaginator,
      WorkbookPaginator,
      [PRINT_PREVIEW_HOOK]: printPreviewApi,
    },
    Theme,
    ThemeColors,
    ThemeFonts,
    Themes,
    ThemeFont,
    ColorScheme,
    CustomThemeManagerBase,
    CustomDocPropsManager,
    SheetTabStyleManager,
    PivotTableManager,
    LicenseKey: '',
    // Core namespace functions (TASK 46, probes core46p..core46s).
    findControl: findSheetControl,
    // The trial resolves the type string against a small set of known cell-type names and
    // hands back the live global (probe core46r: 'Text' -> the DOM Text interface, 'Image'
    // and 'Lock' -> the trial page's globals for those legacy classes; every other name,
    // including case variants like 'text' or 'button', answers undefined).
    /**
     * Cerca esclusivamente i nomi globali legacy esatti Text, Image o Lock.
     * @param {string} typeString - Nome sensibile alle maiuscole e minuscole.
     * @returns {unknown} - Il globale dell’ambiente host se è una funzione, altrimenti undefined. Non risolve classi di tipi di cella o percorsi arbitrari.
     */
    getTypeFromString: (typeString: string): unknown => {
      if (
        typeof typeString !== 'string' ||
        !(
          typeString === 'Text' ||
          typeString === 'Image' ||
          typeString === 'Lock'
        )
      )
        return undefined;
      // The allowed legacy global names are not all declared on the host global type.
      const globalThis_ = globalThis as Record<string, unknown>;
      const value = globalThis_[typeString];
      return typeof value === 'function' ? value : undefined;
    },
    productInfo: { name: 'Sheetsmith', version: '0.1.1' },
  };
}
