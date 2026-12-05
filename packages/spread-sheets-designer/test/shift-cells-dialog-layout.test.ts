/* User bug 2026-11-24 (MacBook): Home > Cells > Delete > Delete Cells... showed the four radio buttons glued in two rows
 * ("Shift cells left○Shift cells up"). The official dialog frames them in a group box titled like the dialog, one per line. */
import { describe, expect, it } from 'vitest';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';

type Node = {
  type?: string;
  text?: string;
  className?: string;
  value?: string;
  children?: Node[];
};

describe('Insert / Delete cells dialog layout', () => {
  for (const [name, kind, values] of [
    ['deleteCellsDialogTemplate', 'delete', ['left', 'up', 'row', 'column']],
    ['insertCellsDialogTemplate', 'insert', ['right', 'down', 'row', 'column']],
  ] as const) {
    it(`${name}: the four options sit in one titled group box`, () => {
      const template = extraTemplates.find(
        (entry) => entry.templateName === name,
      ) as unknown as { content: Node[] };
      const group = template.content.find((node) => node.type === 'GroupBox');
      expect(group?.className).toBe('gc-shift-cells-group');
      expect(group?.text).toBe(`\${res.dialogs.${kind}}`);
      expect(
        group?.children?.map((child) => [child.type, child.value]),
      ).toEqual(values.map((value) => ['Radio', value]));
      // no loose radio is left outside the box (that is what wrapped two per row)
      expect(template.content.filter((node) => node.type === 'Radio')).toEqual(
        [],
      );
    });
  }
});
