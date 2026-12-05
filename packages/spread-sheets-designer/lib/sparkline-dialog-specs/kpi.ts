import { raw, type SparkDialogSpec } from './types.ts';

export const kpiSpecs: Record<string, SparkDialogSpec> = {
  BULLETSPARKLINE: {
    title: 'BulletSparkline Setting',
    // Trial dialog: 7 inputs (measure, target, maxi, good, bad, forecast, tick unit).
    fields: [
      { key: 'measure', label: 'Measure:', kind: 'text', def: '0' },
      { key: 'target', label: 'Target:', kind: 'text', def: '0' },
      { key: 'maxi', label: 'Maxi:', kind: 'text', def: '0' },
      { key: 'good', label: 'Good:', kind: 'text', def: '0' },
      { key: 'bad', label: 'Bad:', kind: 'text', def: '0' },
      { key: 'forecast', label: 'Forecast:', kind: 'text', def: '0' },
      { key: 'tickUnit', label: 'TickUnit:', kind: 'text', def: '0' },
    ],
    args: (v) =>
      ['measure', 'target', 'maxi', 'good', 'bad', 'forecast', 'tickUnit'].map(
        (key) => raw(v, key),
      ),
  },
  GAUGEKPISPARKLINE: {
    title: 'GaugeKPISparkline Setting',
    // Trial dialog sections Value / Show / Style; inputs 0,0,0,0 (the four value
    // slots), -90, 90 (min/max angle) and 0% (radius ratio).
    fields: [
      { key: 'targetValue', label: 'TargetValue:', kind: 'text', def: '0' },
      { key: 'currentValue', label: 'CurrentValue:', kind: 'text', def: '0' },
      { key: 'minValue', label: 'MinValue:', kind: 'text', def: '0' },
      { key: 'maxValue', label: 'MaxValue:', kind: 'text', def: '0' },
      { key: 'showLabel', label: 'ShowLabel:', kind: 'text', def: 'TRUE' },
      { key: 'minAngle', label: 'MinAngle:', kind: 'text', def: '-90' },
      { key: 'maxAngle', label: 'MaxAngle:', kind: 'text', def: '90' },
      { key: 'radiusRatio', label: 'RadiusRatio:', kind: 'text', def: '0' },
    ],
    // Slots 5..9 (the label fonts/colors) stay empty, like the trial's formula.
    args: (v) => [
      raw(v, 'targetValue'),
      raw(v, 'currentValue'),
      raw(v, 'minValue'),
      raw(v, 'maxValue'),
      raw(v, 'showLabel'),
      '',
      '',
      '',
      '',
      '',
      raw(v, 'minAngle'),
      raw(v, 'maxAngle'),
      raw(v, 'radiusRatio'),
    ],
  },
  PROGRESSSPARKLINE: {
    title: 'ProgressSparkline Setting',
    fields: [
      { key: 'value', label: 'Value:', kind: 'text', def: '"0"' },
      { key: 'mode', label: 'Mode:', kind: 'number', def: '0' },
    ],
    args: (v) => [raw(v, 'value'), raw(v, 'mode') || '0'],
  },
};
