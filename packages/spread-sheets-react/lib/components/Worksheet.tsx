import type { FC } from 'react';
import type { WorksheetProp } from '../props.ts';

/**
 * Descrive un foglio e le sue proprietà iniziali dentro SpreadSheets; non renderizza elementi DOM.
 * Inserisci i marker Column al suo interno per configurare le colonne in ordine.
 * Usa chiavi React stabili quando riordini i fogli, per conservarne i dati.
 * @example
 * <SpreadSheets><Worksheet name="Data" rowCount={50} /></SpreadSheets>
 */
export const Worksheet: FC<WorksheetProp> = () => null;
