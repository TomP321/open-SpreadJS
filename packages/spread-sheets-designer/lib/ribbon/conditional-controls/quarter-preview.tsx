import type React from 'react';

export function quarterPreview(): React.ReactNode {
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
    return (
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
}
