/** Geometry paths `getFormula`/`setFormula` accept; every other path is ignored (trial behaviour). */
export const SHAPE_FORMULA_PATHS = new Set(['x', 'y', 'width', 'height']);

export type GeomKey = 'x' | 'y' | 'width' | 'height';

export const GEOM_KEYS: GeomKey[] = ['x', 'y', 'width', 'height'];

/** Cell references inside a shape formula carry the owning sheet name, the way the trial stores them. */
export function qualifyShapeFormula(
  formula: string,
  sheetName: string,
): string {
  return formula.replace(
    /\$?[A-Za-z]{1,3}\$?\d+/g,
    (match: string, offset: number) => {
      const before = offset > 0 ? formula.charAt(offset - 1) : '';
      if (before && /[A-Za-z0-9_!$:]/.test(before)) return match;
      return `${sheetName}!${match}`;
    },
  );
}
