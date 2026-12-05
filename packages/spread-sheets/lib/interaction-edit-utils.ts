import { getActiveCalcLanguagePackage } from './calc/language-packages.ts';
import { CultureManager } from './culture.ts';
/**
 * TASK 114: the separator the decimal/point key must produce. With an active calc language
 * package its `numberDecimalSeparator` decides (the Italian package: ','), otherwise the
 * current culture's NumberFormat (it-IT: ','); plain en builds stay on '.'.
 */
export function cellDecimalSeparator(): string {
  const pkg = getActiveCalcLanguagePackage();
  if (pkg) return pkg.numberDecimalSeparator;
  return (
    CultureManager.getCultureInfo(CultureManager.culture())?.NumberFormat
      .numberDecimalSeparator ?? '.'
  );
}

/** TASK 136 (battery key ui-hl-only): the trial maps GC.Spread.Sheets.HyperlinkTargetType
 * (blank 0, self 1, parent 2, top 3) onto the window names; a default (0) link opens in a NEW
 * window — the page that owns the sheet never navigates. */
export function hyperlinkTargetName(target: number | undefined): string {
  switch (target) {
    case 1:
      return '_self';
    case 2:
      return '_parent';
    case 3:
      return '_top';
    default:
      return '_blank';
  }
}
