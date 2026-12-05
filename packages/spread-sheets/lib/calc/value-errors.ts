/** Error values used by the engine. */
// Literal types are required for the ErrorCodeValue union below.
export const ErrorCode = {
  null: '#NULL!',
  div0: '#DIV/0!',
  value: '#VALUE!',
  ref: '#REF!',
  name: '#NAME?',
  num: '#NUM!',
  na: '#N/A',
  spill: '#SPILL!',
  calc: '#CALC!',
  gettingData: '#GETTING_DATA',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];

/**
 * Numeric error identities, copied from what the official 19.2.5 trial answers
 * for `JSON.stringify(…getValue())` (its error object serialises as
 * `{ _calcError, _code }` through a `toJSON` method on the prototype).
 */
export const ErrorCodeValueMap: Record<string, number> = {
  '#NULL!': 0,
  '#DIV/0!': 7,
  '#VALUE!': 15,
  '#REF!': 23,
  '#NAME?': 29,
  '#NUM!': 36,
  '#N/A': 42,
  '#GETTING_DATA': 101,
  '#SPILL!': 99,
  '#CALC!': 100,
};

/**
 * Valore di errore restituito dalla valutazione di una formula, anziché un'eccezione JavaScript.
 * Convertilo in testo per visualizzarlo o serializza il letterale di errore e il suo identificativo numerico.
 */
export class CalcError {
  error: string;
  constructor(error: string) {
    this.error = error;
  }
  /** Incapsula un letterale senza verificare che sia un codice di errore noto del foglio di calcolo. */
  static parse(value: string): CalcError {
    return new CalcError(value);
  }
  toString(): string {
    return this.error;
  }
  /** Restituisce un oggetto di errore indipendente con lo stesso letterale. */
  clone(): CalcError {
    return new CalcError(this.error);
  }
  /** Serializza il letterale e il codice numerico; i letterali non riconosciuti usano il codice zero. */
  toJSON(): { _calcError: string; _code: number } {
    return {
      _calcError: this.error,
      _code: ErrorCodeValueMap[this.error] ?? 0,
    };
  }
}

const KNOWN_ERRORS = new Set<string>(Object.values(ErrorCode));

/** Recognises reference-compatible/Excel error literals. */
export function isErrorString(value: string): boolean {
  return KNOWN_ERRORS.has(value);
}

export function isError(value: unknown): value is CalcError {
  return value instanceof CalcError;
}

export function error(code: string): CalcError {
  return new CalcError(code);
}

/**
 * Thrown by coercion helpers to short-circuit the evaluation of a function.
 * Caught by the evaluator and converted to the error value.
 */
export class ErrorThrown {
  constructor(readonly value: CalcError) {}
}

export function raise(code: string): never {
  throw new ErrorThrown(new CalcError(code));
}

export function raiseError(value: CalcError): never {
  throw new ErrorThrown(value);
}
