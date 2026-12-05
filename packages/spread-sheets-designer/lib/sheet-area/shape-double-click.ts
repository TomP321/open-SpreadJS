import type React from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { shapesOf } from '../core-internals.ts';
import type { HostableObject } from '../app-helpers.ts';

export function handleSheetDoubleClick(
  designer: Designer,
  event: React.MouseEvent,
): void {
  // Double-click on a shape opens the inline text editor, as in the trial.
  // The pointer target is a DOM element, potentially an SVG descendant.
  const objectElement = (event.target as HTMLElement).closest<HTMLElement>(
    '.sheetsmith-floating-object',
  );
  if (!objectElement) return;
  const sheet = designer.getWorkbook().getActiveSheet();
  const all: HostableObject[] = [
    ...sheet.floatingObjects.all(),
    ...sheet.pictures.all(),
    ...shapesOf(sheet).all(),
  ];
  const item = all.find((obj) => obj.getHost().includes(objectElement));
  // Use a common object view for membership without narrowing the selected object's type.
  const isShape = (object: HostableObject): boolean => {
    const shapes: readonly HostableObject[] = shapesOf(sheet).all();
    return shapes.includes(object);
  };
  if (item && (item.typeName === '0' || isShape(item))) {
    all.forEach((obj) => obj.isSelected(obj === item));
    designer._formatShapePanel = String(item.name());
    designer.invalidate();
  }
}
