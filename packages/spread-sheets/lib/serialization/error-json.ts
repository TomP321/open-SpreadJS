import type { CalcError } from '../calc/values.ts';
import { ErrorCodeValueMap } from '../calc/values.ts';

/** The workbook-JSON identity the trial gives a cached error cell (TASK 144 battery). */
export function trialErrorJSON(value: CalcError): {
  _code: number;
  _error: string;
  zYr: true;
} {
  return {
    _code: ErrorCodeValueMap[value.error] ?? 0,
    _error: value.error,
    zYr: true,
  };
}
