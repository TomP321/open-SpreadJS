export interface Hsl {
  h: number;
  s: number;
  l: number;
}

/** Convert the picker coordinates to the workbook's three integer RGB channels. */
export function hslChannels({ h, s, l }: Hsl): number[] {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const sector = h * 6;
  const x = chroma * (1 - Math.abs((sector % 2) - 1));
  let channels: number[];
  switch (Math.min(5, Math.floor(sector))) {
    case 0:
      channels = [chroma, x, 0];
      break;
    case 1:
      channels = [x, chroma, 0];
      break;
    case 2:
      channels = [0, chroma, x];
      break;
    case 3:
      channels = [0, x, chroma];
      break;
    case 4:
      channels = [x, 0, chroma];
      break;
    default:
      channels = [chroma, 0, x];
  }
  return channels.map((channel) =>
    Math.round((channel + l - chroma / 2) * 255),
  );
}
