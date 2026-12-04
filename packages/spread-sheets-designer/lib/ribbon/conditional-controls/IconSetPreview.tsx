import type React from 'react';

/** Mini icon-set previews: 3-5 tiny marks in a row, all hand-drawn (never copied artwork).
 *  TASK 153 (DPR3 crop of the trial's Icon Sets flyout): the preview palette follows the
 *  measured trial tones — sage green #76a797, gold #eac282, deep red #d86344, muted blue
 *  #4d82b8 (the ribbon icon BUTTONS keep their brighter palette; only the menu previews
 *  are measured against the gallery). */
const ICONSET_TONE = {
  green: '#76a797',
  gold: '#eac282',
  red: '#d86344',
  blue: '#4d82b8',
  gray: '#767676',
};
interface IconSetPreviewProps { id: string }

export const IconSetPreview: React.FC<IconSetPreviewProps> = ({ id }) => {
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
  const dot = (x: number, color: string, rim = false): React.ReactElement => (
    <circle
      key={x}
      cx={x}
      cy={6}
      r={3.6}
      fill={color}
      stroke={rim ? "#595959" : "none"}
      strokeWidth={1}
    />
  );
  const bar = (x: number, w: number, color: string): React.ReactElement => (
    <rect key={x} x={x} y={8.5 - w} width={4} height={w + 2.5} fill={color} />
  );
  let body: React.ReactNode = null;
  if (id.includes("Arrows")) {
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
    body = <>{DIRS[n].map((dir, i) => arrow((n === 5 ? 4 : 6) + i * 10, cols[i], dir))}</>;
  } else if (id === "iconSet3Triangles") {
    // Official coloured triangles: green up-triangle, gold bar, red down-triangle.
    body = (
      <>
        <path d="M4 9.5L8.5 2.5 13 9.5z" fill={ICONSET_TONE.green} />
        <rect x={21} y={5} width={11} height={2.8} fill={ICONSET_TONE.gold} />
        <path d="M39 2.5l4.5 7 4.5-7z" fill={ICONSET_TONE.red} />
      </>
    );
  } else if (id.includes("TrafficLights") || id === "iconSetFourRedToBlack") {
    const four = id.includes("Four");
    const rimmed = id.includes("Rimmed");
    const cols =
      id === "iconSetFourRedToBlack"
        ? [ICONSET_TONE.red, "#f4a9a0", "#a6a6a6", "#404040"]
        : [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red, "#404040"];
    body = (
      <>
        {Array.from({ length: four ? 4 : 3 }, (_, i) =>
          dot(7 + i * 10, cols[i], rimmed),
        )}
      </>
    );
  } else if (id === "iconSetThreeSigns") {
    // Official "signs": green circle, gold triangle, red diamond.
    body = (
      <>
        <circle cx={7} cy={6} r={3.6} fill={ICONSET_TONE.green} />
        <path d="M22 9.5l4.5-7 4.5 7z" fill={ICONSET_TONE.gold} />
        <path d="M44 2.4l4 3.6-4 3.6-4-3.6z" fill={ICONSET_TONE.red} />
      </>
    );
  } else if (id.includes("Symbols")) {
    const circled = id.includes("Circled");
    // Official order: green check, gold exclamation, red cross.
    body = (
      <>
        {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
          <g key={c}>
            {circled && (
              <circle cx={8 + i * 12} cy={6} r={4.8} fill={c} stroke="none" />
            )}
            {i === 0 ? (
              <path
                d={`M${5 + i * 12} 6l2 2.4 3.4-4.4`}
                fill="none"
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
              />
            ) : i === 1 ? (
              <>
                <rect
                  x={7 + i * 12}
                  y={2.4}
                  width={1.9}
                  height={5}
                  fill={circled ? "#ffffff" : c}
                />
                <rect
                  x={7 + i * 12}
                  y={8.6}
                  width={1.9}
                  height={1.9}
                  fill={circled ? "#ffffff" : c}
                />
              </>
            ) : (
              <path
                d={`M${5.5 + i * 12} 3.5l5 5m0-5l-5 5`}
                stroke={circled ? "#ffffff" : c}
                strokeWidth={1.6}
                fill="none"
              />
            )}
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetThreeFlags") {
    body = (
      <>
        {[ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red].map((c, i) => (
          <g key={c}>
            <path d={`M${6 + i * 12} 11.5V1.5`} stroke="#595959" strokeWidth={1.4} />
            <path d={`M${6 + i * 12} 2l7.5 2.2-7.5 2.2z`} fill={c} />
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetThreeStars") {
    // Official: gold-filled, half-gold, outline-only stars, evenly spaced and NOT overlapping.
    const star = (cx: number, cy: number, r: number): string => {
      const pts: string[] = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        const rr = k % 2 ? r * 0.44 : r;
        pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
      }
      return `M${pts.join('L')}Z`;
    };
    body = (
      <>
        {[
          [ICONSET_TONE.gold, "#b58900"],
          ["#f2ddb0", "#b58900"],
          ["#ffffff", "#b58900"],
        ].map(([f, s], i) => (
          <path key={i} d={star(8 + i * 11.5, 6.4, 5)} fill={f} stroke={s} strokeWidth={0.9} />
        ))}
      </>
    );
  } else if (id.includes("Ratings")) {
    const n = id.includes("Four") ? 4 : 5;
    body = (
      <>
        {Array.from({ length: n }, (_, i) =>
          bar(
            3 + i * 9,
            i * 1.5 + 1.5,
            i === 0 ? "#a6a6a6" : i === 1 ? "#9db98f" : ICONSET_TONE.blue,
          ),
        )}
      </>
    );
  } else if (id === "iconSetFiveQuarters") {
    // Official: grey-rim pies going full dark -> empty (our own arc geometry).
    const wedge = (cx: number, frac: number): React.ReactNode => {
      if (frac <= 0) return null;
      if (frac >= 1)
        return <circle key={cx} cx={cx} cy={6} r={3.6} fill="#404040" />;
      const ang = frac * Math.PI * 2 - Math.PI / 2;
      const ex = cx + 3.6 * Math.cos(ang);
      const ey = 6 + 3.6 * Math.sin(ang);
      return (
        <path
          key={cx}
          d={`M${cx} 6V2.4A3.6 3.6 0 ${frac > 0.5 ? 1 : 0} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}Z`}
          fill="#404040"
        />
      );
    };
    body = (
      <>
        {[1, 0.75, 0.5, 0.25, 0].map((frac, i) => (
          <g key={i}>
            <circle
              cx={6 + i * 10}
              cy={6}
              r={3.6}
              fill="#ffffff"
              stroke="#595959"
              strokeWidth={0.9}
            />
            {wedge(6 + i * 10, frac)}
          </g>
        ))}
      </>
    );
  } else if (id === "iconSetFiveBoxes") {
    body = (
      <>
        {Array.from({ length: 5 }, (_, i) => (
          <rect
            key={i}
            x={2 + i * 9}
            y={2}
            width={8}
            height={8}
            fill={i < 3 ? ICONSET_TONE.blue : i === 3 ? "#dfe6ee" : "#f4f6f8"}
            stroke="#8f8f8f"
            strokeWidth={1}
          />
        ))}
      </>
    );
  }
  return (
    <svg
      className="sd-cf-iconset-preview"
      viewBox="0 0 55 13"
      width={100}
      height={22}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
};
