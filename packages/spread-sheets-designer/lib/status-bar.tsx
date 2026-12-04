import type { CSSProperties, FC } from 'react';
import { Flex, Tooltip, Typography, theme } from 'antd';
import { useDesigner, useDesignerVersion } from './store.ts';
import { resolveText } from './resolve.ts';
import { cultureDecimalSeparator, statusBarAggregates } from './status-bar-aggregates.ts';
import { DEFAULT_TOGGLES, menuRows, toggleState } from './status-bar-menu-model.ts';
import { StatusBarMenu } from './status-bar-menu.tsx';
import { StatusBarZoom } from './status-bar-zoom.tsx';
import { StatusBarStats } from './status-bar-stats.tsx';

export { statusNumber, cultureDecimalSeparator, statusBarAggregates } from './status-bar-aggregates.ts';
export { ZOOM_MIN, ZOOM_MAX, ZOOM_STEP, zoomSliderX, zoomSliderValueAt } from './status-bar-zoom-model.ts';
export { menuRows, type StatusBarToggles } from './status-bar-menu-model.ts';

export const StatusBar: FC = () => {
  const designer = useDesigner();
  useDesignerVersion();
  const { token } = theme.useToken();
  const surfaceStyle: CSSProperties & { '--designer-font': string } = {
    '--designer-font': token.fontFamily,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    color: token.colorText,
    background: token.colorBgContainer,
    paddingInline: token.paddingXS,
    minHeight: token.controlHeightSM,
    borderTop: `1px solid ${token.colorBorderSecondary}`,
  };
  const sheet = designer.getWorkbook().getActiveSheet();
  let toggles = toggleState.get(designer);
  if (!toggles) { toggles = DEFAULT_TOGGLES(); toggleState.set(designer, toggles); }
  // The internal sheet view is structurally compatible with the aggregates contract.
  const aggregates = statusBarAggregates(sheet as never);
  const label = (key: string, fallback: string): string => resolveText(`\${res.statusBar.${key}}`, designer.resources) || fallback;
  const editing = (() => { try { return !!sheet.isEditing?.(); } catch { return false; } })();
  const mode = editing ? label('edit', 'Edit') : label('ready', 'Ready');
  const activeToggles = toggles;

  return (
    <div className="gc-designer-panel-container-vertical gc-designer-status-panel">
      <div className="gc-designer-panel">
        <div className="gc-designer-resize-container">
          <div className="gc-designer-statusbar gc-statusBar">
            <StatusBarMenu rows={menuRows(designer, activeToggles, aggregates)} toggles={activeToggles} onToggle={(key) => {
              activeToggles[key] = !activeToggles[key];
              designer.invalidate();
            }}>
              <Flex
                className="gc-statusbar"
                align="center"
                gap="small"
                style={surfaceStyle}
              >
                {activeToggles.cellMode && <Tooltip title={label('inMode', 'In {0} mode').replace('{0}', mode)}>
                  <Typography.Text className="gc-statusbar-statusitem-container gc-statusbar-ready">{mode}</Typography.Text>
                </Tooltip>}
                {activeToggles.progress && <div className="gc-statusbar-progress" data-visible="false" />}
                <StatusBarZoom showValue={activeToggles.zoom} showSlider={activeToggles.zoomSlider} />
                {aggregates.count > 1 && <StatusBarStats toggles={activeToggles} aggregates={aggregates} decimalSeparator={cultureDecimalSeparator(designer)} />}
              </Flex>
            </StatusBarMenu>
          </div>
        </div>
      </div>
    </div>
  );
};
