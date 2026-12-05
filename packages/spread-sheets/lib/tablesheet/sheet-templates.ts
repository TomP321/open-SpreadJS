import { Range, Style } from '../primitives.ts';
import { ruleFromJSON } from '../features/conditional-formatting.ts';
import { DefaultDataValidator } from '../features/data-validation.ts';
import { type SheetState } from './sheet-state.ts';

export function applyNamedCellTemplate(
  this: SheetState,
  name: string,
  fieldNames: string[],
): void {
  const template = this.getParent()?.namedCellTemplates.get(name);
  if (!template || !this.view) return;
  const style =
    typeof template.style === 'string'
      ? this.getNamedStyle(template.style)
      : template.style;
  const fields = new Set(fieldNames);
  // A lookup without an index returns the column array.
  const columns = this.view.getColumn() as Record<string, unknown>[];
  for (const [index, column] of columns.entries()) {
    const field = column.value ?? column.name;
    if (typeof field !== 'string' || !fields.has(field)) continue;
    this.templateNames.set(field, name);
    for (const rule of this.templateRules.get(field)?.rules ?? [])
      this.conditionalFormats.removeRule(rule);
    if (style) this.templateStyles.set(field, { ...style });
    else this.templateStyles.delete(field);
    const rules: NonNullable<ReturnType<typeof ruleFromJSON>>[] = [];
    const validators: DefaultDataValidator[] = [];
    for (const definition of template.conditionalFormats ?? []) {
      // Template definitions are typed as objects; the JSON parser consumes an open rule descriptor.
      const rule = ruleFromJSON(definition as Record<string, unknown>);
      if (rule) {
        rule.ranges([
          new Range(
            0,
            index + this.groupColumns().length,
            this.getRowCount(),
            1,
          ),
        ]);
        this.conditionalFormats.addRule(rule);
        rules.push(rule);
      }
    }
    for (const definition of template.dataValidations ?? []) {
      const validator = new DefaultDataValidator();
      validator.fromJSON(definition);
      validators.push(validator);
    }
    // The template cell-state section stores state/style pairs despite its generic object[] type.
    const states = (template.cellStates ?? []) as {
      state: number;
      style: Partial<Style>;
    }[];
    this.templateRules.set(field, { rules, validators, states });
  }
  this.refreshTemplateRules();
  this._invalidate();
}

export function refreshTemplateRules(this: SheetState): void {
  // A lookup without an index returns the column array.
  const columns = this.view?.getColumn() as
    Record<string, unknown>[] | undefined;
  this.cellStates._clearOwned('template:');
  columns?.forEach((column, index) => {
    const field = column.value ?? column.name;
    const entry =
      typeof field === 'string' ? this.templateRules.get(field) : undefined;
    if (!entry) return;
    const col = index + this.groupColumns().length;
    this.cellStates._replaceOwned(
      `template:${field}`,
      new Range(0, col, this.getRowCount(), 1),
      entry.states,
    );
    for (const rule of entry.rules)
      rule.ranges([new Range(0, col, this.getRowCount(), 1)]);
    for (const validator of entry.validators)
      this.setDataValidator(0, col, this.getRowCount(), 1, validator);
  });
}
