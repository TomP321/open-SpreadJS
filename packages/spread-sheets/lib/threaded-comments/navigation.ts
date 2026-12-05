import type { Worksheet } from '../worksheet.ts';

function moveThreadSelection(sheet: Worksheet, direction: 1 | -1): boolean {
  const cells: [number, number][] = sheet.threadedComments
    .all()
    .map((thread) => [thread.row(), thread.col()]);
  if (!cells.length) return false;
  cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const activeRow = sheet.getActiveRowIndex(),
    activeCol = sheet.getActiveColumnIndex();
  let found = -1;
  for (let i = 0; i < cells.length; i++)
    if (
      cells[i][0] > activeRow ||
      (cells[i][0] === activeRow && cells[i][1] > activeCol)
    ) {
      found = i;
      break;
    }
  if (direction === -1) {
    found = -1;
    for (let i = cells.length - 1; i >= 0; i--)
      if (
        cells[i][0] < activeRow ||
        (cells[i][0] === activeRow && cells[i][1] < activeCol)
      ) {
        found = i;
        break;
      }
  }
  let target: [number, number];
  if (found >= 0) target = cells[found];
  else target = cells[direction === 1 ? 0 : cells.length - 1];
  sheet.setSelection(target[0], target[1], 1, 1);
  return true;
}

/** Seleziona la cella con conversazione successiva in ordine di riga e colonna, ripartendo dall'inizio alla fine dell'elenco; undo naviga all'indietro. */
export class NavigateNextThreadedCommentAction {
  constructor(private sheet: Worksheet) {}
  execute(): boolean {
    return moveThreadSelection(this.sheet, 1);
  }
  undo(): boolean {
    return moveThreadSelection(this.sheet, -1);
  }
}

/** Seleziona la cella con conversazione precedente in ordine di riga e colonna, ripartendo dalla fine all'inizio dell'elenco; undo naviga in avanti. */
export class NavigatePreviousThreadedCommentAction {
  constructor(private sheet: Worksheet) {}
  execute(): boolean {
    return moveThreadSelection(this.sheet, -1);
  }
  undo(): boolean {
    return moveThreadSelection(this.sheet, 1);
  }
}
