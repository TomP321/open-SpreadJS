import type { DesignerApi as Designer } from '../designer-api.ts';
import type { FC } from 'react';
import { Flex } from 'antd';
import { TemplateGroupBox } from './TemplateGroupBox.tsx';
import { T } from './t.ts';
import { TemplateRadio } from './TemplateRadio.tsx';
import { SeriesTrendCheckbox } from './SeriesTrendCheckbox.tsx';
import { SeriesValueFields } from './SeriesValueFields.tsx';

/** Series: the trial's `Series in` / `Type` / `Date unit` groups and step/stop editors. */
interface SeriesBodyProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const SeriesBody: FC<SeriesBodyProps> = ({ data, update }) => {
  const type = String(data.type ?? 'linear');
  const trend = data.trend === true;
  const isDate = type === 'date';
  return (
    <Flex
      vertical
      gap="middle"
      className="gc-series-dialog"
      style={{ minWidth: 0 }}
    >
      <Flex wrap gap="small" className="gc-series-groups">
        <TemplateGroupBox
          className="gc-series-in"
          label={T('seriesIn', 'Series in')}
        >
          <TemplateRadio
            label={T('rows', 'Rows')}
            checked={String(data.seriesIn) === 'rows'}
            onSelect={() => update('seriesIn', 'rows')}
          />
          <TemplateRadio
            label={T('columns', 'Columns')}
            checked={String(data.seriesIn) !== 'rows'}
            onSelect={() => update('seriesIn', 'columns')}
          />
        </TemplateGroupBox>
        <TemplateGroupBox className="gc-series-type" label={T('type', 'Type')}>
          <TemplateRadio
            label={T('linear', 'Linear')}
            checked={type === 'linear'}
            onSelect={() => update('type', 'linear')}
          />
          <TemplateRadio
            label={T('growth', 'Growth')}
            checked={type === 'growth'}
            onSelect={() => update('type', 'growth')}
          />
          <TemplateRadio
            label={T('date2', 'Date')}
            checked={type === 'date'}
            onSelect={() => update('type', 'date')}
          />
          <TemplateRadio
            label={T('autoFill', 'AutoFill')}
            checked={type === 'autoFill'}
            onSelect={() => update('type', 'autoFill')}
          />
        </TemplateGroupBox>
        <TemplateGroupBox
          className="gc-series-unit"
          label={T('dateUnit', 'Date unit')}
        >
          {['day', 'weekday', 'month', 'year'].map((unit) => (
            <TemplateRadio
              key={unit}
              label={T(unit, unit[0]!.toUpperCase() + unit.slice(1))}
              disabled={!isDate}
              checked={String(data.unit ?? 'day') === unit}
              onSelect={() => update('unit', unit)}
            />
          ))}
        </TemplateGroupBox>
      </Flex>
      <SeriesTrendCheckbox
        checked={trend}
        onChange={(value) => update('trend', value)}
      />
      <SeriesValueFields
        disabled={trend}
        step={String(data.step ?? '')}
        stop={String(data.stop ?? '')}
        onStepChange={(value) => update('step', value)}
        onStopChange={(value) => update('stop', value)}
      />
    </Flex>
  );
};
