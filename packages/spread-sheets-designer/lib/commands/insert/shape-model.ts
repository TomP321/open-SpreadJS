import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { DesignerShape, GCRoot } from '../../core-internals.ts';
import { extendView, recordView, shapesOf } from '../../core-internals.ts';
import { activeSheet } from './selection.ts';
import type { ShapeGalleryEntry } from './shape-gallery.ts';
import { parseA1, selectionRange, rangeToPixels } from './range.ts';

/** Shape constructor in our core's argument form (the contract lists only the `(sheet, name, model, ...)` shape). */
type ShapeCtor = new (
  name: string,
  autoShapeType: number,
  x: number,
  y: number,
  width: number,
  height: number,
) => DesignerShape;
const shapeCtor = (GC: GCRoot): ShapeCtor => {
  const ShapeClass = GC.Spread.Sheets.Shapes.Shape;
  return extendView<ShapeCtor, typeof ShapeClass>(ShapeClass);
};

export function addShapeFromGallery(
  d: Designer,
  entry: ShapeGalleryEntry,
  box: { x: number; y: number; width: number; height: number },
): DesignerShape {
  const sheet = activeSheet(d);
  const GC = d.gc;
  const shapes = shapesOf(sheet);
  const shape: DesignerShape = new (shapeCtor(GC))(
    d.nextShapeName(entry.preset),
    autoShapeTypeId(GC, entry.preset),
    box.x,
    box.y,
    box.width,
    box.height,
  );
  shape.presetName(entry.preset);
  if (entry.startArrow || entry.endArrow)
    shape.setArrowHeads(!!entry.startArrow, !!entry.endArrow);
  if (/^(line|Elbow|Curved)/.test(entry.preset)) shape.fill({ visible: false });
  shapes.add(shape);
  shapes.all().forEach((item) => item.isSelected(item === shape));
  return shape;
}

export function addTextBox(
  d: Designer,
  box: { x: number; y: number; width: number; height: number },
): DesignerShape {
  const sheet = activeSheet(d);
  return shapesOf(sheet).addTextBox(
    d.nextShapeName('rectangle'),
    box.x,
    box.y,
    box.width,
    box.height,
  );
}

export function addFormControl(
  d: Designer,
  control: {
    id: string;
    label: string;
    objectType: string;
    width: number;
    height: number;
  },
  box: { x: number; y: number; width?: number; height?: number },
): DesignerShape {
  const sheet = activeSheet(d);
  const shapes = shapesOf(sheet);
  const count =
    shapes
      .all()
      .filter((shape) => typeof shape.control === 'function' && shape.control())
      .length + 1;
  const name = shapes.uniqueName(control.label);
  const shape = shapes.addFormControl(
    name,
    { objectType: control.objectType },
    box.x,
    box.y,
    box.width ?? control.width,
    box.height ?? control.height,
  );
  shape.text(
    `${control.objectType
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .replace(/ /g, '')} ${count}`,
  );
  shapes.all().forEach((item) => item.isSelected(item === shape));
  return shape;
}

function autoShapeTypeId(gc: GCRoot, preset: string): number {
  const table = gc?.Spread?.Sheets?.Shapes?.AutoShapeType;
  if (!table) return 1;
  const value = recordView(table)[preset];
  return typeof value === 'number' ? value : 1;
}

/**
 * Camera shape, exactly like the trial: it is placed on the current selection, sized to the
 * referenced range, named "Picture N" and stores the reference as `=Sheet!<as typed>`.
 */
export function addCamera(d: Designer, reference: string): DesignerShape {
  const sheet = activeSheet(d);
  const source = rangeToPixels(sheet, parseA1(reference));
  const at = selectionRange(d);
  const origin = rangeToPixels(sheet, {
    row: at.row,
    col: at.col,
    rowCount: 1,
    colCount: 1,
  });
  const typed = String(reference).trim().replace(/^=/, '');
  let qualified = typed;
  if (!typed.includes('!')) {
    const sheetName = sheet.name().includes(' ')
      ? `'${sheet.name()}'`
      : sheet.name();
    qualified = `${sheetName}!${typed}`;
  }
  const name = shapesOf(sheet).uniqueName(d.nextShapeName('Picture'));
  return shapesOf(sheet).addCameraShape(
    name,
    `=${qualified}`,
    origin.x,
    origin.y,
    source.width,
    source.height,
  );
}

export function selectedShapes(d: Designer): DesignerShape[] {
  return shapesOf(activeSheet(d))
    .all()
    .filter((shape) => shape.isSelected());
}

export function deleteShapes(d: Designer): void {
  for (const shape of selectedShapes(d))
    shapesOf(activeSheet(d)).remove(String(shape.name()));
}
