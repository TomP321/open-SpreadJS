import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import type { Worksheet } from '../../core-internals.ts';
import { extendView, shapesOf } from '../../core-internals.ts';
import { activeRanges } from './selection.ts';
import { selectionRange, rangeToPixels } from './range.ts';

export function applyPicture(
  d: Designer,
  name: string,
  _args: Record<string, unknown>,
  sheet: Worksheet,
  data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'applyPicture': {
      const shapes = shapesOf(sheet);
      // The insert dialog supplies pixel bounds in its open command draft; preserve them verbatim.
      const box = (data.box ??
        (() => {
          const { x, y, width, height } = rangeToPixels(
            sheet,
            selectionRange(d),
          );
          return {
            x,
            y,
            width: Math.min(180, width),
            height: Math.min(140, height),
          };
        })()) as { x: number; y: number; width: number; height: number };
      const name = shapes.uniqueName(d.nextShapeName('Picture'));
      const shape = shapes.addPictureShape(
        name,
        String(data.src ?? ''),
        box.x,
        box.y,
        box.width,
        box.height,
      );
      shapes.all().forEach((item) => item.isSelected(item === shape));
      return true;
    }
    case 'applyPictureInCell': {
      const range = selectionRange(d);
      const GC = d.gc;
      for (const item of activeRanges(sheet)) {
        const row = Math.max(0, item.row),
          col = Math.max(0, item.col);
        // Our core ships `CellTypes.Picture` (the contract lists no picture cell type yet).
        const cellTypes = extendView<
          {
            Picture: new () => GC.Spread.Sheets.CellTypes.Base & {
              src(value?: string): unknown;
            };
          },
          typeof GC.Spread.Sheets.CellTypes
        >(GC.Spread.Sheets.CellTypes);
        const type = new cellTypes.Picture();
        type.src(String(data.src ?? ''));
        sheet.setCellType(row, col, type);
        void range;
      }
      return true;
    }
    default:
      return false;
  }
}
