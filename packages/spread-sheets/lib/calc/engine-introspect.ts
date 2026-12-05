/**
 * Formula introspection over the dependency graph: the ranges a formula reads
 * (`Worksheet.getPrecedents`), the formula cells that read one cell
 * (`Worksheet.getDependents`), the stored formula text
 * (`Worksheet.getFormulaInformation`) and the cells caught in a calculation
 * cycle (`Workbook.getCircularReference`).
 *
 * The returned records match the shape and order the official 19.2.5 trial
 * answers with the same public calls (see docs/STATUS.md, task 38 item 4).
 */

export type { CellsInfo, FormulaInfo } from './introspect-types.ts';
export {
  formulaCellAt,
  formulaInformationOf,
  circularReferences,
} from './introspect-cell.ts';
export { precedentsOf } from './introspect-precedents.ts';
export { dependentsOfCell } from './introspect-dependents.ts';
