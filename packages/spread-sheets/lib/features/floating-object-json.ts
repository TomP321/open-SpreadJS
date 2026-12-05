import { type JsonRecord } from '../serialization.ts';
import { defaults, FloatingObject } from './floating-object.ts';
import { type FloatingObjectState } from './floating-object-state.ts';

export function floatingObjectToJSON(receiver: FloatingObject): JsonRecord {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FloatingObjectState;
  const a = state.anchors();
  const result: JsonRecord = {
    typeName: state.typeName,
    name: state.name(),
    x: state.x(),
    y: state.y(),
    width: state.width(),
    height: state.height(),
    startRow: a.row,
    startColumn: a.col,
    endRow: a.endRow,
    endColumn: a.endCol,
    content: state.contentElement?.outerHTML ?? '',
  };
  for (const [key, value] of Object.entries({
    startRowOffset: a.dy,
    startColumnOffset: a.dx,
    endRowOffset: a.endDy,
    endColumnOffset: a.endDx,
  }))
    if (value) result[key] = value;
  for (const [key, value] of Object.entries(state.props))
    if (key in defaults && value !== defaults[key]) result[key] = value;
  return result;
}

// The DOM parser returns Element; the restore contract stores the original content node as HTML.
export function floatingObjectFromJSON(
  receiver: FloatingObject,
  json: JsonRecord,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FloatingObjectState;
  for (const key of Object.keys(state.props))
    if (json[key] !== undefined) state.props[key] = json[key];
  state.origin =
    json.startRow !== undefined &&
    json.endRow !== undefined &&
    json.startColumn !== undefined &&
    json.endColumn !== undefined
      ? {
          row: Number(json.startRow),
          col: Number(json.startColumn),
          dx: Number(json.startColumnOffset ?? 0),
          dy: Number(json.startRowOffset ?? 0),
          endRow: Number(json.endRow),
          endCol: Number(json.endColumn),
          endDx: Number(json.endColumnOffset ?? 0),
          endDy: Number(json.endRowOffset ?? 0),
        }
      : undefined;
  if (json.content && typeof document !== 'undefined') {
    const template = document.createElement('template');
    template.innerHTML = String(json.content);
    state.contentElement = template.content.firstElementChild as HTMLElement;
  }
}
