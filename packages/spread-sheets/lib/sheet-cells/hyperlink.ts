import type { Worksheet } from '../worksheet.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function getHyperlink(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  const hyperlink = sheet.cell(row, col, area)?.hyperlink;
  if (!hyperlink) return null;
  const fresh = Object.prototype.hasOwnProperty.call(hyperlink, '_fresh');
  // CellData stores extension payloads as unknown; hyperlink records use dynamic JSON keys.
  const record = clone(hyperlink as JsonRecord);
  delete record._fresh;
  if (fresh)
    return {
      command: '',
      drawUnderline: true,
      isVisited: false,
      target: 0,
      tooltip: '',
      url: '',
      ...record,
    };
  return {
    command: '',
    drawUnderline: true,
    target: 0,
    tooltip: '',
    url: '',
    ...record,
  };
}

export function setHyperlink(
  sheet: Worksheet,
  row: number,
  col: number,
  value: JsonRecord | null,
  area = VIEW,
): void {
  const cell = sheet.ensure(row, col, area);
  if (!value) delete cell.hyperlink;
  else {
    // TASK 136 (battery key ui-rich-copy, `.probe/t136/batt3-official.json`): the trial keeps only
    // the canonical IHyperlink members in the cell record — extra members of the input object are
    // dropped (measured: `setHyperlink(0,1,{text:'hp',link:'…',tooltip:'tt'})` serialises as
    // {url:"",tooltip:"tt",target:0,drawUnderline:true,command:""}).
    const stored: JsonRecord = {
      command: '',
      drawUnderline: true,
      target: 0,
      tooltip: '',
      url: '',
    };
    for (const key of [
      'url',
      'tooltip',
      'linkColor',
      'visitedLinkColor',
      'target',
      'drawUnderline',
      'command',
    ])
      if (value[key] !== undefined) stored[key] = clone(value[key]);
    Object.defineProperty(stored, '_fresh', {
      value: true,
      enumerable: false,
      configurable: true,
    });
    cell.hyperlink = stored;
  }
  sheet.prune(row, col, area);
  // TASK 134 battery 6 (`batt6.setHyperlink`/`batt6.removeHyperlink`, probe `hyperlink600`):
  // the trial fires no event at all for hyperlink writes/removals.
  sheet.parent?._renderer()?.invalidateCell(row, col);
  sheet.batch.invalidate();
}

export function _isFreshHyperlink(
  sheet: Worksheet,
  row: number,
  col: number,
): boolean {
  const hyperlink = sheet.cell(row, col, VIEW)?.hyperlink;
  return (
    !!hyperlink && Object.prototype.hasOwnProperty.call(hyperlink, '_fresh')
  );
}
