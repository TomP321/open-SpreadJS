/**
 * Voce di una lista di comando: testo, valore (anche non testuale), icona e metadati opzionali.
 * @example
 * const item: IListItemData = { text: 'Dieci', value: 10 };
 */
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

/**
 * Voce di lista che può contenere altre voci attraverso items.
 * @example
 * const item: IListSubItemData = { text: 'Numeri', items: [{ value: 10 }] };
 */
export interface IListSubItemData extends IListItemData {
  items?: IListSubItemData[];
}

/**
 * Gruppo di voci di menu o galleria che può dichiarare i figli tramite children.
 * @example
 * const group: IListGroupItemData = { text: 'Valori', children: [{ value: 10 }] };
 */
export interface IListGroupItemData extends IListSubItemData {
  children?: IListSubItemData[];
}

/**
 * Descrive una palette nominata, con colori organizzati in righe. È un tipo descrittivo, non un metodo di registrazione.
 * @example
 * const palette: IColorGroup = { name: 'Base', colors: [['#000000', '#ffffff']] };
 */
export interface IColorGroup {
  name: string;
  colors: string[][];
}
