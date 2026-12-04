import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function arrowPreview(id: string): React.ReactNode {
  // Official directions per index (TASK 55 pass-2, black-box zoom): 3 arrows = up/right/down,
  // 4 = up/up-right/down-right/down, 5 = up/up-right/right/down-right/down.
  const DIRS: Record<number, Array<"u" | "r" | "d" | "ur" | "dr">> = {
    3: ["u", "r", "d"],
    4: ["u", "ur", "dr", "d"],
    5: ["u", "ur", "r", "dr", "d"],
  };
  const arrow = (
    x: number,
    color: string,
    dir: "u" | "r" | "d" | "ur" | "dr",
  ): React.ReactElement => {
    const d =
      dir === "u"
        ? `M${x} 10.5V2.5m-2.4 2.6L${x} 1.2l2.4 3.9`
        : dir === "d"
          ? `M${x} 1.5v8m-2.4-2.6L${x} 10.8l2.4-3.9`
          : dir === "r"
            ? `M${x - 4} 6h8m-2.6-2.4L${x + 4.2} 6l-3.8 2.4`
            : dir === "ur"
              ? `M${x - 3} 9L${x + 3} 3m0 0h-3m3 0v3`
              : `M${x - 3} 3l6 6m0 0v-3m0 3h-3`;
    return (
      <path
        key={x}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };
    const colored = id.includes("Colored");
    const n = id.includes("Five") ? 5 : id.includes("Four") ? 4 : 3;
    // Official: greens at the top, golds in the middle, deep red last; grays are one dark grey.
    const cols = colored
      ? n === 3
        ? [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red]
        : n === 4
          ? [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.red]
          : [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.gold, ICONSET_TONE.red]
      : Array(n).fill(ICONSET_TONE.gray);
    return <>{DIRS[n].map((dir, i) => arrow((n === 5 ? 4 : 6) + i * 10, cols[i], dir))}</>;
}
