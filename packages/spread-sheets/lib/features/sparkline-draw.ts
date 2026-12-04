/**
 * Cell renderers for the advanced formula sparklines (`=SCATTERSPARKLINE(...)`,
 * `=BULLETSPARKLINE(...)` and friends). Every glyph here is drawn with our own
 * canvas paths; positions and colours follow the trial's observable rendering,
 * and the records read here are the trial's value records (see sparkline-ex.ts).
 */
export { drawSparklineRecord } from './sparkline-draw-dispatch.ts';
export type { JsonRecord } from '../serialization.ts';
