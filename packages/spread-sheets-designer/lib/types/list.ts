export interface IListItemData {
  text?: string;
  value?: unknown;
  iconClass?: string;
  className?: string;
  disabled?: boolean;
  visible?: boolean;
  title?: string;
  [key: string]: unknown;
}

export interface IListSubItemData extends IListItemData {
  items?: IListSubItemData[];
}

export interface IListGroupItemData extends IListSubItemData {
  children?: IListSubItemData[];
}

export interface IColorGroup {
  name: string;
  colors: string[][];
}
