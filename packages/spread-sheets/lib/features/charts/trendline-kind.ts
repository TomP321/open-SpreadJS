// Literal numeric discriminants are part of the trendline type contract.
export const TRENDLINE_TYPE = {
  exponential: 0,
  linear: 1,
  logarithmic: 2,
  movingAverage: 3,
  polynomial: 4,
  power: 5,
} as const;

/**
 * The trial's auto-generated trendline name (probe: `Linear(Q1)`,
 * `3period MovingAverage(Q1)` on a series named `Q1`). Stored chartSpace
 * entries carry `name` only when the user set one, so paint and the series
 * getter derive it the same way.
 */
export function autoTrendlineName(
  type: number,
  period: number | undefined,
  seriesName: string,
): string {
  const label =
    Number(type) === TRENDLINE_TYPE.movingAverage
      ? `${Number(period ?? 2)}period MovingAverage`
      : ['', 'Linear', 'Logarithmic', '', 'Polynomial', 'Power'][
          Number(type)
        ] || 'Exponential';
  return `${label}(${seriesName || 'Series'})`;
}
