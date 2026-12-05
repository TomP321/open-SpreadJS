/**
 * Identificativo della categoria di icona colore: testo, sfondo o sparkline.
 * @example
 * const icon: IconType = 'foreColor';
 */
export type IconType = 'foreColor' | 'backColor' | 'sparklineColor';
/**
 * Categoria testuale di formato numerico. Non è il tipo delle regole di formattazione condizionale del workbook.
 * @example
 * const format: RuleType = 'Currency';
 */
export type RuleType = 'Defaults' | 'Float' | 'Currency' | 'Percent';
