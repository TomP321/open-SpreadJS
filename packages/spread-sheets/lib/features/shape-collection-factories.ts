import { type ShapeControl } from './shape-geometry.ts';
import { AutoShapeType } from './shape-type.ts';
import { FormControlShapeNames } from './shape-defaults.ts';
import { Shape } from './shape-handle.ts';
import { CameraShape } from './shape-camera.ts';
import { PictureShape } from './shape-picture.ts';
import { FormControlShape } from './shape-form-control.ts';
import { ConnectorShape } from './shape-connector.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionAddCameraShape(
  receiver: ShapeCollection,
  name: string,
  cellRange: string,
  x = 0,
  y = 0,
  width = 100,
  height = 100,
): CameraShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const shape = new CameraShape(
    name || state.nextName('Picture'),
    AutoShapeType.rectangle,
    x,
    y,
    width,
    height,
  );
  shape.cellRange(String(cellRange));
  // Trial values (probe f40sh6-style): a camera fills white with a 0.75 px black outline.
  shape.fill({ visible: true, color: '#ffffff', transparency: 0 });
  shape.line({ visible: true, color: '#000000', width: 0.75, dash: 0 });
  return state._push(shape);
}

export function shapeCollectionAddFormControl(
  receiver: ShapeCollection,
  name: string,
  controlOrType: ShapeControl | string,
  x = 0,
  y = 0,
  width = 120,
  height = 24,
): FormControlShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const control: ShapeControl =
    typeof controlOrType === 'string'
      ? { objectType: FormControlShapeNames[controlOrType] ?? controlOrType }
      : controlOrType;
  const shape = new FormControlShape(
    name,
    AutoShapeType.rectangle,
    x,
    y,
    width,
    height,
  );
  shape.control(control);
  shape.fill({ visible: false });
  shape.line({ visible: false });
  return state._push(shape);
}

export function shapeCollectionAddConnector(
  receiver: ShapeCollection,
  name: string,
  connectorType = 0,
  beginX = 0,
  beginY = 0,
  endX = 100,
  endY = 100,
): ConnectorShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const shape = new ConnectorShape(
    name || state.nextName('Straight Connector'),
    AutoShapeType.line,
    Math.min(beginX, endX),
    Math.min(beginY, endY),
    Math.max(4, Math.abs(endX - beginX)),
    Math.max(4, Math.abs(endY - beginY)),
  );
  shape.setConnectorType(Number(connectorType) || 0);
  // Trial values (probe f40sh6-style): connectors have no fill and a half-pixel accent line.
  shape.fill({ visible: false });
  shape.line({ visible: true, color: '#5b9bd5', width: 0.5, dash: 0 });
  return state._push(shape);
}

export function shapeCollectionAddPictureShape(
  receiver: ShapeCollection,
  name: string,
  src: string,
  x = 0,
  y = 0,
  width = 100,
  height = 100,
): PictureShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const shape = new PictureShape(
    name,
    AutoShapeType.rectangle,
    x,
    y,
    width,
    height,
  );
  shape.src(src);
  shape.fill({ visible: false });
  shape.line({ visible: false });
  return state._push(shape);
}

export function shapeCollectionAddTextBox(
  receiver: ShapeCollection,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
): Shape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  const shape = new Shape(name, AutoShapeType.rectangle, x, y, width, height);
  shape.txBox(true);
  shape.fill({ visible: false });
  shape.line({ visible: false });
  return state.add(shape);
}
