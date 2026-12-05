import type { JsonRecord } from './types.ts';
import { TEXT_COLOR } from './defaults.ts';
import { userColorToObject } from './tokens.ts';
import { firstText, rPrOf, richText, setTxSize } from './accessors-text.ts';

export function setAxes(space: JsonRecord, options: JsonRecord): void {
  const axes: JsonRecord[] = (space.chart.plotArea.axes ??= []);
  // Trial behaviour: every axes() call drops the numeric overrides that were
  // set by earlier calls (scaling.min/max and majorUnit come back as null).
  for (const axis of axes) {
    axis.scaling = { orientation: Number(axis.scaling?.orientation ?? 1) };
    delete axis.majorUnit;
    delete axis.minorUnit;
  }
  for (const [key, rawValue] of Object.entries(options ?? {})) {
    const value: JsonRecord = rawValue;
    const secondary = key.startsWith('secondary');
    const category = key.endsWith('Category');
    const axis = axes.find(
      (a) =>
        (Number(a.AxisGroup) === 1) === secondary &&
        (Number(a.axisType) === 0) === category,
    );
    if (!axis) continue;
    if (value.visible !== undefined) axis.delete = !value.visible;
    if (value.tickLabelPosition !== undefined)
      axis.tickLblPos = Number(value.tickLabelPosition);
    if (value.majorTickPosition !== undefined)
      axis.majorTickMark = Number(value.majorTickPosition);
    if (value.minorTickPosition !== undefined)
      axis.minorTickMark = Number(value.minorTickPosition);
    if (value.format !== undefined)
      axis.numFmt = {
        ...(axis.numFmt ?? {}),
        formatCode: String(value.format),
        sourceLinked: axis.numFmt?.sourceLinked ?? false,
      };
    if (value.numberFormatLinked !== undefined)
      axis.numFmt = {
        ...(axis.numFmt ?? {}),
        sourceLinked: !!value.numberFormatLinked,
      };
    if (value.majorUnit !== undefined) axis.majorUnit = Number(value.majorUnit);
    if (value.minorUnit !== undefined) axis.minorUnit = Number(value.minorUnit);
    if (value.min !== undefined)
      axis.scaling = { ...(axis.scaling ?? {}), min: Number(value.min) };
    if (value.max !== undefined)
      axis.scaling = { ...(axis.scaling ?? {}), max: Number(value.max) };
    if (value.scaling?.orientation !== undefined)
      axis.scaling = {
        ...(axis.scaling ?? {}),
        orientation: Number(value.scaling.orientation) === 1 ? 0 : 1,
      };
    if (value.scaling?.logBase !== undefined)
      axis.scaling = {
        ...(axis.scaling ?? {}),
        logBase: Number(value.scaling.logBase),
      };
    if (value.crossPoint !== undefined) {
      if (value.crossPoint === 'auto') axis.crosses = 1;
      else axis.crosses = value.crossPoint === 'min' ? 2 : 3;
    }
    if (value.majorGridLine) {
      const grid: JsonRecord = value.majorGridLine;
      if (grid.visible === false) delete axis.majorGridlines;
      else {
        const node = (axis.majorGridlines ??= {
          spPr: {
            ln: { solidFill: { srgbClr: { val: [217, 217, 217] } }, w: 1 },
            effectLst: {},
          },
        });
        const ln = (node.spPr.ln ??= {});
        if (grid.width !== undefined) ln.w = Number(grid.width);
        if (grid.color !== undefined) {
          const obj = userColorToObject(grid.color);
          if (obj) {
            delete ln.noFill;
            ln.solidFill = obj;
          }
        }
      }
    }
    if (value.minorGridLine) {
      const grid: JsonRecord = value.minorGridLine;
      if (grid.visible === false) delete axis.minorGridlines;
      else {
        const node = (axis.minorGridlines ??= {
          spPr: {
            ln: { solidFill: { srgbClr: { val: [242, 242, 242] } }, w: 1 },
            effectLst: {},
          },
        });
        const ln = (node.spPr.ln ??= {});
        if (grid.width !== undefined) ln.w = Number(grid.width);
        if (grid.color !== undefined) {
          const obj = userColorToObject(grid.color);
          if (obj) {
            delete ln.noFill;
            ln.solidFill = obj;
          }
        }
      }
    }
    if (value.lineStyle) {
      const line: JsonRecord = value.lineStyle;
      axis.spPr = axis.spPr ?? {};
      axis.spPr.ln = axis.spPr.ln ?? {};
      if (line.width !== undefined) axis.spPr.ln.w = Number(line.width);
      if (line.color !== undefined) {
        const obj = userColorToObject(line.color);
        if (obj) {
          delete axis.spPr.ln.noFill;
          axis.spPr.ln.solidFill = obj;
        } else if (line.color === '' || line.color === 'transparent') {
          delete axis.spPr.ln.solidFill;
          axis.spPr.ln.noFill = true;
        }
      }
    }
    if (value.style?.fontSize !== undefined)
      setTxSize(axis.txPr, Number(value.style.fontSize));
    if (value.style?.color !== undefined) {
      const obj = userColorToObject(value.style.color);
      if (obj && axis.txPr?.p?.[0]) {
        const p = axis.txPr.p[0];
        for (const target of [p.elements?.[0]?.rPr, p.pPr?.defRPr])
          if (target) target.solidFill = JSON.parse(JSON.stringify(obj));
      }
    }
    if (
      value.title &&
      (value.title.text !== undefined ||
        value.title.fontSize !== undefined ||
        value.title.color !== undefined ||
        value.title.bold !== undefined)
    ) {
      axis.title = axis.title ?? {};
      axis.title.overlay = false;
      const oldRPr = rPrOf(axis.title.tx?.rich ?? axis.title.txPr);
      const sz =
        value.title.fontSize !== undefined
          ? Number(value.title.fontSize)
          : undefined;
      const colorObj =
        value.title.color !== undefined
          ? (userColorToObject(value.title.color) ?? {
              schemeClr: { ...TEXT_COLOR },
            })
          : (oldRPr?.solidFill ?? { schemeClr: { ...TEXT_COLOR } });
      const text =
        value.title.text !== undefined
          ? String(value.title.text)
          : firstText(axis.title.tx?.rich ?? axis.title.txPr);
      axis.title.tx = { rich: richText(space, text, sz, colorObj) };
      delete axis.title.txPr;
    }
  }
}
