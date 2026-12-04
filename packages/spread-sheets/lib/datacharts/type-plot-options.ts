import type { IFormatOption } from './type-axis.ts';
import type { IStyleOption, IPaddingOption } from './type-style.ts';
import type { ITextStyleOption, IToolTipStyleOption, IToolTipTextStyleOption } from './type-text.ts';
import type { IConnectingLineStyle, IDataPointStyleOption, IAnimationOption } from './type-marks.ts';
import type { OverlappingLabels, TextPosition, FunnelType, Orientation, LineAspect } from './type-enums.ts';

export interface IPlotConfigTextOption {
    template?: string;
    format?: IFormatOption;
    style?: IStyleOption;
    textStyle?: ITextStyleOption;
    connectingLineStyle?: IConnectingLineStyle;
    maxWidth?: number;
    offset?: number;
    overlappingLabels?: OverlappingLabels;
    position?: TextPosition;
}

export interface IPlotConfigTooltipOption {
    style?: IToolTipStyleOption;
    textStyle?: IToolTipTextStyleOption;
}

export interface IPlotConfigTrellisOption {
    style?: IStyleOption;
    textStyle?: ITextStyleOption;
    hoverStyle?: ITextStyleOption;
    padding?: IPaddingOption;
    includeAxesInCells?: boolean;
    includeEmptyCells?: boolean;
}

export interface IFunnelOption {
    funnelType?: FunnelType;
    /** @deprecated shape is determined by the data */
    topWidth?: number;
    /** @deprecated shape is determined by the data */
    bottomWidth?: number;
    /** @deprecated shape is determined by the data */
    neckHeight?: number;
    orientation?: Orientation;
    reversed?: boolean;
}

export interface IWaterfallOption {
    showTotal?: boolean;
    totalLabel?: string;
    orientation?: Orientation;
    connectingLineStyle?: IStyleOption;
}

export interface ITreemapHeaderOption {
    template?: string;
    textStyle?: ITextStyleOption;
}

export interface ITreemapOption {
    header?: ITreemapHeaderOption;
}

export interface IPlotConfigOption {
    hoverStyle?: IDataPointStyleOption;
    innerRadius?: number;
    outerRadius?: number;
    lineAspect?: LineAspect;
    palette?: string[];
    usePositiveNegativeColors?: boolean;
    startAngle?: number;
    style?: IDataPointStyleOption;
    /** @deprecated use the plot `type` instead */
    swapAxes?: boolean;
    sweep?: number;
    symbols?: boolean;
    text?: IPlotConfigTextOption[];
    tooltip?: IPlotConfigTooltipOption[];
    hoverAnimation?: IAnimationOption;
    updateAnimation?: IAnimationOption;
    funnel?: IFunnelOption;
    waterfall?: IWaterfallOption;
    treemap?: ITreemapOption;
    trellis?: IPlotConfigTrellisOption;
}
