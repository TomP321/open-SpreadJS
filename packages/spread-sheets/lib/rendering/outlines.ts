import type { WorkbookRenderer } from '../rendering.ts';

export function drawOutlines(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const s = renderer.sheet!;
  const rowRuns = s.rowOutlines._runs();
  const colRuns = s.columnOutlines._runs();
  const rowMax = s.rowOutlines.getMaxLevel();
  const colMax = s.columnOutlines.getMaxLevel();
  // Level buttons (TASK 108 trial probe: the trial paints the row level buttons whenever the
  // ROW outline exists, even with no column outline — the old both-gutters condition hid them).
  if (renderer.rowGutter || renderer.colGutter) {
    ctx.save();
    ctx.font = `${Number((12 * renderer.zoom).toFixed(4))}px Calibri`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#666666';
    if (renderer.rowGutter)
      for (let level = 0; level <= rowMax + 1; level++) {
        // TASK 56 raw scan: trial level buttons are 17px boxes (edges 16 apart) on a 17px pitch —
        // adjacent boxes show double border columns (2|18, 19|35), not a merged single line.
        const x = 2 + level * 17,
          y = renderer.colGutter + 1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, 17, 17);
        ctx.strokeStyle = '#828790';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, 16, 16);
        ctx.fillStyle = '#666666';
        ctx.fillText(String(level + 1), x + 8.5, y + 8.5);
      }
    if (renderer.colGutter)
      for (let level = 0; level <= colMax + 1; level++) {
        const x = renderer.rowGutter + 11,
          y = 2 + level * 17;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, 17, 17);
        ctx.strokeStyle = '#828790';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, 16, 16);
        ctx.fillStyle = '#666666';
        ctx.fillText(String(level + 1), x + 8.5, y + 9);
      }
    ctx.restore();
  }
  // Row group brackets and detail dots (one run per level), then the collapse buttons.
  for (const run of rowRuns) {
    const startSlot = renderer.rows.find((slot) => slot.index === run.index);
    const summary = renderer.rows.find(
      (slot) => slot.index === run.index + run.count,
    );
    if (!startSlot && !summary) continue;
    const x = 11 + run.info.level * 17;
    ctx.save();
    // TASK 56 (`t56-outline-buttons` raw scan): a fully collapsed group paints its button only —
    // no bracket elbow/stub in the trial.
    if (startSlot) {
      ctx.strokeStyle = '#ababab';
      ctx.lineWidth = 2;
      const top = (startSlot?.position ?? summary!.position) + 1;
      const bottom = summary
        ? summary.position + summary.size / 2
        : (startSlot?.position ?? 0) + startSlot!.size;
      ctx.beginPath();
      ctx.moveTo(x + 5, top);
      ctx.lineTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }
    if (summary) {
      ctx.fillStyle = '#ababab';
      for (const slot of renderer.rows)
        if (slot.index >= run.index && slot.index < run.index + run.count)
          ctx.fillRect(x + 16, slot.position + slot.size / 2 - 1, 2, 2);
    }
    ctx.restore();
  }
  // TASK 158: the trial paints ONE button per summary row, owned by the shallowest group
  // that ends there (nested groups share it), and its sign follows that group.
  for (const group of s.rowOutlines._groups()) {
    const summary = renderer.rows.find((slot) => slot.index === group.summary);
    if (!summary) continue;
    renderer.drawOutlineButton(
      ctx,
      2,
      summary.position + summary.size / 2 - 9,
      s.rowOutlines._collapsedAt(group.start),
    );
  }
  // Column group brackets and buttons.
  for (const run of colRuns) {
    const startSlot = renderer.cols.find((slot) => slot.index === run.index);
    const summary = renderer.cols.find(
      (slot) => slot.index === run.index + run.count,
    );
    if (!startSlot && !summary) continue;
    const y = 11 + run.info.level * 17;
    ctx.save();
    if (startSlot) {
      ctx.strokeStyle = '#ababab';
      ctx.lineWidth = 2;
      const left = (startSlot?.position ?? summary!.position) + 1;
      const right = summary
        ? summary.position + summary.size / 2
        : (startSlot?.position ?? 0) + startSlot!.size;
      ctx.beginPath();
      ctx.moveTo(left, y + 5);
      ctx.lineTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }
    if (summary) {
      ctx.fillStyle = '#ababab';
      for (const slot of renderer.cols)
        if (slot.index >= run.index && slot.index < run.index + run.count)
          ctx.fillRect(slot.position + slot.size / 2 - 1, y + 16, 2, 2);
    }
    ctx.restore();
  }
  // TASK 158: one column button per summary row, owned by the shallowest group (row axis above).
  for (const group of s.columnOutlines._groups()) {
    const summary = renderer.cols.find((slot) => slot.index === group.summary);
    if (!summary) continue;
    renderer.drawOutlineButton(
      ctx,
      summary.position + summary.size / 2 - 9,
      2,
      s.columnOutlines._collapsedAt(group.start),
    );
  }
}
