export interface SparklineFunctionSpec {
  name: string;
  min: number;
  max: number;
  acceptsArray?: boolean[];
  acceptsReference?: boolean[];
  contextSensitive?: boolean;
}

/** Arity and flag tables observed on the trial via `createFunction()`. */
export const SPARKLINE_FUNCTION_SPECS: SparklineFunctionSpec[] = [
  {
    name: 'AREASPARKLINE',
    min: 1,
    max: 7,
    acceptsArray: [true],
    acceptsReference: [true],
  },
  {
    name: 'BOXPLOTSPARKLINE',
    min: 1,
    max: 10,
    acceptsArray: [true],
    acceptsReference: [true],
  },
  {
    name: 'BULLETSPARKLINE',
    min: 3,
    max: 17,
    acceptsReference: new Array(17).fill(true),
  },
  {
    name: 'CASCADESPARKLINE',
    min: 1,
    max: 10,
    acceptsArray: [true, false, true],
    acceptsReference: [true, false, true],
  },
  {
    name: 'COLUMNSPARKLINE',
    min: 2,
    max: 5,
    acceptsArray: [true, false, true],
    acceptsReference: [true, false, true],
  },
  {
    name: 'GAUGEKPISPARKLINE',
    min: 4,
    max: 255,
    acceptsReference: [
      true,
      true,
      true,
      true,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
    ],
  },
  { name: 'HBARSPARKLINE', min: 1, max: 4, acceptsReference: [true] },
  {
    name: 'HISTOGRAMSPARKLINE',
    min: 1,
    max: 9,
    acceptsArray: new Array(9).fill(true),
    acceptsReference: [true],
  },
  {
    name: 'LOLLIPOPVARISPARKLINE',
    min: 3,
    max: 13,
    acceptsArray: [true, true],
    acceptsReference: [true, true, false, true, true, true],
  },
  {
    name: 'LINESPARKLINE',
    min: 2,
    max: 5,
    acceptsArray: [true, false, true],
    acceptsReference: [true, false, true],
  },
  {
    name: 'MONTHSPARKLINE',
    min: 3,
    max: 7,
    acceptsArray: [false, false, true, true],
    acceptsReference: [false, false, true, true],
  },
  {
    name: 'PARETOSPARKLINE',
    min: 2,
    max: 12,
    acceptsArray: [true, false, true],
    acceptsReference: [true, false, true],
  },
  {
    name: 'PIESPARKLINE',
    min: 1,
    max: 255,
    acceptsArray: [true],
    acceptsReference: [true],
  },
  { name: 'PROGRESSSPARKLINE', min: 2, max: 5 },
  {
    name: 'RANGEBLOCKSPARKLINE',
    min: 2,
    max: 2,
    acceptsReference: [true],
    contextSensitive: true,
  },
  {
    name: 'SCATTERSPARKLINE',
    min: 1,
    max: 18,
    acceptsArray: [true, true],
    acceptsReference: [true, true],
  },
  {
    name: 'SPREADSPARKLINE',
    min: 1,
    max: 7,
    acceptsArray: [true],
    acceptsReference: [true],
  },
  {
    name: 'STACKEDSPARKLINE',
    min: 1,
    max: 13,
    acceptsArray: [true, true, true],
    acceptsReference: [true, true, true],
  },
  {
    name: 'VARISPARKLINE',
    min: 1,
    max: 10,
    acceptsReference: new Array(10).fill(true),
  },
  { name: 'VBARSPARKLINE', min: 1, max: 4, acceptsReference: [true] },
  {
    name: 'WINLOSSSPARKLINE',
    min: 2,
    max: 5,
    acceptsArray: [true, false, true],
    acceptsReference: [true, false, true],
  },
  {
    name: 'YEARSPARKLINE',
    min: 2,
    max: 6,
    acceptsArray: [false, true, true],
    acceptsReference: [false, true, true],
  },
];

export const specFor = new Map(
  SPARKLINE_FUNCTION_SPECS.map((spec) => [spec.name, spec]),
);
export const FLAG_SLOTS = 255;
