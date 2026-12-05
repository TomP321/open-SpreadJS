/** Exported for `interaction.endEdit` (TASK 139): the UI editor's unchanged-commit pre-check. */
export function sameCommittedValue(
  before: { value?: unknown; formula?: unknown },
  newValue: unknown,
): boolean {
  if (before.formula !== null && before.formula !== undefined)
    return (
      typeof newValue === 'string' &&
      newValue.startsWith('=') &&
      newValue.slice(1) === before.formula
    );
  if (typeof newValue === 'string' && newValue.startsWith('=')) return false;
  const a = before.value,
    b = newValue;
  if (a === b) return true;
  if (a == null && b == null) return true; // TASK 139: an absent value and `null` are the same (empty cell)
  if (a instanceof Date && b instanceof Date)
    return a.getTime() === b.getTime();
  return a !== a && b !== b; // both NaN
}
