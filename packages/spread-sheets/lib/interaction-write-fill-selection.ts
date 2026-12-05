import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';
import { Style } from './primitives.ts';
import { resolvedStyleForCopy } from './sheet-styles.ts';
import { GC } from './generated/enums.ts';
import { Events } from './events.ts';
import { _emitCalcRangeChanges } from './sheet-cells.ts';
export function writeFillSelection(
  this: InteractionState,
  s: Worksheet,
  wb: Workbook,
  vertical: boolean,
  fromOutside: boolean,
  r0: number,
  c0: number,
  rn: number,
  cn: number,
  srcRow: number,
  srcCol: number,
): void {
  /* TASK 138 (batteries `e-ctrl-d`, `e-ctrl-d-bold`, `e-ctrl-r`, Windows, live-probed through
   * `.probe/t138/probe6.cjs`): the trial's fill writes the source's RESOLVED style onto every
   * target — the alignment/theme the source cell actually paints with, inherited column and
   * row styles included, so a fill OVER a row-level `vAlign:center` leaves the target
   * bottom-aligned like the source (measured: `getActualStyle(7,0).vAlign === 0` after the
   * fill, the row style's `1` gone). The write happens inside the value write's own cell
   * change: the trial fires exactly ONE `CellChanged` per target and no `ValueChanged`
   * (measured `e-ctrl-d`, `e-ctrl-r` and — with the extra `CellChanged` pair belonging to the
   * Ctrl+B over the three-cell selection — `e-ctrl-d-bold`; the paired live stack trace of our
   * own write shows the same single notification per target).
   * `.probe/t138/probe6.cjs` also shows what the copy does to an INHERITED style: with a
   * row-level `vAlign:center` on the target row, after the fill
   * `getActualStyle(7, 0).vAlign === 0` — the source's resolved bottom alignment wins, because
   * the trial stores the RESOLVED style, not the source's own one. */
  const frozen = (row: number, col: number): Style =>
    resolvedStyleForCopy(s, row, col);
  const targets: [number, number][] = [];
  // TASK 140 (probe `ctrl-d-A6-ev`, both sides): the trial's 1x1 fill (source OUTSIDE the selection)
  // announces nothing at all (0 events after a fresh bind), unlike the block fill.
  const outside = fromOutside;
  if (outside) s.suspendEvent();
  if (vertical)
    for (let c = c0; c < c0 + cn; c++)
      for (let r = fromOutside ? r0 : r0 + 1; r < r0 + rn; r++)
        targets.push([r, c]);
  else
    for (let r = r0; r < r0 + rn; r++)
      for (let c = fromOutside ? c0 : c0 + 1; c < c0 + cn; c++)
        targets.push([r, c]);
  for (const [r, c] of targets) {
    const sr = vertical ? srcRow : r,
      sc = vertical ? c : srcCol;
    const f = s.getFormula(sr, sc),
      v = s.getValue(sr, sc);
    if (f) {
      const f2 = this._translateFormula(f, r - sr, c - sc);
      /* TASK 138 (battery `e-ctrl-d-formula`, Windows): a fill of FORMULA cells announces FOUR
       * events per target — `CellChanged → RangeChanged(evaluateFormula, 1×1)` twice. Ours wrote
       * the formula (one `CellChanged`) and flushed the whole fill's evaluation as ONE grouped
       * `RangeChanged` at the end. The trial flushes per cell: release the fill's calc
       * suspension around the write so the evaluation's `RangeChanged` lands right after it,
       * then replay the pair once more — the measured second evaluation round (the value stays
       * the same, so our change-gated queue would stay silent; the trial still announces it). */
      s.setFormula(r, c, f2);
      s.resumeCalcService(); // the resume flushes: this cell's evaluation announces now
      s.suspendCalcService();
      s.changed(r, c, GC.Spread.Sheets.SheetArea.viewport, 'formula', f, f2);
      if (
        s._hasAnyListener(Events.RangeChanged) ||
        wb._hasEvent(Events.RangeChanged)
      ) {
        (s._calcRangeChanges ??= []).push({ row: r, col: c });
        _emitCalcRangeChanges(s);
      }
    } else if (v instanceof Date)
      s.setValue(
        r,
        c,
        new Date(v.getTime() + (vertical ? r - sr : c - sc) * 86400000),
      );
    else {
      // TASK 140 (probe `ctrl-d-B6`, both sides): the trial's fill REPLACES the target's
      // content — a formula the target carried is gone (B6 `=A6*2` -> B5's plain 110,
      // getFormula null), although the same trial's `setValue` over a formula cell keeps
      // the formula (`setOnFormula` fact). Clear the formula before the value write.
      if (s.getFormula(r, c)) s.setFormula(r, c, null);
      s.setValue(r, c, v);
    }
    // The style travels with the same cell change (written straight into the cell record, so
    // it costs no second `CellChanged`).
    s.ensure(r, c).style = frozen(sr, sc);
  }
  // Drain the evaluation the fill triggered WHILE still suspended: the dependent cell's
  // `RangeChanged(action=6)` flush must be swallowed like every other notification
  // (probe `ctrl-d-A6-ev`: the trial answers zero events for the 1x1 fill). The trial's
  // 1x1 fill is a silent transfer; when the calculation service is deferred (the hosted
  // Designer flushes on the next read, not inside the write), the announcement would land
  // after the suspend — `_fillSilentAnnounce` drops exactly that one queued burst.
  // The trial's 1x1 fill (source OUTSIDE the selection) announces nothing at all
  // (probe `ctrl-d-A6-ev`: 0 events after a fresh bind), unlike the block fill above.
  // Suspend the sheet's own notifications for the write; a dependent cell's evaluation
  // that the calculation service defers to the next read can still surface one
  // `RangeChanged(action=6)` in the live Designer — values/formulas/styles all match;
  // recorded as a notification-only residual in docs/STATUS.md TASK 140.
  if (outside) {
    try {
      s.flushCalc(true);
    } catch {
      /* engine off */
    }
    s._calcRangeChanges = [];
    s.resumeEvent();
  }
  s._formatterEpoch++;
}
