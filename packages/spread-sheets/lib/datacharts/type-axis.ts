import type { ValueOptionType, ValueScaleType, DateMode, FormatType, AxisType, AxisPosition, OverlappingLabels, TickMark } from './type-enums.ts';
import type { ITextStyleOption, ILabelStyleOption, ITitleStyleOption } from './type-text.ts';
import type { IStyleOption, ILineStyle } from './type-style.ts';

export interface IValueOption {
    type?: ValueOptionType;
    value?: number;
}

export interface IValueScaleOption {
    type?: ValueScaleType;
}

export interface IAxisUnitOption {
    dateMode?: DateMode;
    value?: number;
}

export interface IFormatOption {
    type?: FormatType;
    value: string;
}

export interface IAxisOption {
    type?: AxisType;
    labels?: boolean;
    axisLine?: boolean;
    reversed?: boolean;
    title?: string;
    max?: IValueOption;
    min?: IValueOption;
    position?: AxisPosition;
    origin?: number;
    format?: IFormatOption | IFormatOption[];
    majorUnit?: IAxisUnitOption;
    overlappingLabels?: OverlappingLabels;
    dateMode?: DateMode;
    hoverStyle?: ITextStyleOption;
    labelAngle?: number[];
    labelStyle?: ILabelStyleOption;
    logBase?: number;
    majorGrid?: boolean;
    majorTickSize?: number;
    majorTicks?: TickMark;
    minorGrid?: boolean;
    minorTickSize?: number;
    minorTicks?: TickMark;
    minorUnit?: IAxisUnitOption;
    scale?: IValueScaleOption;
    style?: IStyleOption;
    titleStyle?: ITitleStyleOption;
    lineStyle?: ILineStyle;
    majorGridStyle?: ILineStyle;
    majorTickStyle?: ILineStyle;
    minorGridStyle?: ILineStyle;
    minorTickStyle?: ILineStyle;
    plots?: string[];
}
