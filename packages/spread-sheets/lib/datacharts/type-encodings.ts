import type { Aggregate, OrderType, DateMode } from './type-enums.ts';
import type { IFilterOption } from './type-filters.ts';

export interface IFieldBasicOption {
    field: string;
    displayName?: string;
}

export interface ISortEncodingOption {
    field: string;
    aggregate?: Aggregate;
    order?: OrderType;
}

export interface ICategoryEncodingOption extends IFieldBasicOption {
    sort?: ISortEncodingOption;
    dateMode?: DateMode;
    child?: ICategoryEncodingOption;
}

export interface IColorEncodingOption extends IFieldBasicOption {
    aggregate?: Aggregate;
}

export interface IContentEncodingOption extends IFieldBasicOption {
    aggregate?: Aggregate;
}

export interface IValueEncodingOption extends IFieldBasicOption {
    aggregate?: Aggregate;
}

export interface IRangeVectorsOption {
    lower?: IFieldBasicOption;
    upper?: IFieldBasicOption;
}

export interface IRangeValueEncodingOption {
    vectors?: IRangeVectorsOption;
    aggregate?: Aggregate;
}

export interface IStockVectorsOption {
    high?: IFieldBasicOption;
    low?: IFieldBasicOption;
    open?: IFieldBasicOption;
    close?: IFieldBasicOption;
}

export interface IStockValueEncodingOption {
    vectors?: IStockVectorsOption;
}

export interface ITrellisEncodingOption extends IFieldBasicOption {
    sort?: ISortEncodingOption;
    child?: ITrellisEncodingOption;
}

export interface IPlotEncodingsOption {
    values?:
        | IValueEncodingOption[]
        | IRangeValueEncodingOption[]
        | IStockValueEncodingOption[];
    category?: ICategoryEncodingOption;
    details?: IFieldBasicOption[];
    color?: IColorEncodingOption;
    size?: IFieldBasicOption;
    tooltip?: IContentEncodingOption[];
    filter?: IFilterOption;
    row?: ITrellisEncodingOption;
    column?: ITrellisEncodingOption;
}
