import type { FC } from 'react';
import { Flex, Typography } from 'antd';
import { Tooltip } from './native-tooltip.tsx';
import { useStatusBarText } from './use-status-bar-text.ts';
import {
  statusNumber,
  type statusBarAggregates,
} from './status-bar-aggregates.ts';
import type { StatusBarToggles } from './status-bar-menu-model.ts';

interface StatusBarStatsProps {
  toggles: StatusBarToggles;
  aggregates: ReturnType<typeof statusBarAggregates>;
  decimalSeparator?: string;
}

export const StatusBarStats: FC<StatusBarStatsProps> = ({
  toggles,
  aggregates,
  decimalSeparator,
}) => {
  const label = useStatusBarText();
  const format = (value: number): string =>
    statusNumber(value, decimalSeparator);
  const showNumeric = !aggregates.hasError && aggregates.numeric > 0;
  return (
    <Flex className="gc-statusbar-stats" align="center" gap="small">
      {toggles.sum && showNumeric && (
        <Tooltip title={label('sumTip', 'Sum of selected cells')}>
          <Typography.Text>
            {label('sum', 'Sum:')} {format(aggregates.sum)}
          </Typography.Text>
        </Tooltip>
      )}
      {toggles.max && showNumeric && (
        <Tooltip title={label('maxTip', 'Maximum value in selection')}>
          <Typography.Text>
            {label('max', 'Max:')} {format(aggregates.max)}
          </Typography.Text>
        </Tooltip>
      )}
      {toggles.min && showNumeric && (
        <Tooltip title={label('minTip', 'Minimum value in selection')}>
          <Typography.Text>
            {label('min', 'Min:')} {format(aggregates.min)}
          </Typography.Text>
        </Tooltip>
      )}
      {toggles.numericalCount && !aggregates.hasError && (
        <Tooltip
          title={label(
            'numericalCountTip',
            'Number of selected cells that contain numerical data',
          )}
        >
          <Typography.Text>
            {label('numericalCount', 'Numerical Count:')} {aggregates.numeric}
          </Typography.Text>
        </Tooltip>
      )}
      {toggles.count && (
        <Tooltip
          title={label(
            'countTip',
            'Number of selected cells that contain data',
          )}
        >
          <Typography.Text>
            {label('count', 'Count:')} {aggregates.count}
          </Typography.Text>
        </Tooltip>
      )}
      {toggles.average && showNumeric && (
        <Tooltip title={label('averageTip', 'Average of selected cells')}>
          <Typography.Text>
            {label('average', 'Average:')}{' '}
            {format(aggregates.sum / aggregates.numeric)}
          </Typography.Text>
        </Tooltip>
      )}
    </Flex>
  );
};
