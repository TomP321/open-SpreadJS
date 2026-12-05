import type React from 'react';

/** Default workbook palette (used when the theme API is unavailable). */
const BASE_PALETTE: Record<string, string> = {
  'background 1': '#ffffff',
  'text 1': '#000000',
  'background 2': '#44546a',
  'text 2': '#44546a',
  'accent 1': '#4472c4',
  'accent 2': '#ed7d31',
  'accent 3': '#a5a5a5',
  'accent 4': '#ffc000',
  'accent 5': '#5b9bd5',
  'accent 6': '#70ad47',
};

function schemeColor(
  scheme: { getColor(name: string): string } | null,
  name: string,
): string {
  try {
    return scheme
      ? scheme.getColor(name)
      : (BASE_PALETTE[name.toLowerCase()] ?? '#888888');
  } catch {
    return BASE_PALETTE[name.toLowerCase()] ?? '#888888';
  }
}

function mixLightness(hex: string, tint: number): string {
  const rgb = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!rgb) return hex;
  const parts = rgb.slice(1).map((part) => Number.parseInt(part, 16) / 255);
  const shifted = parts.map((channel) => {
    const light =
      tint > 0 ? channel + (1 - channel) * tint : channel * (1 + tint);
    return Math.round(Math.max(0, Math.min(1, light)) * 255)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${shifted.join('')}`;
}

/**
 * Resolve one pivot color token (`Accent 1 -25`, `Text 1`, `#rrggbb`) to a CSS
 * color. The tint scaling matches how the core resolves the same tokens when
 * painting the pivot cells.
 */
function pivotColor(
  value: unknown,
  scheme: { getColor(name: string): string } | null,
): string | undefined {
  const text = String(value ?? '').trim();
  if (!text) return undefined;
  if (/^#/.test(text)) return text;
  const match =
    /^(background\s+[12]|text\s+[12]|accent\s+[1-6])(?:\s+(-?\d+(?:\.\d+)?))?$/i.exec(
      text,
    );
  if (!match) return undefined;
  const base = schemeColor(scheme, match[1]!.toLowerCase());
  const tint = Number(match[2] ?? 0) / 100;
  return tint ? mixLightness(base, tint) : base;
}

/** One gallery thumbnail: a mini pivot grid painted with the theme's slots
 *  (61x49 like the trial's canvas tiles: header band, banded rows, first column). */
export interface PivotStyleThumbProps {
  json: Record<string, unknown>;
  scheme: { getColor(name: string): string } | null;
}

export const PivotStyleThumb: React.FC<PivotStyleThumbProps> = ({
  json,
  scheme,
}) => {
  // Theme JSON is typed as unknown by slot; the pivot serializer supplies style objects.
  // Preserve the existing nullish fallback and property access for sparse slots.
  const slot = (name: string): Record<string, unknown> =>
    (json[name] ?? {}) as Record<string, unknown>;
  const header = pivotColor(slot('headerRowStyle').backColor, scheme);
  const firstColumn = pivotColor(slot('firstColumnStyle').backColor, scheme);
  const stripe = pivotColor(slot('firstRowStripeStyle').backColor, scheme);
  const ink =
    pivotColor(slot('wholeTableStyle').foreColor, scheme) ?? '#222222';
  const cols = 4,
    rows = 8,
    cw = 15,
    ch = 6;
  const cells: React.ReactElement[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let fill = '#ffffff';
      if (row === 0 && header) fill = header;
      else if (col === 0 && firstColumn) fill = firstColumn;
      else if (stripe && row % 2 === 1) fill = stripe;
      cells.push(
        <rect
          key={`c-${row}-${col}`}
          x={col * cw}
          y={row * ch}
          width={cw}
          height={ch}
          fill={fill}
          stroke="#d9d9d9"
          strokeWidth={0.4}
        />,
      );
    }
    if (row > 0)
      for (let col = 1; col < cols; col++)
        cells.push(
          <line
            key={`m-${row}-${col}`}
            x1={col * cw + 2}
            y1={row * ch + ch / 2}
            x2={col * cw + cw - 4}
            y2={row * ch + ch / 2}
            stroke={ink}
            strokeWidth={0.9}
            opacity={0.5}
          />,
        );
  }
  return (
    <svg
      width={61}
      height={49}
      viewBox={`0 0 ${cols * cw} ${rows * ch}`}
      aria-hidden="true"
      className="gc-pivot-style-thumb"
    >
      {cells}
    </svg>
  );
};
