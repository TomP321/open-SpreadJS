import type { FC } from 'react';

interface DataBarPreviewProps {
  label: string;
  solid: string;
  grad: string;
  kind: 'gradientFill' | 'solidFill';
}

export const DataBarPreview: FC<DataBarPreviewProps> = ({ label, solid, grad, kind }) => {
  // Trial tile (TASK 153 DPR3 crop): a GREY-framed 4x3 mini table whose left column
  // holds one bar per row, each bar a DIFFERENT length (a real data-bar staircase), the
  // Gradient Fill bars fading to white at their right end; the white grid rules are
  // painted over the bars and a short grey value dash sits in the middle column.
  const widths = [11.5, 6.5, 9.5, 8];
  // A url(#id) reference breaks on a space, so the preset name is squeezed first ("Light Blue" used to paint black).
  const gradientId = `sd-db-${kind}-${label.replace(/\s+/g, '')}`;
  return (
    <svg
      className="sd-cf-preview"
      viewBox="0 0 24 24"
      width={24}
      height={24}
      aria-hidden="true"
    >
      {kind === "gradientFill" && (
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor={solid} />
            <stop offset="55%" stopColor={grad} />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
      )}
      <rect
        x={0.7}
        y={0.7}
        width={22.6}
        height={22.6}
        fill="#ffffff"
        stroke="#8392a1"
        strokeWidth={1}
      />
      {[0, 1, 2, 3].map((r) => (
        <rect
          key={r}
          x={1.8}
          y={1.9 + r * 5.6}
          width={widths[r]}
          height={4.1}
          fill={
            kind === "gradientFill" ? `url(#${gradientId})` : solid
          }
        />
      ))}
      <path
        d="M0.7 6.3h22.6M0.7 11.9h22.6M0.7 17.5h22.6M14.5 0.7v22.6M19.3 0.7v22.6"
        fill="none"
        stroke="#c0cbdc"
        strokeWidth={1}
      />
      {[0, 1, 2, 3].map((r) => (
        <rect
          key={r}
          x={15.5}
          y={2.6 + r * 5.6}
          width={2.6}
          height={1.3}
          fill="#8a8a8a"
        />
      ))}
    </svg>
  );
};
