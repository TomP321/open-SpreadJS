import React, { type FC } from 'react';

/** Own SVG pattern preview for an IPatternFill type (drawn, never copied). */
interface PatternPreviewProps {
  type: number | undefined;
  fg: string;
  bg: string;
  width: number;
  height: number;
}

export const PatternPreview: FC<PatternPreviewProps> = ({
  type,
  fg,
  bg,
  width,
  height,
}) => {
  const id = `gcpat${type}-${width}x${height}`;
  const patternDef = (): React.ReactElement | null => {
    if (!type) return null;
    const common: Pick<React.SVGProps<SVGPatternElement>, 'patternUnits'> = {
      patternUnits: 'userSpaceOnUse',
    };
    switch (type) {
      case 1:
        return (
          <pattern id={id} width="3" height="3" {...common}>
            <rect width="3" height="3" fill={fg} />
          </pattern>
        );
      case 2:
        return (
          <pattern id={id} width="2" height="2" {...common}>
            <rect width="2" height="2" fill={bg} />
            <rect width="1" height="1" fill={fg} />
            <rect x="1" y="1" width="1" height="1" fill={fg} />
          </pattern>
        );
      case 3:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <rect x="0" y="0" width="1" height="1" fill={fg} />
            <rect x="2" y="2" width="1" height="1" fill={fg} />
          </pattern>
        );
      case 4:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <rect width="1" height="1" fill={fg} />
          </pattern>
        );
      case 5:
        return (
          <pattern id={id} width="8" height="8" {...common}>
            <rect width="8" height="8" fill={bg} />
            <rect width="1" height="1" fill={fg} />
            <rect x="4" y="4" width="1" height="1" fill={fg} />
          </pattern>
        );
      case 6:
        return (
          <pattern id={id} width="16" height="16" {...common}>
            <rect width="16" height="16" fill={bg} />
            <rect width="1" height="1" fill={fg} />
          </pattern>
        );
      case 7:
      case 13:
        return (
          <pattern id={id} width="4" height={type === 7 ? 2 : 4} {...common}>
            <rect width="4" height={type === 7 ? 2 : 4} fill={bg} />
            <rect width="4" height="1" fill={fg} />
          </pattern>
        );
      case 8:
      case 14:
        return (
          <pattern id={id} width={type === 8 ? 2 : 4} height="4" {...common}>
            <rect width={type === 8 ? 2 : 4} height="4" fill={bg} />
            <rect width="1" height="4" fill={fg} />
          </pattern>
        );
      case 9:
      case 15:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" stroke={fg} strokeWidth="1" />
          </pattern>
        );
      case 10:
      case 16:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <path d="M-1 3 1 5M0 0 4 4M3 -1 5 1" stroke={fg} strokeWidth="1" />
          </pattern>
        );
      case 11:
      case 17:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <path d="M0 0h4M0 0v4" stroke={fg} strokeWidth="1" />
          </pattern>
        );
      case 12:
      case 18:
        return (
          <pattern id={id} width="4" height="4" {...common}>
            <rect width="4" height="4" fill={bg} />
            <path
              d="M-1 1 1 -1M0 4 4 0M3 5 5 3M-1 3 1 5M0 0 4 4M3 -1 5 1"
              stroke={fg}
              strokeWidth="1"
            />
          </pattern>
        );
      default:
        return null;
    }
  };
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <defs>{patternDef()}</defs>
      <rect width={width} height={height} fill={bg} />
      {type ? (
        <rect width={width} height={height} fill={`url(#${id})`} />
      ) : null}
    </svg>
  );
};
