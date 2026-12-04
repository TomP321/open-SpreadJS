import type React from 'react';
import { arrowPreview } from './arrow-preview.tsx';
import { trianglePreview } from './triangle-preview.tsx';
import { trafficLightPreview } from './traffic-light-preview.tsx';
import { signPreview } from './sign-preview.tsx';
import { symbolPreview } from './symbol-preview.tsx';
import { flagPreview } from './flag-preview.tsx';
import { starPreview } from './star-preview.tsx';
import { ratingPreview } from './rating-preview.tsx';
import { quarterPreview } from './quarter-preview.tsx';
import { boxPreview } from './box-preview.tsx';

interface IconSetPreviewProps { id: string }

export const IconSetPreview: React.FC<IconSetPreviewProps> = ({ id }) => {
  let body: React.ReactNode = null;
  if (id.includes("Arrows")) {
    body = arrowPreview(id);
  } else if (id === "iconSet3Triangles") {
    body = trianglePreview();
  } else if (id.includes("TrafficLights") || id === "iconSetFourRedToBlack") {
    body = trafficLightPreview(id);
  } else if (id === "iconSetThreeSigns") {
    body = signPreview();
  } else if (id.includes("Symbols")) {
    body = symbolPreview(id);
  } else if (id === "iconSetThreeFlags") {
    body = flagPreview();
  } else if (id === "iconSetThreeStars") {
    body = starPreview();
  } else if (id.includes("Ratings")) {
    body = ratingPreview(id);
  } else if (id === "iconSetFiveQuarters") {
    body = quarterPreview();
  } else if (id === "iconSetFiveBoxes") {
    body = boxPreview();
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
