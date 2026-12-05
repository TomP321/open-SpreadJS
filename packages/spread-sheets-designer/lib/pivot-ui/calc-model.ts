/** Quote field names containing spaces when inserting formula references. */
export function formulaReference(name: string): string {
  return /\s/.test(name) ? `'${name}'` : name;
}

export function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

export function appendReference(formula: string, name: string): string {
  return formula
    ? `${formula} ${formulaReference(name)}`
    : `=${formulaReference(name)}`;
}
