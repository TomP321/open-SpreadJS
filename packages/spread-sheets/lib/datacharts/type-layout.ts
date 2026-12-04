import type { LegendType, LegendPosition, HAlign, VAlign } from './type-enums.ts';
import type { ITextStyleOption } from './type-text.ts';
import type { IPaddingOption, IStyleOption, ColorOptions } from './type-style.ts';
import type { IAxisOption, IValueOption } from './type-axis.ts';

export interface IConfigLegendOption {
    wrapping?: boolean;
}

export interface ILegendOptions {
    title?: string;
    type?: LegendType;
    height?: number;
    width?: number;
    maxHeight?: number;
    maxWidth?: number;
    position?: LegendPosition;
    textStyle?: ITextStyleOption;
    hAlign?: HAlign;
    vAlign?: VAlign;
    padding?: IPaddingOption;
}

export interface IPlotAreaOption {
    axes?: IAxisOption[];
    column?: number;
    padding?: IPaddingOption;
    row?: number;
    textStyle?: ITextStyleOption;
    legends?: ILegendOptions[];
    legend?: IConfigLegendOption;
}

export interface IPlotAreaLayoutOption {
    columnWidths?: IValueOption[];
    rowHeights?: IValueOption[];
}

export interface IHeaderOption {
    title?: string;
    textStyle?: ITextStyleOption;
    padding?: IPaddingOption;
    style?: IStyleOption;
}

export interface IPaletteItemOption {
    color: ColorOptions;
}

export interface IConfigOption {
    dvStyle?: IStyleOption;
    palette?: IPaletteItemOption[];
    plotAreaLayout?: IPlotAreaLayoutOption;
    plotAreas?: IPlotAreaOption[];
    style?: IStyleOption;
    textStyle?: ITextStyleOption;
    header?: IHeaderOption;
}
