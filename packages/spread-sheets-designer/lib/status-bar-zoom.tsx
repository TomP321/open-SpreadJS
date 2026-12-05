import type { FC } from 'react';
import { Button, Flex, Typography } from 'antd';
import { Tooltip } from './native-tooltip.tsx';
import { useDesigner } from './store.ts';
import { useStatusBarText } from './use-status-bar-text.ts';
import { ZOOM_MIN, ZOOM_MAX, ZOOM_STEP } from './status-bar-zoom-model.ts';
import { StatusBarZoomSlider } from './status-bar-zoom-slider.tsx';

interface StatusBarZoomProps {
  showValue: boolean;
  showSlider: boolean;
}

export const StatusBarZoom: FC<StatusBarZoomProps> = ({
  showValue,
  showSlider,
}) => {
  const designer = useDesigner();
  const sheet = designer.getWorkbook().getActiveSheet();
  const label = useStatusBarText();
  const zoom = sheet.zoom?.() ?? 1;
  const zoomText = label('zoom', 'Zoom');
  const zoomOut = label('zoomOut', 'Zoom Out');
  const zoomIn = label('zoomIn', 'Zoom In');
  const applyZoom = (value: number): void => {
    sheet.zoom(value);
    designer.invalidate();
  };
  // Preserve the exact decimal steps of the workbook zoom API.
  const stepZoom = (offset: number): void => {
    applyZoom(
      Math.round(
        Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, (sheet.zoom?.() ?? 1) + offset)) *
          1000,
      ) / 1000,
    );
  };
  return (
    <Flex className="gc-statusbar-zoom" align="center">
      {/* Keep both controls and their text mounted when toggled off. */}
      <div
        className={`gc-statusbar-statusitem-container gc-statusbar-zoom-value${showValue ? '' : ' gc-statusbar-off'}`}
      >
        <Tooltip
          title={label('zoomLevel', '{0} level').replace('{0}', zoomText)}
        >
          <Typography.Text className="gc-statusbar-zoom-panel">
            {Math.round(zoom * 100)}%
          </Typography.Text>
        </Tooltip>
      </div>
      <div
        className={`gc-statusbar-zoom-group${showSlider ? '' : ' gc-statusbar-off'}`}
      >
        <Flex align="center" className="gc-statusbar-slider-row">
          <Tooltip title={zoomOut}>
            <Button
              size="small"
              type="text"
              className="gc-statusbar-slider-btn"
              aria-label={zoomOut}
              onClick={() => stepZoom(-ZOOM_STEP)}
            >
              <span className="gc-statusbar-glyph-minus" aria-hidden="true" />
            </Button>
          </Tooltip>
          <StatusBarZoomSlider
            label={zoomText}
            zoom={zoom}
            onZoom={applyZoom}
          />
          <Tooltip title={zoomIn}>
            <Button
              size="small"
              type="text"
              className="gc-statusbar-slider-btn"
              aria-label={zoomIn}
              onClick={() => stepZoom(ZOOM_STEP)}
            >
              <span className="gc-statusbar-glyph-plus" aria-hidden="true" />
            </Button>
          </Tooltip>
        </Flex>
      </div>
    </Flex>
  );
};
