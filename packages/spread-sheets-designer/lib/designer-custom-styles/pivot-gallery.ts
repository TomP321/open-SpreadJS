import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotThemeDraft, pivotThemeManager } from './pivot-style-model.ts';
import { showNewPivotTableStyleDialog } from './pivot-style.ts';
import { defaultThemeWorkbook } from '../core-internals.ts';

/** Duplicate... of the gallery context menu. Trial (measured): opens the style
 *  editor (same dialog as Modify) pre-filled with the source theme clone and a
 *  generated name; OK registers the copy as a custom style. */
export function duplicatePivotTheme(
  designer: Designer,
  name: string,
  builtIn = false,
): void {
  const draft = pivotThemeDraft(designer, name, builtIn);
  const manager = pivotThemeManager(designer);
  let index = 1;
  let next = `${name} ${index}`;
  while (manager.get?.(next)) {
    index += 1;
    next = `${name} ${index}`;
  }
  showNewPivotTableStyleDialog(designer, {
    ...draft,
    name: next,
    original: undefined,
  });
}

/** Delete of the gallery context menu. */
export function deletePivotTheme(designer: Designer, name: string): void {
  const manager = pivotThemeManager(designer);
  manager.remove?.(name);
  const workbook = defaultThemeWorkbook(designer.getWorkbook());
  if (
    String(
      workbook.defaultPivotTableTheme?.()?.name?.() ?? '',
    ).toLowerCase() === name.toLowerCase()
  )
    workbook.defaultPivotTableTheme?.(null);
  designer.invalidate();
}

/** Set As Default of the gallery context menu (the trial stores the name, lower case). */
export function setDefaultPivotTheme(designer: Designer, name: string): void {
  defaultThemeWorkbook(designer.getWorkbook()).defaultPivotTableTheme?.(
    name.toLowerCase(),
  );
  designer.invalidate();
}
