import type { SymbolShape, AnimationEasing } from './type-enums.ts';
import type { IStyleOption, ILineStyle } from './type-style.ts';

export interface ISymbolStyleOption {
    symbolShape?: SymbolShape;
    symbolSize?: number;
}

export interface IBorderRadius {
    bottomLeft?: number;
    bottomRight?: number;
    topLeft?: number;
    topRight?: number;
}

export interface IBarStyleOption {
    overlap?: number;
    width?: number;
    borderRadius?: IBorderRadius;
}

export interface IDataPointStyleOption extends IStyleOption {
    symbol?: ISymbolStyleOption;
    bar?: IBarStyleOption;
}

export interface IQuadrangleStyleOption {
    leftBorder?: ILineStyle;
    rightBorder?: ILineStyle;
    topBorder?: ILineStyle;
    bottomBorder?: ILineStyle;
}

export interface IConnectingLineStyle {
    stroke?: string;
    strokeWidth?: number;
    strokeDasharray?: string;
    firstLineLength?: number;
    secondLineLength?: number;
}

export interface IAnimationOption {
    duration?: number;
    easing?: AnimationEasing;
    scale?: number;
    startDelay?: number;
}
