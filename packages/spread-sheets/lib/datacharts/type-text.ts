import type { HAlign, FontStyle, TextOverflow } from './type-enums.ts';
import type { IPaddingOption, ColorOptions } from './type-style.ts';

export interface ITextStyleOption {
    alignment?: HAlign;
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: FontStyle;
    fontWeight?: string;
    opacity?: number;
    overflow?: TextOverflow;
}

export interface ILabelStyleOption {
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: FontStyle;
    fontWeight?: string;
    opacity?: number;
    overflow?: TextOverflow;
    padding?: IPaddingOption;
}

export interface ITitleStyleOption {
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: FontStyle;
    fontWeight?: string;
    opacity?: number;
    padding?: IPaddingOption;
}

export interface ITextDecorationOption {
    lineThrough?: boolean;
    overline?: boolean;
    underline?: boolean;
}

export interface IToolTipStyleOption {
    fill?: ColorOptions;
    stroke?: ColorOptions;
    strokeWidth?: number;
    fillOpacity?: number;
    strokeOpacity?: number;
}

export interface IToolTipTextStyleOption {
    color?: string;
    fontFamily?: string;
    fontSize?: number;
    fontStyle?: FontStyle;
    fontWeight?: string;
    opacity?: number;
    textDecoration?: ITextDecorationOption;
}
