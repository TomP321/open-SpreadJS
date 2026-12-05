import { CalcError } from './value-errors.ts';
import {
  SparklineExValue,
  BarcodeExValue,
  ImageExValue,
} from './value-extensions.ts';
import { ReferenceValue } from './value-reference.ts';
import { CalcArray } from './value-array.ts';
import type { LambdaValue } from './value-environment.ts';
import { MissingValue } from './value-missing.ts';

export type ScalarValue =
  | number
  | string
  | boolean
  | Date
  | CalcError
  | SparklineExValue
  | BarcodeExValue
  | ImageExValue
  | null;

export type Value =
  ScalarValue | ReferenceValue | CalcArray | LambdaValue | MissingValue;
