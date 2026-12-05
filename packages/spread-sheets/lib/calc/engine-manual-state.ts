import type { CalcEngine } from './engine.ts';
import type { Change } from './engine-types.ts';

/** Internal view for the two methods installed on CalcEngine.prototype that access its private dirty map. */
export type CalcEngineManualState = Omit<CalcEngine, never> & {
  manualDirty: Map<string, Change>;
};
