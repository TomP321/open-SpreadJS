/**
 * SSJSON serialization for `Worksheet`: the bodies of
 * `Worksheet.toJSON()` / `Worksheet.fromJSON()`, moved out of
 * `worksheet.ts` unchanged (`this` renamed to the `sheet` parameter).
 */
import type { Worksheet } from './worksheet.ts';
import type { SerializationOptions } from './sheet-common.ts';
import { object, serializeValueShared, type JsonRecord } from './serialization.ts';
import { sheetHeaderToJSON } from './sheet-serialization/sheet-header.ts';
import { areasToJSON } from './sheet-serialization/areas-to-json.ts';
import { axesToJSON } from './sheet-serialization/axes-to-json.ts';
import { rangesToJSON } from './sheet-serialization/ranges-to-json.ts';
import { featuresToJSON } from './sheet-serialization/features-to-json.ts';
import { optionsToJSON } from './sheet-serialization/options-to-json.ts';
import { resetForLoad } from './sheet-serialization/reset-for-load.ts';
import { areasFromJSON } from './sheet-serialization/areas-from-json.ts';
import { axesFromJSON } from './sheet-serialization/axes-from-json.ts';
import { rangesFromJSON } from './sheet-serialization/ranges-from-json.ts';
import { featuresFromJSON } from './sheet-serialization/features-from-json.ts';
import { extraJSONFromJSON } from './sheet-serialization/extra-json.ts';
export { ownedSheetJSON } from './sheet-serialization/owned-sheet-json.ts';

export function worksheetToJSON(sheet: Worksheet, options: SerializationOptions = {}): JsonRecord {
    const result = sheetHeaderToJSON(sheet);
    // TASK 119: cell tables are built already serialised; the final tree pass stops at them.
    const doneTables = new Set<object>();
    const sharedFormulas = areasToJSON(sheet, result, options, doneTables);
    axesToJSON(sheet, result);
    rangesToJSON(sheet, result);
    featuresToJSON(sheet, result, doneTables);
    optionsToJSON(sheet, result, options);
    if (sharedFormulas) result.sharedFormulas = sharedFormulas;
    // TASK 119: `doneTables` lets `workbook.toJSON`'s own tree pass stop at the cell tables
    // instead of walking a sheet's whole 1M-node table a second time.
    // The shared walker preserves the object root of the sheet record.
    return serializeValueShared(serializeValueShared(result, doneTables), doneTables) as JsonRecord;
}

export function worksheetFromJSON(sheet: Worksheet, settings: object): void {
    const json = object(settings);
    resetForLoad(sheet, json);
    areasFromJSON(sheet, json);
    axesFromJSON(sheet, json);
    rangesFromJSON(sheet, json);
    featuresFromJSON(sheet, json);
    extraJSONFromJSON(sheet, json);
    sheet.invalidateLayout();
}
