import { ModelShape } from './shape-model.ts';
import { GroupShape } from './shape-group.ts';

/** A top-level entry of the shape collection: a shape handle or a group handle (TASK 81). */
export type TopShape = ModelShape | GroupShape;
