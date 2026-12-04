import { resolveSlicerColor } from './styles.ts';
import type { SlicerStyle } from './styles.ts';
import type { JsonRecord } from '../../serialization.ts';
import { canvasFont } from './paint.ts';

interface Resolved { back: unknown; fore: string; font: string; border: string }

export function parts(style: SlicerStyle, key: string, zoom: number): Resolved {
  const json = (style.info?.(key)?.toJSON?.() ?? {}) as JsonRecord;
  const border = (json.borderLeft ?? {}) as JsonRecord;
  return {
    back: resolveBack(json.backColor),
    fore: resolveSlicerColor(json.foreColor ?? 'black'),
    font: canvasFont(json, zoom),
    border: resolveSlicerColor(border.borderColor ?? 'transparent'),
  };
}

/** Resolve palette tokens ("Accent 1 60") inside gradient stops too. */
function resolveBack(value: unknown): unknown {
  if (value && typeof value === 'object') {
    const grad = value as { degree?: number; stops?: { position: number; color: string }[] };
    return { ...grad, stops: (grad.stops ?? []).map(stop => ({ ...stop, color: resolveSlicerColor(stop.color) })) };
  }
  return value;
}
