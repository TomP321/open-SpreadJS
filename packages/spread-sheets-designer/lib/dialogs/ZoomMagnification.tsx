import { Flex, Input, theme } from 'antd';
import { type FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateRadio } from './TemplateRadio.tsx';
import { culturePercentLabel } from './culture-display.ts';
import { dh } from './dialog-render-values.ts';

/** Official Zoom dialog body: magnification radio group with a Custom row. */
interface ZoomMagnificationProps {
  designer: Designer;
  data: Record<string, unknown>;
  update: (path: string | undefined, value: unknown) => void;
}

export const ZoomMagnification: FC<ZoomMagnificationProps> = ({
  designer,
  data,
  update,
}) => {
  const { token } = theme.useToken();
  const choice = String(data.choice ?? '100');
  const options: [string, string][] = ['200', '100', '75', '50', '25'].map(
    (value) => [value, culturePercentLabel(designer.gc, Number(value))],
  );
  options.push(['fit', dh(designer, 'fitSelection', 'Fit selection')]);
  return (
    <Flex vertical gap="small" className="gc-zoom-radio-group-inner">
      {options.map(([value, label]) => (
        <TemplateRadio
          key={value}
          className="gc-zoom-radio gc-radio"
          checked={choice === value}
          onSelect={() => update('choice', value)}
          label={label}
        />
      ))}
      <Flex wrap gap="small" align="center" className="gc-zoom-custom-row">
        <TemplateRadio
          className="gc-zoom-radio gc-zoom-custom-radio gc-radio"
          checked={choice === 'custom'}
          onSelect={() => update('choice', 'custom')}
          label={dh(designer, 'customZoom', 'Custom:')}
        />
        <Input
          size="small"
          className="gc-zoom-custom-input"
          style={{ width: token.controlHeight * 2, maxWidth: '100%' }}
          type="number"
          disabled={choice !== 'custom'}
          value={Number(data.custom ?? 100)}
          onChange={(event) => {
            update(
              'custom',
              event.target.value === '' ? 0 : Number(event.target.value),
            );
            if (choice !== 'custom') update('choice', 'custom');
          }}
        />
        <span className="gc-zoom-percent-sign">%</span>
      </Flex>
    </Flex>
  );
};
