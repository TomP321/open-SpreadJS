import { qualifyFormulaRefs } from './calc/parser.ts';
import { normalizeNameFormula } from './calc/custom-names.ts';

/** TASK 134: the trial's JSON qualification of a custom name's references (see `qualifyFormulaRefs`). */
function qualifyNameRefs(text: string, owner: string): string {
  return qualifyFormulaRefs(text, owner);
}

/** Nome personalizzato di una formula, valido nel foglio o nel workbook, con espressione, cella di base e metadati. */
export class NameInfo {
  _onRename?: (previous: string, next: string) => void;
  _onChange?: () => void;
  /** Owner-provided parser (set by `addCustomName`): `getExpression` answers a
   *  `GC.Spread.CalcEngine.Expression` object, like the trial (TASK 105). */
  _parse?: (formula: string) => unknown;
  /** The formula text without a leading `=` — the engine's evaluation source. */
  private text: string;
  constructor(
    private n = '',
    private expr: unknown = '',
    private r = 0,
    private c = 0,
    private comment = '',
    private readOnly = false,
  ) {
    this.text = typeof expr === 'string' ? expr : '';
  }
  /** @internal Names of the workbook's sheets (sheet-qualifier spelling in `set`). */
  _sheetNames?: () => string[];
  /** @internal Formula text (A1 style, no `=`) currently held by the name. */
  _formulaText(): string {
    return this.text;
  }
  getName(): string {
    return this.n;
  }
  /** The name's expression as a `GC.Spread.CalcEngine.Expression` object
   *  (TASK 105 trial probe: number names type 2, function names 7, operator
   *  names 9, range names 1 reference objects). */
  getExpression(): unknown {
    if (typeof this.expr === 'string' && this._parse) {
      try {
        this.expr = this._parse(this.expr);
      } catch {
        /* unparseable values (defensive) stay readable as the raw text */
      }
    }
    return this.expr;
  }
  getRow(): number {
    return this.r;
  }
  getColumn(): number {
    return this.c;
  }
  getComment(): string {
    return this.comment;
  }
  isReadOnly(value?: boolean): boolean {
    if (value !== undefined) this.readOnly = value;
    return this.readOnly;
  }
  /** Modifica i campi passati direttamente sull’istanza; le coordinate di base partono da zero e i campi omessi restano invariati. */
  set(
    name?: string,
    formula?: string,
    baseRow?: number,
    baseCol?: number,
    comment?: string,
  ): void {
    if (name !== undefined) {
      this._onRename?.(this.n, name);
      this.n = name;
    }
    if (formula !== undefined) {
      // TASK 159 (trial probe): like `addCustomName`, `set` stores the canonical form.
      this.text =
        typeof formula === 'string'
          ? normalizeNameFormula(
              formula.replace(/^=/, ''),
              false,
              this._sheetNames,
            )
          : this.text;
      this.expr = formula;
    }
    if (baseRow !== undefined) this.r = baseRow;
    if (baseCol !== undefined) this.c = baseCol;
    if (comment !== undefined) this.comment = comment;
    this._onChange?.();
  }
  toJSON(qualify?: string | false): Record<string, unknown> {
    // TASK 134 (battery 2 `st.names`, battery 4 `name.namesJSON`): the trial qualifies the
    // SAME-SHEET references inside a custom name's formula — `qualify` is the owning sheet for a
    // worksheet name and the empty string for a workbook name (the trial writes a bare `!` there).
    // TASK 146 battery (functions/defineName): qualifyFormulaRefs cannot render a sheet token for
    // the empty owner, so a workbook-scoped name's refs keep the trial's dangling `!` prefix here.
    const formula =
      qualify === undefined || qualify === false
        ? this.text
        : qualifyNameRefs(this.text, qualify);
    return {
      name: this.n,
      formula,
      row: this.r,
      col: this.c,
      ...(this.comment ? { comment: this.comment } : {}),
      isReadOnly: this.readOnly,
    };
  }
}
