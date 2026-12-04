import { originalDeclarationDoc } from './contract-docs.ts';

const floatingSources = {
  FloatingObject: 'floating-object.ts',
  FloatingObjectCollection: 'floating-collection.ts',
  Picture: 'floating-object.ts',
};

const shapeSources = {
  CameraShape: 'shape-camera.ts',
  ConnectorShape: 'shape-connector.ts',
  FormControlShape: 'shape-form-control.ts',
  GroupShape: 'shape-group.ts',
  PictureShape: 'shape-picture.ts',
  Shape: 'shape-handle.ts',
  ShapeBase: 'shape-base.ts',
  ShapeCollection: 'shape-collection.ts',
  ShapeStyle: 'shape-style.ts',
};

/** Collect original docs for the floating-object and shape class declarations. */
export function drawingContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [namespace, sources] of Object.entries({ FloatingObjects: floatingSources, Shapes: shapeSources })) {
    for (const [name, file] of Object.entries(sources)) {
      docs.set(`GC.Spread.Sheets.${namespace}.${name}`, originalDeclarationDoc(name, `features/${file}`));
    }
  }
  return docs;
}
