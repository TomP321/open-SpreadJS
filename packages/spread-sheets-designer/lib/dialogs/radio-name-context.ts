import { createContext, useContext } from 'react';

export const RadioNameContext = createContext<string | undefined>(undefined);

export function useRadioName(): string | undefined {
  return useContext(RadioNameContext);
}
