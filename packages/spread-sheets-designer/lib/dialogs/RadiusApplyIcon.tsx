import { type FC } from 'react';
import { theme } from 'antd';
import { gridIcon } from './border-grid-icon.tsx';

interface RadiusApplyIconProps { mode: string }

export const RadiusApplyIcon: FC<RadiusApplyIconProps> = ({ mode }) => {
  const { token } = theme.useToken();
  // Grid and rounding glyphs use the active consumer accent and border colors.
  if (mode === 'all')
    return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">{[[0.5, 0.5], [7.5, 0.5], [0.5, 7.5], [7.5, 7.5]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="6" height="6" rx="2" fill="none" stroke={token.colorPrimary} strokeWidth="1" />)}</svg>;
  if (mode === 'outer')
    return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="0.5" y="0.5" width="13" height="13" rx="4" fill="none" stroke={token.colorPrimary} strokeWidth="1" /><line x1="7.5" y1="2.5" x2="7.5" y2="11.5" stroke={token.colorBorder} strokeWidth="1" strokeDasharray="3 1" /><line x1="2.5" y1="7.5" x2="11.5" y2="7.5" stroke={token.colorBorder} strokeWidth="1" strokeDasharray="3 1" /></svg>;
  return gridIcon(14, [1.5, 7.5, 13.5], { outer: { stroke: token.colorBorder, dash: '3 1' }, cross: { stroke: token.colorBorder, dash: '3 1' } });
};
