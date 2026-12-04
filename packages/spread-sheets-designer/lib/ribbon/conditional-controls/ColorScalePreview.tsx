import type { FC } from 'react';

interface ColorScalePreviewProps {
  colors: string[];
}

export const ColorScalePreview: FC<ColorScalePreviewProps> = ({ colors }) => {
  const p = (h: string): number[] =>
    [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const lerp = (a: string, b: string, t: number): string =>
    `#${p(a)
      .map((v, k) => Math.round(v + (p(b)[k] - v) * t))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")}`;
  /* Trial preview (TASK 153 DPR3 crop): the FOUR rows are the scale sampled at
   * 0 / 1⁄3 / 2⁄3 / 1 and blended 45% toward white — a smooth tint running down the
   * painted column, not three flat bars with an empty last row. */
  const at = (t: number): string => {
    const last = colors.length - 1;
    const seg = Math.min(last, Math.floor(t * last));
    return lerp(colors[seg], colors[seg + 1] ?? colors[seg], t * last - seg);
  };
  const rows = [0, 1 / 3, 2 / 3, 1].map((t) =>
    lerp(at(t), "#ffffff", 0.45),
  );
  return (
    <svg
      className="sd-cf-preview"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <rect
        x={0.7}
        y={0.7}
        width={22.6}
        height={22.6}
        fill="#ffffff"
        stroke="#595959"
        strokeWidth={1.4}
      />
      {rows.map((c, r) => (
        <rect
          key={r}
          x={1.3}
          y={1.3 + r * 5.4}
          width={13.2}
          height={5.4}
          fill={c}
        />
      ))}
      <path
        d="M0.7 6.7h22.6M0.7 12.1h22.6M0.7 17.5h22.6M14.5 0.7v22.6M19.3 0.7v22.6"
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.5}
      />
      {[0, 1, 2, 3].map((r) => (
        <rect
          key={r}
          x={15.5}
          y={2.4 + r * 5.4}
          width={2.6}
          height={1.3}
          fill="#8a8a8a"
        />
      ))}
    </svg>
  );
};
