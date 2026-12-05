import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { ACCENT_SOLID } from './defaults.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function applyGalleryComboStyle(receiver: Chart): void {
  const state = chartState(receiver);
  const groups: JsonRecord[] = state._space.chart?.plotArea?.chartGroups ?? [];
  for (const group of groups) {
    const kind = Number(group.chartType);
    const series: JsonRecord[] = group.ser ?? [];
    for (const ser of series) {
      const spPr: JsonRecord = (ser.spPr = ser.spPr ?? {});
      if (spPr.solidFill === undefined)
        spPr.solidFill = ACCENT_SOLID(Number(ser.idx ?? 0) + 1);
      if (kind === GroupType.bar) {
        spPr.ln = {
          solidFill: { srgbClr: { val: [0, 0, 0] } },
          w: 0,
          prstDash: 0,
        };
        ser.extLst = {
          ext: [
            {
              uri: '{6F2FDCE9-48DA-4B69-8628-5D25D57E5C99}',
              dataObject: {
                extDataType: 0,
                spPr: {
                  solidFill: { srgbClr: { val: [255, 255, 255] } },
                  ln: { noFill: true },
                },
              },
            },
          ],
        };
      } else if (kind === GroupType.area) {
        spPr.ln = {
          solidFill: { srgbClr: { val: [0, 0, 0] } },
          w: 0,
          prstDash: 0,
        };
      }
    }
  }
  state._space.chart.dispBlanksAs = 1;
  state._changed();
}
