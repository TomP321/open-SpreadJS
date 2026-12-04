import { asRecord } from '../object-access.ts';
import type { ComparisonOperator, StringOperator, LogicalOperation } from './type-enums.ts';
import type { DataValueType } from './type-style.ts';

export interface IValueFilter {
    field: string;
    operate: ComparisonOperator | StringOperator;
    value: DataValueType | DataValueType[];
    excludeMatched?: boolean;
    ignoreCase?: boolean;
}

export interface IValueFilterGroup {
    conditions: IFilterOption[];
    operate: LogicalOperation;
}

export type IFilterOption = IValueFilter | IValueFilterGroup;

/** Type guard used by the manager when validating setChartConfig input. */
export function isFilterGroup(filter: IFilterOption): filter is IValueFilterGroup {
    return Array.isArray(asRecord(filter).conditions);
}
