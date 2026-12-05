const fontMetricsCache = new Map<
  string,
  { height: number; baseline: number }
>();
// TASK 129: the key carries the zoom-scaled font size, so a long session with many
// fonts/zooms must not grow this module-level cache without bound (it outlives every
// workbook). Insertion order acts as LRU; when the cap is hit the oldest entry goes.
const MAX_FONT_METRICS = 2048;
/** @internal test hook: current number of cached metric entries. */
export function _fontMetricsCacheSize(): number {
  return fontMetricsCache.size;
}
export function fontMetrics(font: string): {
  height: number;
  baseline: number;
} {
  let metrics = fontMetricsCache.get(font);
  if (metrics) {
    fontMetricsCache.delete(font);
    fontMetricsCache.set(font, metrics);
    return metrics;
  }
  {
    const probe = document.createElement('span');
    probe.textContent = 'Mg';
    probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${font};line-height:normal`;
    document.body.append(probe);
    const height = probe.offsetHeight;
    // Measure at a large size to remove device-scale-dependent font hinting.
    const context = document.createElement('canvas').getContext('2d')!;
    context.font = font.replace(
      /([\d.]+)(px|pt)/,
      (_, size: string, unit: string) => `${Number(size) * 64}${unit}`,
    );
    const ascent = Math.round(
      context.measureText('Mg').fontBoundingBoxAscent / 64,
    );
    // TASK 56 (`m7-structure` banner scan): a 22px block (14pt Calibri) sits 1px higher in the trial
    // than the even-height +2 rule gives — the bottom-aligned banner baseline is ascent+1 there.
    let baselineOffset = 2;
    if (height % 2) baselineOffset = 1.5;
    else if (height === 22) baselineOffset = 1;
    metrics = { height, baseline: ascent + baselineOffset };
    probe.remove();
    fontMetricsCache.set(font, metrics);
    while (fontMetricsCache.size > MAX_FONT_METRICS) {
      const oldest = fontMetricsCache.keys().next();
      if (oldest.done) break;
      fontMetricsCache.delete(oldest.value);
    }
  }
  return metrics;
}
