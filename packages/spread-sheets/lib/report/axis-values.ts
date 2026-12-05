import type { TemplateCell } from './template.ts';
import type { Row, Node } from './axis-types.ts';

export function groups(rows: Row[], field: string): Row[][] {
  return [...new Set(rows.map((row) => row[field]))].map((key) =>
    rows.filter((row) => Object.is(row[field], key)),
  );
}

export function aggregate(
  rows: Row[],
  field: string,
  operation: TemplateCell['aggregate'],
): number {
  const values = rows.map((row) => row[field]);
  const numbers = values.filter(
    (value): value is number => typeof value === 'number',
  );
  const sum = numbers.reduce((a, b) => a + b, 0);
  switch (operation) {
    case 'Count':
      return values.length;
    case 'Avg':
      return sum / numbers.length;
    case 'Max':
      return Math.max(...numbers);
    case 'Min':
      return Math.min(...numbers);
    default:
      return sum;
  }
}

/** The values a bound `List`/`Group` cell shows for a pair instance: records or distinct keys. */
export function pairValues(node: Node, rows: Row[]): unknown[] {
  const values = rows.map((row) => row[node.field]);
  return node.cell.type === 'List' ? values : [...new Set(values)];
}
