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

interface IconSetPreviewProps {
  id: string;
}

export const IconSetPreview: React.FC<IconSetPreviewProps> = ({ id }) => {
  return (
    <svg
      className="sd-cf-iconset-preview"
      viewBox="0 0 55 13"
      width={100}
      height={22}
      aria-hidden="true"
    >
      {renderIconSet(id)}
    </svg>
  );
};

function renderIconSet(id: string): React.ReactNode {
  switch (true) {
    case id.includes('Arrows'):
      return arrowPreview(id);
    case id === 'iconSet3Triangles':
      return trianglePreview();
    case id.includes('TrafficLights') || id === 'iconSetFourRedToBlack':
      return trafficLightPreview(id);
    case id === 'iconSetThreeSigns':
      return signPreview();
    case id.includes('Symbols'):
      return symbolPreview(id);
    case id === 'iconSetThreeFlags':
      return flagPreview();
    case id === 'iconSetThreeStars':
      return starPreview();
    case id.includes('Ratings'):
      return ratingPreview(id);
    case id === 'iconSetFiveQuarters':
      return quarterPreview();
    case id === 'iconSetFiveBoxes':
      return boxPreview();
    default:
      return null;
  }
}
