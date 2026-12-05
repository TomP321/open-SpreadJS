const EAN_L = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
];
const EAN_G = [
  '0100111',
  '0110011',
  '0011011',
  '0100001',
  '0011101',
  '0111001',
  '0000101',
  '0010001',
  '0001001',
  '0010111',
];
/** Right-hand set R: bitwise complement of the L pattern of the same digit. */
const EAN_R = EAN_L.map((pattern) =>
  pattern.replace(/0/g, 'x').replace(/1/g, '0').replace(/x/g, '1'),
);
/** Left-half parity for digits 2..7 selected by the first digit (GS1 general spec). */
const EAN_PARITY = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
];

/** GS1 mod-10 check digit: weights alternate 3,1,3,... from the RIGHTMOST body digit. */
export const eanCheck = (digits: string): number => {
  let sum = 0;
  const last = digits.length - 1;
  for (let i = 0; i <= last; i++)
    sum += Number(digits[i]) * ((last - i) % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10;
};

/** EAN-13 module string ('1' = dark): 101 + six L/G digits + 01010 + six R digits + 101 (95 modules). */
export function encodeEAN13(text: string): string | null {
  const digits = text.replace(/\D/g, '');
  if (digits.length < 12) return null;
  const body = digits.slice(0, 12);
  const check = eanCheck(body);
  let modules = '101';
  const parity = EAN_PARITY[Number(body[0])];
  for (let i = 1; i <= 6; i++)
    modules +=
      parity[i - 1] === 'L' ? EAN_L[Number(body[i])] : EAN_G[Number(body[i])];
  modules += '01010';
  for (let i = 7; i < 12; i++) modules += EAN_R[Number(body[i])];
  modules += EAN_R[check];
  modules += '101';
  return modules;
}

/** EAN-8 module string ('1' = dark): 101 + four L digits + 01010 + four R digits + 101 (67 modules). */
export function encodeEAN8(text: string): string | null {
  const digits = text.replace(/\D/g, '');
  if (digits.length < 7) return null;
  const body = digits.slice(0, 7);
  const check = eanCheck(body);
  let modules = '101';
  for (let i = 0; i < 4; i++) modules += EAN_L[Number(body[i])];
  modules += '01010';
  for (let i = 4; i < 7; i++) modules += EAN_R[Number(body[i])];
  modules += EAN_R[check];
  modules += '101';
  return modules;
}
