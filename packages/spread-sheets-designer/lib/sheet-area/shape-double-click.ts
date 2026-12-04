import type React from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { shapesOf, type DesignerShape } from '../core-internals.ts';
import type { HostableObject } from '../app-helpers.ts';

export function handleSheetDoubleClick(d: Designer, event: React.MouseEvent): void {
  // Double-click on a shape opens the inline text editor, as in the trial.
  const objectElement = (event.target as HTMLElement).closest('.opensheets-floating-object');
  if (!objectElement) return;
  const sheet = d.getWorkbook().getActiveSheet();
  const all: HostableObject[] = [...sheet.floatingObjects.all(), ...sheet.pictures.all(), ...shapesOf(sheet).all()];
  const item = all.find(obj => obj.getHost().includes(objectElement as HTMLElement));
  if (item && (item.typeName === '0' || shapesOf(sheet).all().includes(item as DesignerShape))) {
    all.forEach(obj => obj.isSelected(obj === item));
    d._formatShapePanel = String(item.name());
    d.invalidate();
  }
}
