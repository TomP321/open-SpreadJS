import { Range } from '../primitives.ts';
import { DefaultDataValidator } from './default-data-validator.ts';
import { deserializeValue } from '../serialization.ts';
import { asRecord } from '../object-access.ts';

import { addressToRange } from './validation-address.ts';

export interface ValidatorRecord {
  ranges: Range[];
  validator: DefaultDataValidator;
}
export function validatorFromJSON(data: unknown): {
  record: ValidatorRecord;
  validator: DefaultDataValidator;
} {
  const json = asRecord(deserializeValue(data));
  const validator = new DefaultDataValidator();
  validator.fromJSON(json);
  const ranges = json.ranges;
  const list = typeof ranges === 'string' ? ranges.split(/\s*,\s*/) : ['A1'];
  return {
    record: {
      ranges: list.map((address) => addressToRange(address)),
      validator,
    },
    validator,
  };
}
