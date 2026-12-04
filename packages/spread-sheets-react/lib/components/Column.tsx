import type { FC } from 'react';
import type { ColumnProp } from '../props.ts';

/**
 * Configures a column of the parent Worksheet without creating a DOM element.
 * Children of Worksheet determine column indices in order, starting at zero.
 * @example
 * <Worksheet><Column width={120} headerText="Amount" /></Worksheet>
 */
export const Column: FC<ColumnProp> = () => null;
