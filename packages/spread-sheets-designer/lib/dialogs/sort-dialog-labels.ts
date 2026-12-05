import { T } from './t.ts';
import { uiKey, resolveText } from '../resolve.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';

/* TASK 122: Sort combo display text follows the loaded language package; the raw
 * option strings stay the internal data values (they feed the sort engine). */
const SORT_LABEL_KEYS: Record<string, string> = {
  Values: 'values',
  'Cell Color': 'cellColor',
  'Font Color': 'fontColor',
  'A to Z': 'aToZ',
  'Z to A': 'zToA',
  'On Top': 'onTop',
  'On Bottom': 'onBottom',
};
export const sortOption = (text: string): { text: string; value: string } => ({
  text: T(SORT_LABEL_KEYS[text] ?? uiKey(text), text),
  value: text,
});

/* TASK 122: display-only localization of the generated column captions ("Column A"/"ColumnA")
 * of the Sort and Remove Duplicates dialogs; header values are data and stay untouched. */
export function columnLabelDisplay(
  designer: Designer,
  label: string,
  tree: 'columnLabelsSpaced' | 'columnLabelsCompact',
): string {
  return (
    resolveText(`\${res.${tree}.${uiKey(label)}}`, designer.resources) || label
  );
}
