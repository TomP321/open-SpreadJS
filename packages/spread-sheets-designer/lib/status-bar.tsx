import type { CSSProperties, FC } from 'react';
import { Flex, Typography, theme } from 'antd';
import { Tooltip } from './native-tooltip.tsx';
import { useStatusBarModel } from './use-status-bar-model.ts';
import { useStatusBarText } from './use-status-bar-text.ts';
import { StatusBarMenu } from './status-bar-menu.tsx';
import { StatusBarZoom } from './status-bar-zoom.tsx';
import { StatusBarStats } from './status-bar-stats.tsx';

export {
  statusNumber,
  cultureDecimalSeparator,
  statusBarAggregates,
} from './status-bar-aggregates.ts';
export {
  ZOOM_MIN,
  ZOOM_MAX,
  ZOOM_STEP,
  zoomSliderX,
  zoomSliderValueAt,
} from './status-bar-zoom-model.ts';
export { menuRows, type StatusBarToggles } from './status-bar-menu-model.ts';

export const StatusBar: FC = () => {
  const {
    toggles: activeToggles,
    aggregates,
    mode,
    rows,
    handleToggle,
    decimalSeparator,
  } = useStatusBarModel();
  const label = useStatusBarText();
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

  return (
    <div className="gc-designer-panel-container-vertical gc-designer-status-panel">
      <div className="gc-designer-panel">
        <div className="gc-designer-resize-container">
          <div className="gc-designer-statusbar gc-statusBar">
            <StatusBarMenu
              rows={rows}
              toggles={activeToggles}
              onToggle={handleToggle}
            >
              <Flex
                className="gc-statusbar"
                align="center"
                style={surfaceStyle}
              >
                {activeToggles.cellMode && (
                  <Tooltip
                    title={label('inMode', 'In {0} mode').replace('{0}', mode)}
                  >
                    <Typography.Text className="gc-statusbar-statusitem-container gc-statusbar-ready">
                      {mode}
                    </Typography.Text>
                  </Tooltip>
                )}
                {activeToggles.progress && (
                  <div className="gc-statusbar-progress" data-visible="false" />
                )}
                <StatusBarZoom
                  showValue={activeToggles.zoom}
                  showSlider={activeToggles.zoomSlider}
                />
                {aggregates.count > 1 && (
                  <StatusBarStats
                    toggles={activeToggles}
                    aggregates={aggregates}
                    decimalSeparator={decimalSeparator}
                  />
                )}
              </Flex>
            </StatusBarMenu>
          </div>
        </div>
      </div>
    </div>
  );
};
