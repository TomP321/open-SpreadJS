import type { Worksheet } from '../worksheet.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import { optionDifferences, styleToJSON, type JsonRecord } from '../serialization.ts';
import worksheetDefaults from '../worksheet-defaults.json';
import { designerSerializationMode } from '../serialization-mode.ts';

export function optionsToJSON(sheet: Worksheet, result: JsonRecord, options: SerializationOptions): void {
    Object.assign(result, optionDifferences(sheet.options, worksheetDefaults));
    // The password verifier serialises inside `protectionOptions` (trial probe:
    // `{ algorithmName: 'SHA-512', hashValue, saltValue, spinCount }`) while the
    // live options keep only user-configured keys.
    // protectionOptions is a dictionary in the serialized options record.
    if (sheet._passwordVerifier)
      result.protectionOptions = { ...(result.protectionOptions as JsonRecord | undefined), ...sheet._passwordVerifier };
    if (!options.ignoreStyle && sheet.namedStyles.size)
      result.namedStyles = sheet.getNamedStyles().map((style) => styleToJSON(style));
    const defaults = optionDifferences(sheet.dimensions, {
      rowHeight: 20,
      colWidth: 62,
      colHeaderRowHeight: 20,
      rowHeaderColWidth: 40,
    });
    // TASK 146 battery (row-col/defaultRowHeight, official probe): once ANY dimension default is
    // customized the trial serialises the whole defaults object — the untouched values included —
    // plus its `_isExcelDefaultColumnWidth` marker.
    if (Object.keys(defaults).length) {
      // The compatibility marker is stored dynamically on the Worksheet instance.
      result.defaults = {
        _isExcelDefaultColumnWidth: (sheet as { _isExcelDefaultColumnWidth?: boolean })._isExcelDefaultColumnWidth === true,
        colHeaderRowHeight: sheet.dimensions.colHeaderRowHeight,
        colWidth: sheet.dimensions.colWidth,
        rowHeaderColWidth: sheet.dimensions.rowHeaderColWidth,
        rowHeight: sheet.dimensions.rowHeight,
      };
    }
    // Designer-build parity (TASK 75): the Designer core always serialises print
    // settings with the default paper size; the plain build stays lazy.
    if (sheet._printInfo !== undefined || sheet._printInfoJSON !== undefined || designerSerializationMode())
      result.printInfo = sheet.printInfo()._toJSON();
    const backgroundImage = sheet._backgroundImageJSON();
    if (backgroundImage) result.backgroundImage = backgroundImage;
    else if (designerSerializationMode()) result.backgroundImage = null;
    /* TASK 144 (battery `insertSheet` + every key's whole-blob capture): the Designer-build
     * trial serialises `backgroundImage: null` for EVERY sheet (the member exists from the
     * first `toJSON()`), and the `null` shows up on freshly inserted sheets too. */
    // Trial (TASK 75 sweep): only the sheet option `printLineVisible` persists (through
    // the options diff above); the runtime `isPrintLineVisible()` toggle (the ribbon
    // command) is view-only and must not appear in the JSON.
    if (sheet.sortStateValue) result.sortState = { ...sheet.sortStateValue };
}
