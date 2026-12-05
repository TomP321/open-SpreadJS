/** GS1 mod-10 check digit of the first 12 EAN-13 digits (weights 1/3 from the left). */
export function gs1Check(body12: string): number {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(body12[i]) * (i % 2 === 0 ? 1 : 3);
  return (10 - (sum % 10)) % 10;
}

/** EAN-8 check digit of the first 7 digits. */
export function ean8Check(body7: string): number {
  let sum = 0;
  for (let i = 0; i < 7; i++)
    sum += Number(body7[i]) * ((7 - i) % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10;
}
