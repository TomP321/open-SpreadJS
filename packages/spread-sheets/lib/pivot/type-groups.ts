export interface ICalcFieldInfo {
  fieldName: string;
  formula: string;
}
export interface ICalcItemInfo {
  sourceName: string;
  calcItemName: string;
  formula: string;
  priority: number;
}
export interface IDateGroupInfo {
  start?: Date;
  end?: Date;
  by: number;
  groupInterval?: number;
}
export interface IDateGroupsInfo {
  originFieldName: string;
  dateGroups: IDateGroupInfo[];
}
export interface INumberGroupInfo {
  originFieldName: string;
  numberGroup: { start?: number; end?: number; by: number };
}
export interface ITextGroupInfo {
  originFieldName: string;
  textGroup: {
    fieldName: string;
    groupItems: Record<string, (string | number)[]>;
  };
}
