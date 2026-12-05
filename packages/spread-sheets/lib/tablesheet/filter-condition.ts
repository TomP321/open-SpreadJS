/**
 * Evaluate a plain filter-condition descriptor object. The trial accepts these
 * directly in TableSheet.filter (probe .probe/api-sweep-item2g.json: the trial echoes
 * {relation,operator,value1} back from filter() and stores it in filterItemMap).
 * Compiled `Condition` instances take the evaluate() path instead.
 */
export function matchesPlainCondition(
  value: unknown,
  condition: Record<string, unknown>,
): boolean {
  const name = String(condition.operator ?? condition.relation ?? 'equals')
    .toLowerCase()
    .replace(/[\s_]+/g, '');
  const left = value == null ? '' : String(value);
  const target = condition.value1;
  const right = target == null ? '' : String(target);
  const bothNumeric =
    value != null &&
    target != null &&
    !Number.isNaN(Number(value)) &&
    !Number.isNaN(Number(target));
  const compare = bothNumeric
    ? Number(value) - Number(target)
    : left.localeCompare(right);
  switch (name) {
    case 'equals':
    case 'equalto':
    case 'eq':
      return left === right;
    case 'notequals':
    case 'notequalto':
    case 'neq':
    case 'not':
      return left !== right;
    case 'contains':
    case 'contain':
      return left.includes(right);
    case 'doesnotcontain':
    case 'notcontain':
      return !left.includes(right);
    case 'beginswith':
    case 'startswith':
      return left.startsWith(right);
    case 'endswith':
      return left.endsWith(right);
    case 'greaterthan':
    case 'gt':
      return compare > 0;
    case 'greaterthanorequal':
    case 'equalsorgreater':
    case 'greaterequal':
    case 'gte':
      return compare >= 0;
    case 'lessthan':
    case 'lt':
      return compare < 0;
    case 'lessthanorequal':
    case 'equalsorless':
    case 'lessequal':
    case 'lte':
      return compare <= 0;
    case 'between': {
      const low = String(condition.value1 ?? ''),
        high = String(condition.value2 ?? '');
      return bothNumeric
        ? Number(value) >= Number(low) && Number(value) <= Number(high)
        : left >= low && left <= high;
    }
    case 'blank':
    case 'isempty':
    case 'isblank':
      return left === '';
    case 'notblank':
    case 'isnotblank':
    case 'isnotempty':
      return left !== '';
    default:
      return left === right;
  }
}
