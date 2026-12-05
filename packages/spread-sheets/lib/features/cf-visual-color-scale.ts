import type { ConditionalFormats } from './conditional-formatting.ts';
import type { ScaleRule } from './cf-scale-rule.ts';
import { type CFRuleVisual } from './cf-visual-types.ts';
import { conditionalFormatsState } from './cf-collection-state.ts';
import { RuleType } from './cf-base.ts';
import { mixColor } from '../colors.ts';
import { scaleValue } from './cf-scale-statistics.ts';

export function colorScaleVisual(
  this: ConditionalFormats,
  type: number,
  scale: ScaleRule,
  values: number[],
  value: number,
  min: number,
  max: number,
  visual: CFRuleVisual | null,
): CFRuleVisual {
  const state = conditionalFormatsState(this);
  const fraction = (value - min) / (max - min);
  if (type === RuleType.twoScaleRule)
    // TASK 115 (trial probe, live Designer 2026-11-26): a TWO-colour scale normalises
    // its endpoint colours (min 'red' answers 'rgba(255,0,0,1)') and floors the channel
    // mix (0.5 between red and green answers 127, not 128); the verbatim stored string
    // is a THREE-scale outer-anchor behaviour only.
    visual = {
      ...(visual ?? {}),
      backColor: mixColor(
        String(scale.minColor()),
        String(scale.maxColor()),
        fraction,
        Math.floor,
      ),
    };
  else {
    const mid = scaleValue(
      state.sheet,
      scale,
      values,
      Number(scale.midType()),
      scale.midValue(),
      false,
    );
    // TASK 115 (official trial probe): the three cfvo anchors are (value, colour) pairs
    // that the reference SORTS by value before interpolating — `num 1 / max / percent 25`
    // on data 1..5 renders red@1, mid@2, max@5 (percent < data max), which positional
    // segmenting cannot reproduce. With anchors in natural order this equals the classic
    // two-segment formula, so normal files are unaffected.
    // TASK 115 (official trial probe): the reference sorts the three cfvo VALUES by
    // magnitude and applies the colours in SLOT order (min/mid/max colour strings as
    // given) — probe ours-cf: cfvos num 1 / max(=5) / percent 25(=2) with colours
    // red/yellow/green render red@1, yellow@2, green@5. With anchors in natural order
    // this equals the classic two-segment formula, so normal files are unaffected.
    const colorsBySlot = [
      String(scale.minColor()),
      String(scale.midColor()),
      String(scale.maxColor()),
    ];
    const ranked: [number, string][] = [min, mid, max]
      .slice()
      .sort((a, b) => a - b)
      .map((v, k) => [v, colorsBySlot[k]]);
    let color = ranked[0][1];
    if (value >= ranked[ranked.length - 1][0])
      color = ranked[ranked.length - 1][1];
    else if (value > ranked[0][0])
      for (let k = 1; k < ranked.length; k++)
        if (value <= ranked[k][0]) {
          // The reference answers the stored colour STRING only at the OUTER anchors and
          // a mixed rgba everywhere else — including AT the mid anchor (probe
          // colorsPercentMid: mid cell = rgba(255,255,0,1), not the '#ffff00' string).
          color = mixColor(
            ranked[k - 1][1],
            ranked[k][1],
            ranked[k][0] === ranked[k - 1][0]
              ? 1
              : (value - ranked[k - 1][0]) / (ranked[k][0] - ranked[k - 1][0]),
            Math.floor,
          );
          break;
        }
    visual = { ...(visual ?? {}), backColor: color };
  }
  return visual;
}
