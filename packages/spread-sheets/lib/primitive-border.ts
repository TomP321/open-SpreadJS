/** Formattazione del bordo di una cella con colore e stile numerico della linea (LineStyle); un colore vuoto diventa nero. */
export class LineBorder {
  constructor(
    public color = 'black',
    public style = 0,
  ) {
    // TASK 157 (`.probe/t157/k1l-tojson.mjs`, measured on the 19.2.5 trial): the constructor
    // leaves no empty colour behind — `new LineBorder('', 1)` reports `color() === 'black'`,
    // the same value the default `new LineBorder()` gives.
    if (!color) this.color = 'black';
  }
  /**
   * Internal hint recorded by table theme cloning (Excel border level); not part
   * of the documented public LineBorder contract and never read by the core.
   * @internal
   */
  level?: number;
  /**
   * Workbook-JSON form (TASK 157, `.probe/t157/k1l-tojson.mjs` + `k1k-import.mjs`): the trial
   * writes the default colour away — a border created or loaded as `{style:1}` serializes as
   * `{"style":1}` while its live `color` still reads `'black'`, and any explicit colour
   * (`'red'`, `'#000000'`, `'#000'`, a theme name) is written verbatim, colour first.
   */
  toJSON(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    if (this.color !== undefined && this.color !== 'black')
      out.color = this.color;
    out.style = this.style;
    if (this.level !== undefined) out.level = this.level;
    return out;
  }
}
