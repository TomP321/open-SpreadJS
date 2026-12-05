import type { DesignerApi as Designer } from '../designer-api.ts';

export function executeDrawGallery(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  switch (name) {
    case 'insertShapeGalleryItem':
      d.armDrawTool({ kind: 'shape', galleryId: String(value ?? 'rectangle') });
      return true;
    case 'insertFormControlGalleryItem':
      d.armDrawTool({
        kind: 'formControl',
        controlId: String(value ?? 'button'),
      });
      return true;
    default:
      return false;
  }
}
