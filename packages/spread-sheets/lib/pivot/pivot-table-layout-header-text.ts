import type { ColLeaf, PivotLabel } from './pivot-table-layout-types.ts';
import type { PivotFieldModel } from './engine.ts';
import {
  COLUMN_LABELS_CAPTION,
  GRAND_TOTAL_CAPTION,
} from './pivot-table-defaults.ts';
export function layoutHeaderText(
  leaves: ColLeaf[],
  colFields: PivotFieldModel[],
  valueFields: PivotFieldModel[],
  valuesOuter: boolean,
  headerRows: number,
  showValuesRow: boolean,
  levelRowBase: number,
  label: PivotLabel,
): string[][] {
  const headerText: string[][] = [];
  for (let r = 0; r < headerRows; r++)
    headerText.push(new Array<string>(leaves.length).fill(''));
  const groupOf = new Map<PivotFieldModel, number>();
  (valuesOuter ? valueFields : [valueFields[0]!]).forEach((value, index) =>
    groupOf.set(value, index),
  );
  const captioned = new Set<string>();
  leaves.forEach((leaf, index) => {
    const caption = leaf.value.displayName;
    if (colFields.length === 0) {
      headerText[0]![index] = caption;
      return;
    }
    if (showValuesRow) {
      if (leaf.kind === 'grand')
        headerText[1]![index] = valuesOuter
          ? ` Total ${caption}`
          : GRAND_TOTAL_CAPTION;
      else if (leaf.groupStart) headerText[1]![index] = caption;
    }
    for (let level = 0; level < colFields.length; level++) {
      const row = levelRowBase + level;
      if (leaf.kind === 'item') {
        // Like the trial (merged header cells), each caption is written once,
        // in the first column of its group.
        const key = `${groupOf.get(leaf.value)}\u0000${level}\u0000${leaf.path.slice(0, level + 1).join('\u0001')}`;
        if (!captioned.has(key)) {
          captioned.add(key);
          headerText[row]![index] = label(colFields[level], leaf.path[level]);
        }
      } else if (leaf.kind === 'subtotal') {
        if (level === leaf.level)
          headerText[row]![index] =
            `${label(colFields[level], leaf.path[level])} Total`;
      } else if (!showValuesRow && level === 0)
        headerText[row]![index] = GRAND_TOTAL_CAPTION;
    }
  });
  if (colFields.length && leaves.length)
    headerText[0]![0] = COLUMN_LABELS_CAPTION;
  return headerText;
}
