import { theme } from 'antd';
import type { FC, MouseEvent } from 'react';

interface ColorSpectrumProps {
  label: string;
  onChange: (hue: number, saturation: number) => void;
}

/** Drawn two-dimensional H/S gallery; lightness is controlled independently. */
export const ColorSpectrum: FC<ColorSpectrumProps> = ({ label, onChange }) => {
  const { token } = theme.useToken();
  const pick = (event: MouseEvent<HTMLDivElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    onChange(
      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height)),
    );
  };
  return (
    <div
      className="gc-tab-color-spectrum"
      aria-label={label}
      style={{
        flex: 1,
        minWidth: 0,
        minHeight: token.controlHeight * 5,
        border: `${token.lineWidth}px solid ${token.colorBorder}`,
        borderRadius: token.borderRadiusSM,
        boxSizing: 'border-box',
      }}
      onPointerDown={(event) =>
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      onPointerMove={(event) => {
        if (event.buttons & 1) pick(event);
      }}
      onClick={pick}
    />
  );
};
