export class SparklineExValue {
  readonly typeName = 'SparklineExValue';
  constructor(
    public name: string,
    public value: Record<string, unknown>,
  ) {}
  toString(): string {
    return '';
  }
}

export class BarcodeExValue {
  /**
   * TASK 46: the trial reports `BC_*` results as a `SparklineExValue`-shaped record whose
   * payload carries `isBarcode: true` (probe bc46p); our own class stays distinct so the
   * renderer can branch on it.
   */
  readonly typeName = 'SparklineExValue';
  constructor(
    public name: string,
    public value: Record<string, unknown>,
  ) {}
  toString(): string {
    return '';
  }
}

export class ImageExValue {
  readonly typeName = 'ImageExValue';
  constructor(public value: Record<string, unknown>) {}
  toString(): string {
    return '';
  }
}
