import type { Worksheet } from '../worksheet.ts';
import { CellBindingSource } from '../features/binding.ts';
import { _deferWorksheetDataChanged } from '../sheet-common.ts';

export function setDataSource(sheet: Worksheet, data: Record<string, unknown>[] | CellBindingSource | null, reset?: boolean): void {
    // TASK 134 (`batt6.setDataSource`): the trial reports the composite rebind as one
    // `WorksheetDataChanged` of type `count`; the internal row/column resizes are folded in.
    _deferWorksheetDataChanged(sheet, true);
    try {
    setDataSourceInner(sheet, data, reset);
    } finally {
      _deferWorksheetDataChanged(sheet, false);
    }
}

function setDataSourceInner(sheet: Worksheet, data: Record<string, unknown>[] | CellBindingSource | null, reset?: boolean): void {
    if (data) sheet.hasBoundValues = true;
    sheet.cellSource = data instanceof CellBindingSource ? data : undefined;
    if (sheet.cellSource) { sheet.source = null; sheet.tables.all().forEach(t => t._refreshBinding()); sheet.batch.invalidate(); sheet.recalcAll(); return; }
    if (data !== null && !Array.isArray(data) && !(data instanceof CellBindingSource)) {
      // TASK 132 (trial `t132-q3`) + TASK 140 RE-MEASUREMENT (probe `.probe/t140/dsobj3.mjs`,
      // matrix A1-A5/B1-B8/C1-C5/D1-D3 both sides; battery keys `t132-batt3.q3.badPath`,
      // `t132-batt.cbErr2`): the trial's object-source state machine is purely identity based —
      // the FIRST bind of a plain object STORES it and throws `The data source is not supported!`
      // whatever the second argument is (unknown path, valid path, empty string, array);
      // re-binding the SAME object afterwards is a silent no-op whatever the path (`A2_badPath`,
      // `C3_obj2again` answer `ok`), and a bind that installs an ARRAY source or `null` drops the
      // stored object, so the same object throws again (`B5_fifthSameObj`, `D3_objagain`).
      // `getDataSource()` answers the object in every case; nothing is generated (values null,
      // letter headers, rowCount untouched) and only cell-level setBindingPath resolves.
      // Residual (not reproduced, `.probe/t140/dsobj4.mjs` A2): over an existing ARRAY source the
      // trial keeps the bound column headers ('id','nm') while the values are dropped; ours falls
      // back to 'A','B','C'. Error-path only, and the trial is inconsistent there (its row count
      // resets to the 200 default only when an object was stored before the array bind).
      if (sheet.objectSource === data) return;
      sheet.objectSource = data;
      // The trial's `B5_fifthSameObj`/`C4_ds`: a rejected object bind clears the array source that
      // a previous bind had installed (getDataSource answers the object).
      sheet.source = null;
      throw new Error('The data source is not supported!');
    }
    // TASK 132 (trial probes `t132-x1/x2/y1/y3/y4`): the row count follows the data
    // length whatever `reset` says. Default/`true` clears the bindings and regenerates
    // them from the data keys when autoGenerateColumns is on; an explicit `true` forces
    // regeneration even with the flag off and flips it back on. `false` keeps bindings.
    // The CellBindingSource branch returned through sheet.cellSource; TypeScript cannot correlate that property with data.
    sheet.source = data as Record<string, unknown>[] | null;
    // TASK 140 (probe `.probe/t140/dsobj3.mjs` B4→B5, D2→D3): a bind that installs an array
    // source — or `null` — leaves the "already bound" state, so binding the previously rejected
    // object again throws once more.
    sheet.objectSource = undefined;
    if (Array.isArray(data)) {
      sheet.setRowCount(data.length);
      const keys = Object.keys(data[0] ?? {}).map((name) => ({ name }));
      if (reset === false) {
        if (sheet.autoGenerateColumns && !sheet.boundColumns.size) sheet.bindColumns(keys);
      } else if (sheet.autoGenerateColumns || reset === true) {
        sheet.bindColumns(keys);
        if (reset === true) sheet.autoGenerateColumns = true;
      } else {
        // autoGenerateColumns off and `reset` omitted: columns bound earlier with bindColumns are KEPT
        // (supervisor probe on the trial: autoGenerateColumns = false; bindColumns([b, a]); setDataSource(data)
        // shows [[2, 1], [5, 4]] under the headers "B!", "a" — the pattern most apps use).
        sheet.loadBinding();
      }
    } else {
      // Trial `t132-r3`: unbinding drops the bindings (headers fall back to their
      // default labels) but keeps the row/column counts.
      sheet.objectSource = undefined;
      sheet.boundColumns.clear();
      sheet.loadBinding();
    }
    // TASK 132: bound cell values are virtual (trial `t132-g4`: a bound sheet's
    // toJSON carries no cell data, not even for edited cells), so unbinding has no
    // stored cells to take with it.
}
