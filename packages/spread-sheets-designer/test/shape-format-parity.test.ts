/* eslint-disable @typescript-eslint/no-explicit-any */
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { contextualCommandEnabled } from '../lib/contextual-actions.ts';
import { applyShapeState } from '../lib/designer-state/shape-state.ts';
import { executeShapeCommand } from '../lib/designer-shapes/shape-commands.ts';
import {
  SHAPE_STYLE_COUNT,
  SHAPE_STYLE_TILES,
} from '../lib/ribbon/gallery-controls/shape-style-presets.ts';

/** A designer stand-in over a real workbook: `selectedShapes` and chart selection read the sheet. */
function harness(options: {
  shapes?: number;
  selected?: number;
  chart?: boolean;
}) {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  const rectangle = (GC.Spread.Sheets as any).Shapes.AutoShapeType.rectangle;
  const shapes: any[] = [];
  for (let index = 0; index < (options.shapes ?? 0); index++) {
    const shape = (sheet as any).shapes.add(
      `S${index}`,
      rectangle,
      20 + index * 10,
      20,
      60,
      40,
    );
    shape.isSelected(index < (options.selected ?? 0));
    shapes.push(shape);
  }
  if (options.chart) {
    const chart = (sheet as any).charts.add(
      'Chart1',
      (GC.Spread.Sheets as any).Charts.ChartType.columnClustered,
      300,
      200,
      200,
      120,
      'A1:B2',
    );
    chart.isSelected(true);
  }
  const selectedCount = (): number =>
    shapes.filter((shape) => shape.isSelected()).length;
  const designer: any = {
    gc: GC,
    getWorkbook: () => workbook,
    getActiveSheet: () => sheet,
    invalidate: () => undefined,
    hasSelectedShapes: () => selectedCount() > 0,
    selectedShapeCount: selectedCount,
    hasSelectedChart: () =>
      (sheet as any).charts.all().some((chart: any) => chart.isSelected()),
    showChartAltTextDialog: () => {
      designer.altTextShown = true;
    },
  };
  return { designer, shapes, workbook };
}

describe('Shape Format enablement and quick styles', () => {
  it('enables Alt Text, Align and Size for a selected chart, but not Rotate, Group or Change Shape', () => {
    const { designer } = harness({ chart: true });
    for (const name of [
      'shapeAltText',
      'shapeCommandAlign',
      'shapeSnapToGrid',
      'shapeSize',
    ]) {
      const state: any = {};
      const handled = applyShapeState(name, state, designer);
      const enabled = handled
        ? state.enabled
        : contextualCommandEnabled(designer, name);
      expect(enabled, name).toBe(true);
    }
    for (const name of ['shapeRotate', 'changeShape']) {
      const state: any = {};
      applyShapeState(name, state, designer);
      expect(state.enabled, name).toBe(false);
    }
    // The entries of the Align list that need two shapes stay disabled for a chart.
    for (const name of [
      'shapeAlignLeft',
      'shapeAlignCenter',
      'shapeHorizontalDistribute',
    ])
      expect(contextualCommandEnabled(designer, name), name).toBe(false);
    expect(contextualCommandEnabled(designer, 'shapeCommandGroup')).toBe(false);
  });

  it('enables Bring Forward / Send Backward only when another shape can be reordered, and Group for two or more', () => {
    const lone = harness({ shapes: 1, selected: 1 }).designer;
    expect(contextualCommandEnabled(lone, 'bringShapeForwardGroup')).toBe(
      false,
    );
    expect(contextualCommandEnabled(lone, 'sendShapeBackwardGroup')).toBe(
      false,
    );
    expect(contextualCommandEnabled(lone, 'shapeCommandGroup')).toBe(false);
    const several = harness({ shapes: 3, selected: 1 }).designer;
    expect(contextualCommandEnabled(several, 'bringShapeForwardGroup')).toBe(
      true,
    );
    expect(contextualCommandEnabled(several, 'sendShapeBackwardGroup')).toBe(
      true,
    );
    expect(contextualCommandEnabled(several, 'shapeCommandGroup')).toBe(false);
    expect(
      contextualCommandEnabled(
        harness({ shapes: 3, selected: 2 }).designer,
        'shapeCommandGroup',
      ),
    ).toBe(true);
  });

  it('opens the chart Alt Text dialog for Alt Text on a selected chart', () => {
    const { designer } = harness({ chart: true });
    executeShapeCommand(designer, 'shapeAltText');
    expect(designer.altTextShown).toBe(true);
  });

  it('applies each of the 21 quick styles: white fill and accent line first, then accent fill with a darker or white line', () => {
    expect(SHAPE_STYLE_TILES).toHaveLength(SHAPE_STYLE_COUNT);
    const { designer, shapes } = harness({ shapes: 1, selected: 1 });
    for (const tile of SHAPE_STYLE_TILES) {
      executeShapeCommand(designer, tile.command);
      expect(shapes[0].fill().color.toLowerCase(), tile.command).toBe(
        tile.fill,
      );
      expect(shapes[0].line().color.toLowerCase(), tile.command).toBe(
        tile.line,
      );
    }
    expect(SHAPE_STYLE_TILES[1]).toMatchObject({
      fill: '#ffffff',
      line: '#4472c4',
    });
    expect(SHAPE_STYLE_TILES[8]).toMatchObject({
      fill: '#4472c4',
      line: '#2f528f',
    });
    expect(SHAPE_STYLE_TILES[15]).toMatchObject({
      fill: '#4472c4',
      line: '#ffffff',
    });
  });
});
