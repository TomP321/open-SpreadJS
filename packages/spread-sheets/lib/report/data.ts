import { notImplemented } from '../not-implemented.ts';

type Row = Record<string, unknown>;
interface Condition {
  and?: Condition[];
  or?: Condition[];
  column?: string;
  operator?: string;
  value?: unknown;
  parameter?: string;
  dataColumn?: { columnName: string };
}

function matches(row: Row, condition: Condition, parameters: Row): boolean {
  if (condition.and)
    return condition.and.every((item) => matches(row, item, parameters));
  if (condition.or)
    return condition.or.some((item) => matches(row, item, parameters));
  if (!condition.column || !condition.operator)
    return notImplemented('ReportSheet filter condition');
  const left = row[condition.column];
  let right: unknown;
  if (condition.parameter !== undefined)
    right = parameters[condition.parameter];
  else if (condition.dataColumn) right = row[condition.dataColumn.columnName];
  else right = condition.value;
  // Relational operators must retain JavaScript coercion for data values; narrowing
  // at runtime would reject values accepted by the report filter.
  const comparableLeft = left as string | number;
  const comparableRight = right as string | number;
  switch (condition.operator) {
    case 'Equal':
      return left === right;
    case 'NotEqual':
      return left !== right;
    case 'GreaterThan':
      return comparableLeft > comparableRight;
    case 'GreaterThanOrEqual':
      return comparableLeft >= comparableRight;
    case 'LessThan':
      return comparableLeft < comparableRight;
    case 'LessThanOrEqual':
      return comparableLeft <= comparableRight;
    case 'StartWith':
      return String(left).startsWith(String(right));
    case 'NotStartWith':
      return !String(left).startsWith(String(right));
    case 'EndWith':
      return String(left).endsWith(String(right));
    case 'NotEndWith':
      return !String(left).endsWith(String(right));
    case 'Contains':
      return String(left).includes(String(right));
    case 'NotContains':
      return !String(left).includes(String(right));
    case 'In':
      return Array.isArray(right) && right.includes(left);
    case 'NotIn':
      return Array.isArray(right) && !right.includes(left);
    default:
      return notImplemented('ReportSheet filter operator');
  }
}

export function selectRows(
  rows: Row[],
  cell: { filter?: unknown; sortOptions?: unknown },
  parameters: Row,
): Row[] {
  // Template filter and sort settings are opaque in the public TemplateCell type.
  const filter = cell.filter as { condition?: Condition } | undefined;
  let selected = filter?.condition
    ? rows.filter((row) => matches(row, filter.condition!, parameters))
    : rows;
  // Read the sort configuration produced by the template without normalizing its values.
  const sorts = cell.sortOptions as
    { asc?: string; desc?: string; list?: string[] }[] | undefined;
  if (sorts?.length) {
    selected = [...selected].sort((a, b) => {
      for (const sort of sorts) {
        const key = sort.asc ?? sort.desc;
        if (!key) return notImplemented('ReportSheet sort option');
        // Keep the native relational coercions, including for non-string/number values.
        const leftValue = a[key] as string | number;
        const rightValue = b[key] as string | number;
        let order = 0;
        if (sort.list)
          order =
            sort.list.indexOf(String(leftValue)) -
            sort.list.indexOf(String(rightValue));
        else if (leftValue < rightValue) order = -1;
        else if (leftValue > rightValue) order = 1;
        if (order) return sort.desc ? -order : order;
      }
      return 0;
    });
  }
  return selected;
}
