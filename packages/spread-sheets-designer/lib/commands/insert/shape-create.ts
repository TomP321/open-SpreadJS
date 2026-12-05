import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { shapesOf } from '../../core-internals.ts';
import { shapeGalleryById } from './shape-gallery.ts';
import { formControls } from './form-controls.ts';
import {
  addShapeFromGallery,
  addTextBox,
  addFormControl,
} from './shape-model.ts';

export function applyShapeCreate(
  d: Designer,
  name: string,
  args: Record<string, unknown>,
  sheet: Worksheet,
  _data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'addShape': {
      const entry = shapeGalleryById.get(String(args.galleryId));
      if (!entry) throw new Error(`Unknown shape ${String(args.galleryId)}`);
      // The draw overlay sends a pixel box through the untyped command bag.
      addShapeFromGallery(
        d,
        entry,
        args.box as { x: number; y: number; width: number; height: number },
      );
      return true;
    }
    // Text boxes use the same draw-overlay payload.
    case 'addTextBox':
      addTextBox(
        d,
        args.box as { x: number; y: number; width: number; height: number },
      );
      return true;
    case 'addFormControl': {
      const control = formControls.find(
        (item) => item.id === String(args.controlId),
      );
      if (!control)
        throw new Error(`Unknown form control ${String(args.controlId)}`);
      // The trial keeps a control's fixed height and uses the drag's start point.
      // The draw overlay's start point is part of its pixel-box payload.
      const box = args.box as { x: number; y: number };
      addFormControl(d, control, { x: box.x, y: box.y });
      return true;
    }
    case 'pasteShapes': {
      // Shape clipboard commands carry serialized shape records, including nested groups.
      const items = (args.items ?? []) as Record<string, unknown>[];
      const shapes = shapesOf(sheet);
      if (items.length) {
        /* TASK 81: paste through the core record builder so a copied GROUP keeps its nested
         * members (the flat per-record `new Shape(...)` path dropped the group). Names become
         * unique across the whole shape tree, plain shapes arrive shifted by 10 px. */
        // The JSON round trip clones the same shape records before editing them.
        const prepared: Record<string, unknown>[] = JSON.parse(
          JSON.stringify(items),
        );
        const prepare = (record: Record<string, unknown>): void => {
          record.name = shapes.uniqueName(String(record.name ?? 'rectangle'));
          if (Array.isArray(record.children)) {
            // TASK 81: a group record keeps its serialized frame (x/y/width/height = the trial's
            // grpSpPr off/ext); shift the frame together with its children so the pasted group
            // arrives whole at +10 px.
            if (record.x !== undefined) record.x = Number(record.x) + 10;
            if (record.y !== undefined) record.y = Number(record.y) + 10;
            // The group schema stores child shape records in this array.
            const children: Record<string, unknown>[] = record.children;
            children.forEach(prepare);
          } else {
            record.x = Number(record.x ?? 0) + 10;
            record.y = Number(record.y ?? 0) + 10;
          }
        };
        prepared.forEach(prepare);
        shapes.importShapes(prepared);
      }
      shapes.all().forEach((shape) => shape.isSelected(false));
      return true;
    }
    default:
      return false;
  }
}
