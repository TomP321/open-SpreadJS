export interface CFRuleVisual {
  backColor?: string;
  bar?: {
    fraction: number;
    /** Signed position inside the bar area: `(value - anchor) / (max - min)`, where the anchor
     * is zero as soon as the scale crosses zero (task 56 trial measurement). */
    signed: number;
    /** Where the zero line sits inside the bar area, `0..1`. */
    axis: number;
    /** The trial only paints the axis line when the scale reaches negative values. */
    axisVisible: boolean;
    negative: boolean;
    color: string;
    gradient: boolean;
    showBorder: boolean;
    borderColor?: string;
    /** Bar colour for negative values; the trial defaults to a red gradient. */
    negativeColor?: string;
    negativeBorderColor?: string;
    axisColor?: string;
    /** `showBarOnly` hides the cell text. */
    barOnly?: boolean;
    /** `dataBarDirection.rightToLeft` mirrors the bars. */
    rightToLeft?: boolean;
    axisPosition?: number;
  };
  icon?: { iconSetType: number; iconIndex: number; iconOnly: boolean };
}
