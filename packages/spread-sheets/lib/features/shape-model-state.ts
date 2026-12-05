import { type WorkbookRenderer } from '../rendering.ts';
import { type JsonRecord } from '../serialization.ts';
import { ModelShape } from './shape-model.ts';

interface ModelShapeMembers {
  _shape: JsonRecord;
  canvas?: HTMLCanvasElement;
  _paintCameraChrome(
    view: WorkbookRenderer | undefined,
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ): void;
  _paintText(ctx: CanvasRenderingContext2D, w: number, h: number): void;
  paintTo(ctx: CanvasRenderingContext2D, w: number, h: number): void;
  baseJSON(): JsonRecord;
  applyBaseJSON(json: JsonRecord): void;
}

export type ModelShapeState = Omit<ModelShape, never> & ModelShapeMembers;
