import type { DesignerApi as Designer } from '../../designer-api.ts';
import { applyStyle } from './style-property.ts';

export function setAlignment(
  d: Designer,
  property: 'hAlign' | 'vAlign',
  value: number,
): void {
  applyStyle(d, property, value);
}

/* Trial (TASK 75 probe): the Orientation gallery writes the `textIndent`/`isVerticalText`
 * defaults next to the angle; `verticalText` writes `isVerticalText:true` with angle 0. */
export function setOrientation(
  d: Designer,
  value: number,
  vertical = false,
): void {
  if (vertical) {
    applyStyle(d, 'isVerticalText', true);
    applyStyle(d, 'textOrientation', 0);
    return;
  }
  applyStyle(d, 'textIndent', 0);
  applyStyle(d, 'isVerticalText', false);
  applyStyle(d, 'textOrientation', value);
}
