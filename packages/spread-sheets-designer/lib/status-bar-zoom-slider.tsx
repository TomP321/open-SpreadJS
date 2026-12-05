import { useCallback, useRef, type FC, type MouseEvent } from 'react';
import { Slider } from 'antd';
import {
  ZOOM_MIN,
  ZOOM_MAX,
  zoomSliderX,
  zoomSliderValueAt,
} from './status-bar-zoom-model.ts';

interface StatusBarZoomSliderProps {
  label: string;
  zoom: number;
  onZoom: (value: number) => void;
}

// Translate the existing knob-position grid to Ant Design track coordinates,
// without retaining the legacy knob's inset or endpoint geometry.
function trackPosition(zoom: number): number {
  if (zoom <= ZOOM_MIN) return 0;
  if (zoom >= ZOOM_MAX) return 125;
  if (zoom === 1) return 61;
  const roundedZoom = Math.round(zoom * 100) / 100;
  const legacyPosition = zoomSliderX(zoom);
  if (roundedZoom <= 0.27) return Math.max(0, legacyPosition);
  if (roundedZoom <= 1) return legacyPosition + 2;
  if (roundedZoom <= 3.7) return legacyPosition + 4;
  return Math.min(125, legacyPosition + 6);
}

export const StatusBarZoomSlider: FC<StatusBarZoomSliderProps> = ({
  label,
  zoom,
  onZoom,
}) => {
  const cleanup = useRef<(() => void) | null>(null);
  const handleMount = useCallback((element: HTMLDivElement | null): void => {
    if (!element) cleanup.current?.();
  }, []);

  // Ant Design renders the track and handle; a mouse adapter keeps the workbook's
  // established distinction between track release and live handle drag.
  const handleMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    cleanup.current?.();
    const track = event.currentTarget.getBoundingClientRect();
    if (track.width <= 0) return;
    const handle =
      event.currentTarget.querySelector<HTMLElement>('[role="slider"]');
    const dragging =
      event.target instanceof Node && !!handle?.contains(event.target);
    handle?.focus({ preventScroll: true });
    const apply = (clientX: number): void =>
      onZoom(zoomSliderValueAt(clientX, track.left, track.width));
    const move = (moveEvent: globalThis.MouseEvent): void => {
      if (dragging) apply(moveEvent.clientX);
    };
    const up = (upEvent: globalThis.MouseEvent): void => {
      cleanup.current?.();
      if (!dragging) apply(upEvent.clientX);
    };
    cleanup.current = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up, true);
      cleanup.current = null;
    };
    if (dragging) apply(event.clientX);
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up, true);
  };

  const position = Math.round(trackPosition(zoom));
  const handleChange = (next: number): void => {
    // Keyboard/touch use the native slider. Jump over flat portions of the
    // existing mapping so arrow keys always advance beyond the end/centre plateaus.
    let value = zoomSliderValueAt(next, 0, 125);
    const direction = Math.sign(next - position);
    while (
      direction &&
      direction * (value - zoom) <= 0 &&
      next > 0 &&
      next < 125
    ) {
      next += direction;
      value = zoomSliderValueAt(next, 0, 125);
    }
    onZoom(value);
  };

  return (
    <div
      ref={handleMount}
      className="gc-statusbar-slider-back"
      onMouseDownCapture={handleMouseDown}
    >
      <Slider
        min={0}
        max={125}
        value={position}
        onChange={handleChange}
        ariaLabelForHandle={label}
        ariaValueTextFormatterForHandle={() => `${Math.round(zoom * 100)}%`}
        tooltip={{ open: false }}
        style={{ margin: 0 }}
      />
    </div>
  );
};
