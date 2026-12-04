import type React from 'react';
import { ICONSET_TONE } from './iconset-tone.ts';

export function trafficLightPreview(id: string): React.ReactNode {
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
    const four = id.includes("Four");
    const rimmed = id.includes("Rimmed");
    const cols =
      id === "iconSetFourRedToBlack"
        ? [ICONSET_TONE.red, "#f4a9a0", "#a6a6a6", "#404040"]
        : [ICONSET_TONE.green, ICONSET_TONE.gold, ICONSET_TONE.red, "#404040"];
    return (
      <>
        {Array.from({ length: four ? 4 : 3 }, (_, i) =>
          dot(7 + i * 10, cols[i], rimmed),
        )}
      </>
    );
}
