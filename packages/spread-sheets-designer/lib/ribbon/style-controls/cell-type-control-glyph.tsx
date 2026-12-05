import type { ReactNode } from 'react';

export function cellTypeControlGlyph(
  name: string,
  stroke: { stroke: string; strokeWidth: number; fill: string },
): ReactNode {
  let body: ReactNode;
  switch (name) {
    case 'Slider':
      body = (
        <g>
          <path d="M1.5 8h13" {...stroke} />
          <rect x={1.5} y={2} width={2} height={12} {...stroke} />
          <circle
            cx={6}
            cy={8}
            r={3}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
        </g>
      );
      break;
    case 'NumberRange':
      body = (
        <g>
          <path d="M1.5 8h13" {...stroke} />
          <circle
            cx={5}
            cy={8}
            r={2.6}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
          <circle
            cx={11}
            cy={8}
            r={2.6}
            fill="#4a86e8"
            stroke="#3567b2"
            strokeWidth={1}
          />
          <path d="M5 8h6" stroke="#3567b2" strokeWidth={1.6} />
        </g>
      );
      break;
    case 'OKCancel':
      body = (
        <g>
          <path
            d="M1.5 8l2.5 2.8L8.5 4"
            stroke="#2e9e3f"
            strokeWidth={1.8}
            fill="none"
          />
          <path
            d="M9.5 6.5l5 5M14.5 6.5l-5 5"
            stroke="#c0392b"
            strokeWidth={1.6}
            fill="none"
          />
        </g>
      );
      break;
    case 'Clear':
      body = (
        <g>
          <path d="M4 13.5L1 10.5 8.5 3l5 5-6.5 6.5H14" {...stroke} />
          <path d="M6 5.5l5 5" {...stroke} />
        </g>
      );
      break;
    default:
      body = <circle cx={8} cy={8} r={6} {...stroke} />;
  }
  return body;
}
