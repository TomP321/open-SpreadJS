import type { PivotTable } from './types.ts';

/** Calculated fields as the trial lists them: `getCalcFields()` answers the display name. */
export function calcFieldEntries(
  pivot: PivotTable,
): { name: string; formula: string }[] {
  return pivot.getCalcFields().map((field) => ({
    name: String(field.fieldName),
    formula: String(field.formula ?? ''),
  }));
}

/** Source fields (Insert Calculated Field's Fields list — measured: source names). */
export function sourceFieldNames(pivot: PivotTable): string[] {
  return pivot.getSourceFields().map((field) => String(field.name));
}

/** Pivot fields (Insert Calculated Item's Fields list — measured: display names). */
export function pivotFieldNames(pivot: PivotTable): string[] {
  return pivot.getFieldsByArea().map((field) => String(field.fieldName));
}

/** The items of one pivot field (Insert Calculated Item's Items list). */
export function pivotItemNames(pivot: PivotTable, fieldName: string): string[] {
  try {
    const items = pivot.getItemsByField(fieldName);
    return Array.isArray(items) ? items.map((item) => String(item)) : [];
  } catch {
    return [];
  }
}
