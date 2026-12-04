import type { FC } from 'react';
import type { WorksheetProp } from '../props.ts';

/**
 * Describes a sheet and its initial properties inside SpreadSheets; renders no DOM.
 * Place Column markers inside it to configure columns in order. Use stable React
 * keys when reordering sheets to retain their data.
 * @example
 * <SpreadSheets><Worksheet name="Data" rowCount={50} /></SpreadSheets>
 */
export const Worksheet: FC<WorksheetProp> = () => null;
