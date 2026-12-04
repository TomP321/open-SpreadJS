import type { Worksheet } from '../worksheet.ts';
import { object, recordStyleInterner, styleFromJSON, type JsonRecord } from '../serialization.ts';
import { sharedGroupsFromJSON } from './shared-groups.ts';
import { cellsFromJSON } from './cells-from-json.ts';
import { areaStylesFromJSON } from './area-styles-from-json.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function areasFromJSON(sheet: Worksheet, json: JsonRecord): void {
    const sharedGroups = sharedGroupsFromJSON(json);
    // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
    for (const [area, key] of [
      [VIEW, 'data'],
      [SheetArea.rowHeader, 'rowHeaderData'],
      [SheetArea.colHeader, 'colHeaderData'],
    ] as const) {
      const raw = object(json[key]),
        data = sheet.area(area);
      const styleInstanceCache = new WeakMap<object, ReturnType<typeof styleFromJSON>>();
      /* TASK 145: a tree that went through JSON.parse (the normal save→server→load round trip)
       * has one style record OBJECT per cell even when the contents are a handful of variants —
       * the identity WeakMap above misses every one of them and `styleFromJSON` ran ~1M times per
       * big load (profile: styleFromJSON + the Style prototype stub setters ≈ half the load time).
       * `styleFromRecord` keys the materialised Style by a CONTENT fingerprint (numeric hash +
       * canonical slot vector, same scheme the save-side style interner uses): equal records share
       * one instance. Sharing is invisible — every in-model style mutation goes through
       * copy-on-write (`_setStyleProperty` clones first), exactly like the per-record sharing this
       * loop already did since TASK 119. Identity hits stay free (toJSON's own shared records). */
      const styleFromRecord = recordStyleInterner(styleInstanceCache);
      cellsFromJSON(data, raw, styleFromRecord, sharedGroups);
      areaStylesFromJSON(sheet, data, raw, styleFromRecord);
    }
}
