export interface ContextSubItem {
  id?: string;
  label: string;
  disabled?: boolean;
  icon?: string;
  action: () => void;
  /** TASK 156: name of this row in the public `spread.contextMenu.menuData`. */ menuName?: string;
}
export interface ContextItem {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: string;
  separator?: boolean;
  shortcut?: string;
  action?: () => void;
  submenu?: ContextSubItem[];
  /** Present on the "Paste Options:" icon row (rendered as 6 icon buttons). */
  pasteRow?: {
    id: string;
    icon: string;
    title: string;
    action: () => void;
    menuName?: string;
  }[];
  /**
   * TASK 156 item 5: identity of this row in the public `spread.contextMenu.menuData` (the names
   * the reference Designer registers there). `applyMenuData` consults menuData: a removed entry
   * hides the row, `text` renames it, `disable` greys it out — exactly what the trial does.
   */
  menuName?: string;
}
export interface ContextMenuState {
  kind: 'cell' | 'row' | 'col' | 'corner' | 'tab' | 'shape' | 'chart';
  row: number;
  col: number;
  objectName?: string;
  tabIndex?: number;
}

export type ClipboardMode = 'none' | 'copy' | 'cut';
export type ContextAction = (action: () => void) => () => void;
export type ClipboardHead = (pasteSpecial: boolean) => ContextItem[];
