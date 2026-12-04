/**
 * Serialization-mode switch (TASK 75).
 *
 * The reference product ships two builds of the same core: the plain reference component
 * bundle and the one embedded in the Designer. The Designer build serialises
 * more eagerly — every sheet writes its default `printInfo`, the workbook
 * always writes `pivotCaches`, equal relative formula patterns coalesce into
 * `sharedFormulas`, and a loaded sheet materialises `allowCellOverflow:
 * false`. The plain build omits all of that (see
 * `test/fixtures/official-*.json`). Our single core reproduces the Designer
 * build's behaviour only while the Designer package is installed.
 */
let designerMode = false;

/** @internal Called by `installDesigner` (hidden `Spread.Sheets._setDesignerSerialization` hook). */
export function setDesignerSerializationMode(on: boolean): void {
  designerMode = on;
}

/**
 * Read the module-wide serialization mode; loading the Designer can enable additional JSON fields.
 * @returns Whether Designer-specific eager serialization is currently enabled.
 */
export function designerSerializationMode(): boolean {
  return designerMode;
}
