import type { FC, ReactNode } from 'react';

/** Gallery icons for the cell-type tiles: every glyph is drawn by hand (SVG shapes), per the
 *  clean-room rules. Positions/sizes follow the official layout (16px icon left, label right). */
interface CellTypeIconProps { name: string }

export const CellTypeIcon: FC<CellTypeIconProps> = ({ name }) => {
  const stroke = { stroke: "#5b5b5b", strokeWidth: 1, fill: "none" } as const;
  let body: ReactNode;
  switch (name) {
    case "Color":
      body = (
        <g>
          <rect x={1} y={1} width={6} height={6} fill="#e03b3b" />
          <rect x={8} y={1} width={6} height={6} fill="#2e9e3f" />
          <rect x={1} y={8} width={6} height={6} fill="#2f5fc4" />
          <rect x={8} y={8} width={6} height={6} fill="#e6b422" />
        </g>
      );
      break;
    case "DateTime":
      body = (
        <g>
          <rect x={1.5} y={2.5} width={10} height={11} {...stroke} />
          <path d="M1.5 5.5h10" {...stroke} />
          <path d="M4 1v3M9 1v3" {...stroke} />
          <rect x={3.5} y={7.5} width={2} height={2} fill="#5b5b5b" />
          <rect x={7} y={7.5} width={2} height={2} fill="#5b5b5b" />
          <circle cx={12.5} cy={12.5} r={3} {...stroke} fill="#ffffff" />
          <path d="M12.5 11v1.5h1.2" {...stroke} />
        </g>
      );
      break;
    case "DateRange":
      body = (
        <g>
          <rect x={2.5} y={1.5} width={11} height={10} {...stroke} />
          <path d="M2.5 4.5h11" {...stroke} />
          <path d="M5 0.5v3M11 0.5v3" {...stroke} />
          <path
            d="M2 14h10M2 14l2-1.5M2 14l2 1.5M12 14l-2-1.5M12 14l-2 1.5"
            {...stroke}
          />
        </g>
      );
      break;
    case "Time":
      body = (
        <g>
          <circle cx={8} cy={8} r={6.5} {...stroke} />
          <path d="M8 4.5V8l2.8 1.8" {...stroke} />
        </g>
      );
      break;
    case "Calculator":
      body = (
        <g>
          <rect x={3} y={1.5} width={10} height={13} rx={1.5} {...stroke} />
          <rect
            x={4.8}
            y={3.3}
            width={6.4}
            height={2.6}
            fill="#c9d7ea"
            stroke="#5b5b5b"
            strokeWidth={0.6}
          />
          <g fill="#5b5b5b">
            <rect x={5} y={7.6} width={1.8} height={1.8} />
            <rect x={8} y={7.6} width={1.8} height={1.8} />
            <rect x={11} y={7.6} width={1.2} height={5.4} />
            <rect x={5} y={10.4} width={1.8} height={1.8} />
            <rect x={8} y={10.4} width={1.8} height={1.8} />
            <rect x={5} y={13.2} width={4.8} height={1.2} />
          </g>
        </g>
      );
      break;
    case "Month":
      body = (
        <g>
          <rect x={1.5} y={2.5} width={13} height={12} {...stroke} />
          <path d="M1.5 5.5h13" {...stroke} />
          <path d="M4.5 1v3M11.5 1v3" {...stroke} />
          <g fill="#5b5b5b">
            <rect x={3.5} y={7.2} width={1.6} height={1.6} />
            <rect x={7.2} y={7.2} width={1.6} height={1.6} />
            <rect x={10.9} y={7.2} width={1.6} height={1.6} />
            <rect x={3.5} y={10.6} width={1.6} height={1.6} />
            <rect x={7.2} y={10.6} width={1.6} height={1.6} />
          </g>
        </g>
      );
      break;
    case "Slider":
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
    case "NumberRange":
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
    case "OKCancel":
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
    case "Clear":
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
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
};
