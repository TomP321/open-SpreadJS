import type { FC } from 'react';
import type { ColumnProp } from '../props.ts';

/**
 * Configura una colonna del Worksheet padre senza creare un elemento DOM.
 * L’ordine dei figli di Worksheet determina gli indici delle colonne, a partire da zero.
 * @example
 * <Worksheet><Column width={120} headerText="Amount" /></Worksheet>
 */
export const Column: FC<ColumnProp> = () => null;
