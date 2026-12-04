import type { Worksheet } from '../../worksheet.ts';
import type { Slicer } from './slicer.ts';

export type SlicerModelState = Omit<Slicer, never> & {
  _sheet?: Worksheet;
  emit(propertyName: string): void;
};
