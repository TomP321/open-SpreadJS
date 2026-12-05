import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView, pivotTableThemes } from '../core-internals.ts';
import type { PivotStyleDraft } from './drafts.ts';
import type { TableElementStyle } from '../dialogs/TableStyleDialogs.tsx';
import {
  PIVOT_STYLE_ELEMENTS,
  tableElementStyleFromJSON,
} from '../dialogs/TableStyleDialogs.tsx';

export const nextPivotThemeName = (designer: Designer): string => {
  const manager = pivotThemeManager(designer);
  let index = 1;
  while (manager.get?.(`New Pivot Table Style ${index}`)) index++;
  return `New Pivot Table Style ${index}`;
};

export function pivotThemeManager(designer: Designer): {
  add?: (v: unknown) => unknown;
  get?: (n: string) => unknown;
  remove?: (n: string) => void;
  update?: (oldName: string, theme: unknown) => void;
  all?: () => { name: () => string }[];
} {
  // The add-on's custom theme registry is not typed on the workbook contract.
  return recordView(designer.getWorkbook())
    .customPivotTableThemes as ReturnType<typeof pivotThemeManager>;
}

/** Draft styles/sizes read back from an existing theme (the Modify / Duplicate flow). */
export function pivotThemeDraft(
  designer: Designer,
  name: string,
  builtIn = false,
): PivotStyleDraft {
  const theme = builtIn
    ? pivotTableThemes(designer.gc)[name.toLowerCase()]
    : pivotThemeManager(designer).get?.(name);
  const styles: Record<string, TableElementStyle> = {};
  const sizes: Record<string, number> = {};
  // The runtime custom theme has the same optional serialization method as a built-in theme.
  const json = recordView(
    (theme as { toJSON?: () => unknown } | undefined)?.toJSON?.() ?? {},
  );
  for (const element of PIVOT_STYLE_ELEMENTS)
    if (json[element.key])
      styles[element.key] = tableElementStyleFromJSON(json[element.key]);
  for (const key of ['firstColumnStripSize', 'firstRowStripSize'])
    if (json[key] !== undefined) sizes[key] = Number(json[key]);
  return { name, element: 0, styles, sizes, original: name };
}
