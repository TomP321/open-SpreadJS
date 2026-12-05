import type { FC } from 'react';

interface PaperPreviewProps {
  name: string;
  size: string;
}

export const PaperPreview: FC<PaperPreviewProps> = ({ name, size }) => {
  const dimensions = size.match(/([\d.]+)\u2033?\u00d7([\d.]+)/);
  let width = dimensions ? Number.parseFloat(dimensions[1]) : 8.5;
  let height = dimensions ? Number.parseFloat(dimensions[2]) : 11;
  if (name === 'Tabloid' || name === 'A3') [width, height] = [height, width];
  const scale = Math.min(21 / width, 36 / height);
  return (
    <svg
      width="24"
      height="40"
      viewBox="0 0 24 40"
      role="presentation"
      aria-hidden="true"
    >
      <rect
        x={(24 - width * scale) / 2}
        y={(40 - height * scale) / 2}
        width={width * scale}
        height={height * scale}
        fill="#ffffff"
        stroke="#8a8a8a"
        strokeWidth={1.8}
      />
    </svg>
  );
};
