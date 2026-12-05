import { expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Sparklines } = GC.Spread.Sheets;
const {
  SparklineSetting,
  DataOrientation,
  SparklineType,
  EmptyValueStyle,
  SparklineAxisMinMax,
} = Sparklines;

function recordingContext() {
  const calls = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    moveTo: vi.fn<(x: number, y: number) => void>(),
    lineTo: vi.fn<(x: number, y: number) => void>(),
    stroke: vi.fn(),
    fillRect:
      vi.fn<(x: number, y: number, width: number, height: number) => void>(),
  };
  // The classic painter uses only this subset of CanvasRenderingContext2D.
  const context = calls as unknown as CanvasRenderingContext2D;
  return { context, calls };
}

it('paints gaps, zero points, or connected segments using the public empty-cell enum', () => {
  const sheet = new Workbook().getActiveSheet();
  sheet.setValue(0, 0, 2);
  sheet.setValue(2, 0, 4);
  const setting = new SparklineSetting();
  const spark = sheet.setSparkline(
    3,
    0,
    new Range(0, 0, 3, 1),
    DataOrientation.vertical,
    SparklineType.line,
    setting,
  );

  setting.options.displayEmptyCellsAs = EmptyValueStyle.gaps;
  const gaps = recordingContext();
  spark.paintSparkline(gaps.context, 0, 0, 60, 20);
  expect(gaps.calls.moveTo).toHaveBeenCalledTimes(2);
  expect(gaps.calls.lineTo).not.toHaveBeenCalled();

  setting.options.displayEmptyCellsAs = EmptyValueStyle.zero;
  const zeros = recordingContext();
  spark.paintSparkline(zeros.context, 0, 0, 60, 20);
  expect(zeros.calls.moveTo).toHaveBeenCalledTimes(1);
  expect(zeros.calls.lineTo).toHaveBeenCalledTimes(2);
  expect(zeros.calls.lineTo.mock.calls[0]?.[1]).toBe(15);

  setting.options.displayEmptyCellsAs = EmptyValueStyle.connect;
  const connected = recordingContext();
  spark.paintSparkline(connected.context, 0, 0, 60, 20);
  expect(connected.calls.moveTo).toHaveBeenCalledTimes(1);
  expect(connected.calls.lineTo).toHaveBeenCalledTimes(1);
  expect(connected.calls.lineTo.mock.calls[0]).toEqual(
    gaps.calls.moveTo.mock.calls[1],
  );
});

it('uses group bounds across classic charts or explicit manual bounds', () => {
  const sheet = new Workbook().getActiveSheet();
  sheet.setValue(0, 0, 2);
  sheet.setValue(0, 1, 4);
  sheet.setValue(1, 0, 0);
  sheet.setValue(1, 1, 10);
  const first = sheet.setSparkline(
    0,
    2,
    new Range(0, 0, 1, 2),
    DataOrientation.horizontal,
    SparklineType.line,
  );
  const second = sheet.setSparkline(
    1,
    2,
    new Range(1, 0, 1, 2),
    DataOrientation.horizontal,
    SparklineType.line,
  );
  const group = sheet.groupSparkline([first, second]);
  const settings = group.setting.options;
  function paintWithBounds(mode: number) {
    settings.minAxisType = mode;
    settings.maxAxisType = mode;
    const { context, calls } = recordingContext();
    first.paintSparkline(context, 0, 0, 60, 20);
    return [calls.moveTo.mock.calls[0]?.[1], calls.lineTo.mock.calls[0]?.[1]];
  }
  expect(paintWithBounds(SparklineAxisMinMax.individual)).toEqual([15, 4]);
  const shared = paintWithBounds(SparklineAxisMinMax.group);
  expect(shared[0]).toBeCloseTo(12.8);
  expect(shared[1]).toBeCloseTo(10.6);
  settings.manualMin = 0;
  settings.manualMax = 20;
  const manual = paintWithBounds(SparklineAxisMinMax.custom);
  expect(manual[0]).toBeCloseTo(13.9);
  expect(manual[1]).toBeCloseTo(12.8);
});
