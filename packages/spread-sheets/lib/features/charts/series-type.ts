import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';

/** Public ChartType of a group (reverse of the group-code mapping). */
export function groupPublicType(group: JsonRecord): number {
  const markerSymbol = (group.ser?.[0]?.marker ?? {}).symbol;
  const markerOn = markerSymbol !== undefined && markerSymbol !== 4;
  switch (group.chartType) {
    case GroupType.bar:
      if ((group.barDir ?? 1) === 1) {
        if (group.grouping === 3) return 13;
        return group.grouping === 0 && group.overlap === 100 ? 14 : 12;
      }
      if (group.grouping === 3) return 19;
      return group.grouping === 0 && group.overlap === 100 ? 20 : 18;
    case GroupType.line:
      if (group.grouping === 2) return markerOn ? 27 : 24;
      if (group.grouping === 0) return markerOn ? 28 : 25;
      return markerOn ? 26 : 9;
    case GroupType.area:
      if (group.grouping === 2) return 37;
      return group.grouping === 0 ? 38 : 8;
    case GroupType.scatter: {
      const style = Number(group.scatterStyle ?? 2);
      if (style === 5) return markerOn ? 33 : 34;
      if (style === 4) return 34;
      if (style === 1) return markerOn ? 35 : 36;
      // style 2: markers-only (noFill line) vs lines-with-markers (solid line).
      if (!markerOn) return 36;
      return group.ser?.[0]?.spPr?.ln?.noFill ? 1 : 35;
    }
    case GroupType.radar:
      if (group.radarStyle === 2) return 43;
      return markerOn ? 42 : 2;
    case GroupType.bubble:
      return 11;
    case GroupType.stock:
      return 9; // trial reports stock series as line
    case GroupType.pie:
      return 10;
    case GroupType.doughnut:
      return 3;
    default:
      return 12;
  }
}
