import type { GC } from '@mescius/spread-sheets';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Sheet } from './shared.ts';
import { repaint } from './shared.ts';
import { activeFormulaSparkline, activeSparkline, selectedSparklines } from './spark-selection.ts';
import { sparklineShowFlags, sparklineTypeCommands, updateSparkSetting } from './spark-settings.ts';
import type { SparkGroup } from './spark-types.ts';
import { pixelsOf, pointsOf, showSparklineWeightDialog, weightPoints } from './spark-weight.ts';

export function executeSparklineCommand(d: Designer, name: string, value: unknown, sheet: Sheet): boolean {
  /* ---- Sparkline ---- */
  if (name in sparklineTypeCommands) {
    for (const spark of selectedSparklines(d)) spark.sparklineType(sparklineTypeCommands[name]);
    repaint(d);
    return true;
  }
  if (name in sparklineShowFlags) {
    for (const spark of selectedSparklines(d)) {
      const setting = spark.setting() as GC.Spread.Sheets.Sparklines.SparklineSetting;
      const key = sparklineShowFlags[name];
      updateSparkSetting(spark, { [key]: !(setting.options as Record<string, unknown>)?.[key] });
    }
    repaint(d);
    return true;
  }
  if (name === 'sparklineColor' || name === 'sparklineMarkerColor') {
    const key = name === 'sparklineColor' ? 'seriesColor' : 'markersColor';
    /* The ribbon color-picker popup (ColorMenu) hands the picked colour to the
     * command as its value, exactly like Font/Background Color on Home. */
    const color = typeof value === 'string' ? value : '';
    for (const spark of selectedSparklines(d)) updateSparkSetting(spark, { [key]: color });
    repaint(d);
    return true;
  }
  if (name === 'sparklineWeight') {
    const points = weightPoints(value);
    if (points === 'custom') {
      const spark = activeSparkline(d) ?? selectedSparklines(d)[0];
      showSparklineWeightDialog(d, pointsOf(Number((spark?.setting() as GC.Spread.Sheets.Sparklines.SparklineSetting | undefined)?.options?.lineWeight ?? 1)));
      return true;
    }
    if (points === null) return true;
    const weight = pixelsOf(points);
    for (const spark of selectedSparklines(d)) updateSparkSetting(spark, { lineWeight: weight });
    repaint(d);
    return true;
  }
  if (name === 'sparklineGroup') {
    const sparks = selectedSparklines(d);
    if (sparks.length > 1) sheet.groupSparkline(sparks as never);
    repaint(d);
    return true;
  }
  if (name === 'sparklineUnGroup') {
    const spark = activeSparkline(d) ?? selectedSparklines(d)[0];
    const group = spark ? (spark.group() as SparkGroup) : null;
    if (group) sheet.ungroupSparkline(group as never);
    repaint(d);
    return true;
  }
  if (name === 'clearSparkline' || name === 'clearSelectedSparkline') {
    for (const spark of selectedSparklines(d)) sheet.removeSparkline(spark.row, spark.column);
    repaint(d);
    return true;
  }
  if (name === 'clearSelectedSparklineGroups') {
    const groups = new Set(selectedSparklines(d).map((spark) => spark.group() as SparkGroup));
    for (const group of groups) for (const spark of [...(group?._members ?? [])]) sheet.removeSparkline(spark.row, spark.column);
    repaint(d);
    return true;
  }
  if (name === 'formulaSparklineSetting') {
    const function_name = activeFormulaSparkline(d) ?? 'LINESPARKLINE';
    d.showSparklineDialog(function_name);
    return true;
  }
  return false;
}
