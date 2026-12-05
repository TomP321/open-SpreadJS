import React, { useRef, type FC } from 'react';
import { theme } from 'antd';
import { T } from './t.ts';

/* Half-dial of the trial Orientation widget, drawn with our own SVG: 13 marks every 15° from
 * +90 to -90 (larger diamonds at 90/45/0/-45/-90, small diamonds in between), a "Text" word and
 * a line rotating around the arc centre, and a red diamond marker at the current angle.
 * Clicking or dragging along the arc sets an integer angle clamped to [-90, 90]. */
interface OrientationDialProps {
  angle: number;
  onChange: (a: number) => void;
}

export const OrientationDial: FC<OrientationDialProps> = ({
  angle,
  onChange,
}) => {
  const { token } = theme.useToken();
  const CX = 11.5,
    CY = 74.5,
    R = 67;
  const dragging = useRef(false);
  const setFrom = (event: React.PointerEvent<SVGSVGElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - (CX + 1),
      dy = event.clientY - rect.top - (CY + 1);
    let deg = Math.round((Math.atan2(-dy, dx) * 180) / Math.PI);
    if (deg > 90) deg = 90;
    if (deg < -90) deg = -90;
    onChange(deg);
  };
  const marks: React.ReactElement[] = [];
  for (let a = 90; a >= -90; a -= 15) {
    const rad = (a * Math.PI) / 180;
    const x = CX + R * Math.cos(rad),
      y = CY - R * Math.sin(rad);
    if (a % 45 === 0) {
      const side = 5.02;
      marks.push(
        <rect
          key={a}
          x={x - side / 2}
          y={y - side / 2}
          width={side}
          height={side}
          transform={`rotate(45 ${x} ${y})`}
          fill={token.colorText}
        />,
      );
    } else {
      marks.push(
        <circle key={a} cx={x} cy={y} r={1.2} fill={token.colorText} />,
      );
    }
  }
  const markerX = CX + R;
  return (
    /* TASK 146 (format-cells tab "Alignment"): the trial exposes the whole orientation widget as an
     * unnamed role=button whose innerText is "Text ———" (the word plus the dash-drawn pointer line);
     * the arc ticks are larger diamonds every 45° and small circles in between. Our own SVG geometry. */
    <svg
      className="gc-format-orientation-dial"
      width="92"
      height="152"
      viewBox="0 0 92 152"
      role="button"
      tabIndex={0}
      onPointerDown={(event) => {
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        setFrom(event);
      }}
      onPointerMove={(event) => {
        if (dragging.current) setFrom(event);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
    >
      {marks}
      <g transform={`rotate(${-angle} ${CX} ${CY})`}>
        <text
          x={CX - 2.5}
          y={CY + 3}
          fontSize={token.fontSizeSM}
          fill={token.colorText}
        >{`${T('text', 'Text')} \u2014\u2014\u2014`}</text>
        <rect
          x={markerX - 2.51}
          y={CY + 1 - 2.51}
          width="5.02"
          height="5.02"
          transform={`rotate(45 ${markerX} ${CY + 1})`}
          fill={token.colorPrimary}
        />
      </g>
    </svg>
  );
};
