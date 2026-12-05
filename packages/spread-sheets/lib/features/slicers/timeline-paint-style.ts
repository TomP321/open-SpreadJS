import { asRecord } from '../../object-access.ts';
import { resolveSlicerColor } from './styles.ts';
import type { SlicerStyle } from './styles.ts';
import { canvasFont } from './paint.ts';

interface Resolved {
  back: unknown;
  fore: string;
  font: string;
  border: string;
}

export function parts(style: SlicerStyle, key: string, zoom: number): Resolved {
  const json = style.info?.(key)?.toJSON?.() ?? {};
  const border = asRecord(json.borderLeft ?? {});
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
    // Preserve the raw gradient shape and its optional stop list.
    const grad = value as {
      degree?: number;
      stops?: { position: number; color: string }[];
    };
    return {
      ...grad,
      stops: (grad.stops ?? []).map((stop) => ({
        ...stop,
        color: resolveSlicerColor(stop.color),
      })),
    };
  }
  return value;
}
