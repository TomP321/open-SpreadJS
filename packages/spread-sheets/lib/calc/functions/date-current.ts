import { define, type DefinedFunction } from './common.ts';

export const DATE_CURRENT_FUNCTIONS: DefinedFunction[] = [
  define(
    'TODAY',
    0,
    0,
    () => {
      const now = new Date();
      return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    },
    { volatile: true },
  ),
  define('NOW', 0, 0, () => new Date(), { volatile: true }),
  // TASK 124: DATESTRING removed — the official 19.2.5 core does not register it
  // (measured: #NAME? and absent from the global function list).
];
