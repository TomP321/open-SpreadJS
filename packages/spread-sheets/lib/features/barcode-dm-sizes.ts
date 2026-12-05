/*
 * Square ECC 200 sizes. `region` is the data-module side of one block region
 * and `regions` the number of regions in the whole symbol (sqrt gives the
 * regions per side). Multi-block sizes interleave error correction codewords
 * between the blocks; the data codewords stay in stream order.
 */
interface DMSize {
  data: number;
  ec: number;
  region: number;
  regions: number;
  blocks: number;
}
export const DM_TABLE: DMSize[] = [
  { data: 3, ec: 5, region: 8, regions: 1, blocks: 1 },
  { data: 5, ec: 7, region: 10, regions: 1, blocks: 1 },
  { data: 8, ec: 10, region: 12, regions: 1, blocks: 1 },
  { data: 12, ec: 12, region: 14, regions: 1, blocks: 1 },
  { data: 18, ec: 14, region: 16, regions: 1, blocks: 1 },
  { data: 22, ec: 18, region: 18, regions: 1, blocks: 1 },
  { data: 30, ec: 20, region: 20, regions: 1, blocks: 1 },
  { data: 36, ec: 24, region: 22, regions: 1, blocks: 1 },
  { data: 44, ec: 28, region: 24, regions: 1, blocks: 1 },
  { data: 62, ec: 36, region: 14, regions: 4, blocks: 1 },
  { data: 86, ec: 42, region: 16, regions: 4, blocks: 1 },
  { data: 114, ec: 48, region: 18, regions: 4, blocks: 1 },
  { data: 144, ec: 56, region: 20, regions: 4, blocks: 1 },
  { data: 174, ec: 68, region: 22, regions: 4, blocks: 1 },
  { data: 204, ec: 84, region: 24, regions: 4, blocks: 2 },
  { data: 280, ec: 112, region: 14, regions: 16, blocks: 2 },
  { data: 368, ec: 144, region: 16, regions: 16, blocks: 4 },
  { data: 456, ec: 192, region: 18, regions: 16, blocks: 4 },
  { data: 576, ec: 224, region: 20, regions: 16, blocks: 4 },
  { data: 696, ec: 272, region: 22, regions: 16, blocks: 4 },
  { data: 816, ec: 336, region: 24, regions: 16, blocks: 6 },
  { data: 1050, ec: 408, region: 18, regions: 36, blocks: 6 },
  { data: 1304, ec: 496, region: 20, regions: 36, blocks: 8 },
];
