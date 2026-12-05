// @vitest-environment jsdom
/**
 * TASK 101 (1): GC.Spread.Sheets.Sparklines — every member declared in the
 * public contract gets its own unit test after its stubs.json entry was burned
 * down. The 23 extended formula classes (0 declared members) each get a class
 * test (constructor + inherited `name()`), matching their stubs.json entries.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  Sparkline,
  SparklineGroup,
  SparklineSetting,
} from '../lib/features/sparklines.ts';
import { SparklineEx } from '../lib/features/sparkline-ex.ts';

const { Workbook, Range } = GC.Spread.Sheets;

/** Recording 2D context (jsdom has no canvas backend; only call recording matters). */
function recordingContext(ops: string[]): CanvasRenderingContext2D {
  const target: Record<string, unknown> = {};
  return new Proxy(target, {
    get: (t, p) => {
      if (typeof p !== 'string') return undefined;
      if (p in t) return t[p];
      return (...args: unknown[]) => {
        void args;
        ops.push(p);
      };
    },
    set: (t, p, v) => {
      t[p as string] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

function sparkSheet() {
  const wb = new Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setValue(0, 0, 5);
  sheet.setValue(1, 0, 1);
  sheet.setValue(2, 0, 3);
  const spark = sheet.setSparkline(
    3,
    1,
    new Range(0, 0, 3, 1),
    0,
    0,
    new SparklineSetting({ showMarkers: true }),
  );
  return { wb, sheet, spark };
}

describe('Sparkline (declared members)', () => {
  it('row is a real instance data property', () => {
    const { spark } = sparkSheet();
    expect(spark.row).toBe(3);
    spark.row = 9;
    expect(spark.row).toBe(9);
  });
  it('column is a real instance data property', () => {
    const { spark } = sparkSheet();
    expect(spark.column).toBe(1);
    spark.column = 8;
    expect(spark.column).toBe(8);
  });
  it('data() gets the data range and data(range) chains', () => {
    const { spark } = sparkSheet();
    expect(spark.data()).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 3,
      colCount: 1,
    });
    expect(spark.data(new Range(2, 2, 4, 1))).toBe(spark);
    expect(spark.data()).toMatchObject({ row: 2, col: 2, rowCount: 4 });
  });
  it('dataOrientation() gets and sets (0 = column-oriented by default)', () => {
    const { spark } = sparkSheet();
    expect(spark.dataOrientation()).toBe(0);
    expect(spark.dataOrientation(1)).toBe(spark);
    expect(spark.dataOrientation()).toBe(1);
  });
  it('dateAxisData() is unset until a range is given', () => {
    const { spark } = sparkSheet();
    expect(spark.dateAxisData()).toBeUndefined();
    spark.dateAxisData(new Range(0, 1, 3, 1));
    expect(spark.dateAxisData()).toMatchObject({ row: 0, col: 1, rowCount: 3 });
  });
  it('dateAxisOrientation() defaults to 1 and is settable', () => {
    const { spark } = sparkSheet();
    expect(spark.dateAxisOrientation()).toBe(1);
    spark.dateAxisOrientation(0);
    expect(spark.dateAxisOrientation()).toBe(0);
  });
  it('displayDateAxis() follows the date axis and is settable', () => {
    const { spark } = sparkSheet();
    expect(spark.displayDateAxis()).toBe(false);
    spark.dateAxisData(new Range(0, 1, 3, 1));
    expect(spark.displayDateAxis()).toBe(true);
    spark.displayDateAxis(false);
    expect(spark.displayDateAxis()).toBe(false);
  });
  it('group() reports the owning group and group(g) re-parents', () => {
    const { spark } = sparkSheet();
    expect(spark.group()).toBeInstanceOf(SparklineGroup);
    const other = new SparklineGroup(1);
    other.add(spark);
    expect(spark.group()).toBe(other);
  });
  it('setting() reads and writes the SparklineSetting', () => {
    const { spark } = sparkSheet();
    expect(spark.setting()).toBeInstanceOf(SparklineSetting);
    expect((spark.setting() as SparklineSetting).options.showMarkers).toBe(
      true,
    );
    const next = new SparklineSetting({ lineWeight: 3 });
    spark.setting(next);
    expect(spark.setting()).toBe(next);
    expect((spark.setting() as SparklineSetting).options.lineWeight).toBe(3);
  });
  it('sparklineType() reads and writes the group type', () => {
    const { spark } = sparkSheet();
    expect(spark.sparklineType()).toBe(0);
    spark.sparklineType(2);
    expect(spark.sparklineType()).toBe(2);
  });
  it('clone() copies position, data and settings', () => {
    const { spark } = sparkSheet();
    const copy = spark.clone();
    expect(copy).not.toBe(spark);
    expect(copy.row).toBe(spark.row);
    expect(copy.column).toBe(spark.column);
    expect(copy.data()).toMatchObject({ row: 0, col: 0, rowCount: 3 });
    expect(copy.sparklineType()).toBe(spark.sparklineType());
  });
  it('paintSparkline() strokes a line chart through the given context', () => {
    const { spark } = sparkSheet();
    const ops: string[] = [];
    spark.paintSparkline(recordingContext(ops), 0, 0, 60, 20);
    expect(ops).toContain('stroke');
    expect(ops).toContain('fillRect'); // showMarkers draws the marker squares
  });
});

describe('SparklineEx (declared members)', () => {
  it('typeName is an own data field, empty on the trial base', () => {
    const ex = new SparklineEx();
    expect(ex.typeName).toBe('');
    expect(Object.hasOwn(ex, 'typeName')).toBe(true);
  });
  it('name() reports nothing on the bare base', () => {
    expect(new SparklineEx().name()).toBeUndefined();
  });
  it('createFunction() answers null on the bare base', () => {
    expect(new SparklineEx().createFunction()).toBeNull();
  });
  it('paint() is a no-op on the base', () => {
    const ops: string[] = [];
    new SparklineEx().paint(recordingContext(ops), undefined, 0, 0, 10, 10);
    expect(ops).toEqual([]);
  });
  it('toJSON() serializes own data fields', () => {
    const ex = new SparklineEx();
    (ex as Record<string, unknown>).color = 'red';
    expect(ex.toJSON()).toMatchObject({ color: 'red', typeName: '' });
  });
  it('fromJSON() copies plain settings onto the instance', () => {
    const ex = new SparklineEx();
    ex.fromJSON({ measure: 5 });
    expect((ex as Record<string, unknown>).measure).toBe(5);
  });
});

describe('SparklineGroup (declared members)', () => {
  it('sparklineType is a real instance property', () => {
    const group = new SparklineGroup(4);
    expect(group.sparklineType).toBe(4);
    group.sparklineType = 1;
    expect(group.sparklineType).toBe(1);
  });
  it('setting is a real instance property holding the SparklineSetting', () => {
    const group = new SparklineGroup();
    expect(group.setting).toBeInstanceOf(SparklineSetting);
  });
  it('add() attaches a sparkline and re-parents it from its old group', () => {
    const { spark } = sparkSheet();
    const group = new SparklineGroup(0);
    group.add(spark);
    expect(group.count()).toBe(1);
    expect(spark.group()).toBe(group);
  });
  it('contains() answers membership', () => {
    const { spark } = sparkSheet();
    const group = new SparklineGroup(0);
    group.add(spark);
    expect(group.contains(spark)).toBe(true);
    expect(group.contains(new Sparkline())).toBe(false);
  });
  it('count() reports the members', () => {
    const { spark } = sparkSheet();
    const group = new SparklineGroup(0);
    expect(group.count()).toBe(0);
    group.add(spark);
    expect(group.count()).toBe(1);
  });
  it('remove() detaches a sparkline and reports the survivors', () => {
    const group = new SparklineGroup(0);
    const a = new Sparkline();
    const b = new Sparkline();
    group.add(a);
    group.add(b);
    expect(group.remove(a)).toEqual([b]);
    expect(group.count()).toBe(1);
  });
  it('clone() copies type, setting and members', () => {
    const group = new SparklineGroup(
      2,
      new SparklineSetting({ lineWeight: 3 }),
    );
    group.add(new Sparkline(1, 2));
    const copy = group.clone();
    expect(copy).not.toBe(group);
    expect(copy.sparklineType).toBe(2);
    expect(copy.setting.options.lineWeight).toBe(3);
    expect(copy.count()).toBe(1);
    expect(copy._members[0]).not.toBe(group._members[0]);
  });
  it('dateAxisData() sets the axis on every member', () => {
    const group = new SparklineGroup(0);
    const a = new Sparkline();
    const b = new Sparkline();
    group.add(a);
    group.add(b);
    group.dateAxisData(new Range(0, 1, 3, 1));
    expect(a.dateAxisData()).toMatchObject({ rowCount: 3 });
    expect(b.dateAxisData()).toMatchObject({ rowCount: 3 });
  });
  it('dateAxisOrientation() sets the axis orientation on every member', () => {
    const group = new SparklineGroup(0);
    const a = new Sparkline();
    group.add(a);
    group.dateAxisOrientation(1);
    expect(a.dateAxisOrientation()).toBe(1);
  });
});

describe('SparklineSetting (declared members)', () => {
  it('options carries the documented defaults plus the constructor overrides', () => {
    const setting = new SparklineSetting({ highMarkerColor: 'green' });
    expect(setting.options).toMatchObject({
      seriesColor: '#244062',
      displayXAxis: false,
      highMarkerColor: 'green',
    });
  });
  it('clone() produces an independent copy', () => {
    const setting = new SparklineSetting({ lineWeight: 3 });
    const copy = setting.clone();
    expect(copy).not.toBe(setting);
    expect(copy.options.lineWeight).toBe(3);
    copy.options.lineWeight = 5;
    expect(setting.options.lineWeight).toBe(3);
  });
});

describe('extended sparkline classes (stub entries burned down)', () => {
  const names = [
    'AreaSparkline',
    'BoxPlotSparkline',
    'BulletSparkline',
    'CascadeSparkline',
    'ColumnSparkline',
    'GaugeKPISparkline',
    'HBarSparkline',
    'HistogramSparkline',
    'ImageSparkline',
    'LineSparkline',
    'LollipopVariSparkline',
    'MonthSparkline',
    'ParetoSparkline',
    'PieSparkline',
    'ProgressSparkline',
    'RangeBlockSparkline',
    'ScatterSparkline',
    'SpreadSparkline',
    'StackedSparkline',
    'VariSparkline',
    'VBarSparkline',
    'WinlossSparkline',
    'YearSparkline',
  ] as const;
  for (const name of names) {
    it(`${name} constructs a SparklineEx subclass carrying ${name.toUpperCase()}`, () => {
      const Ctor = (
        GC.Spread.Sheets.Sparklines as unknown as Record<
          string,
          new () => { name(): string | undefined }
        >
      )[name];
      const instance = new Ctor();
      expect(instance).toBeInstanceOf(SparklineEx);
      // The trial's IMAGE class carries the plain formula name `IMAGE` (no calc function).
      expect(instance.name()).toBe(
        name === 'ImageSparkline' ? 'IMAGE' : name.toUpperCase(),
      );
    });
  }
  it('the declared data properties own real prototype descriptors (no fallback stubs)', () => {
    // instanceProperties() installed them; the NotImplemented fallback never ran.
    for (const [ctor, member] of [
      [Sparkline, 'row'],
      [Sparkline, 'column'],
      [SparklineGroup, 'setting'],
      [SparklineGroup, 'sparklineType'],
      [SparklineSetting, 'options'],
    ] as const) {
      const descriptor = Object.getOwnPropertyDescriptor(
        ctor.prototype,
        member,
      )!;
      expect(descriptor, member).toBeDefined();
      expect(descriptor.get).toBeDefined();
      const bare = Object.create(ctor.prototype);
      expect(descriptor.get!.call(bare)).toBeUndefined();
    }
  });
});
