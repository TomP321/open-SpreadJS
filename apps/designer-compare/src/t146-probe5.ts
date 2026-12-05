/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 146 probe 5: describe the shape of DefaultConfig (keys/levels) through the public API.

const D = (): any => (window as any).GC.Spread.Sheets.Designer;

function shape(v: any, depth = 0): any {
  if (v === null || v === undefined) return String(v);
  if (Array.isArray(v))
    return { arr: v.length, first: v.length ? shape(v[0], depth + 1) : null };
  if (typeof v === 'function') return 'fn';
  if (typeof v !== 'object') return typeof v + ':' + String(v).slice(0, 30);
  if (depth > 3) return Object.keys(v).join(',');
  const out: any = {};
  for (const k of Object.keys(v)) out[k] = shape(v[k], depth + 1);
  return out;
}

export function configShape(): any {
  const cfg = D().DefaultConfig;
  return { top: Object.keys(cfg), ribbon: shape(cfg.ribbon, 0) };
}
