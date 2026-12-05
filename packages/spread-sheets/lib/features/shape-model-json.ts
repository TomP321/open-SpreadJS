import { type JsonRecord } from '../serialization.ts';
import { shapeDefaults } from './shape-defaults.ts';
import { ModelShape } from './shape-model.ts';
import { type ModelShapeState } from './shape-model-state.ts';

export function modelShapeFromShapeJSON(
  receiver: ModelShape,
  json: JsonRecord,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  for (const key of Object.keys(shapeDefaults))
    if (json[key] !== undefined) state._shape[key] = json[key];
  state.applyBaseJSON(json);
}
