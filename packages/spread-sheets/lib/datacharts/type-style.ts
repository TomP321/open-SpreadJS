/** A plain CSS color wrapper, e.g. `{ type: "CssColor", color: "#4f81bd" }`. */
export interface ICssColorOptions {
    type: 'CssColor';
    color?: string;
}

export type ColorOptions = ICssColorOptions;
export type ColorString = string;

export type DataValueType = number | boolean | Date | string | null;

export interface IPaddingOption {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
}

export interface IStyleOption {
    fill?: ColorOptions;
    fillOpacity?: number;
    stroke?: ColorOptions;
    strokeDasharray?: string;
    strokeOpacity?: number;
    strokeWidth?: number;
}

export interface ILineStyle {
    stroke?: ColorOptions;
    strokeWidth?: number;
    strokeDasharray?: string;
    strokeOpacity?: number;
}
