/** The trial numbers its sheets monotonically (`_id`) and gives each a random 8-character token (`__ID__`). */
let sheetIdCounter = 0;
const TOKEN_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/** Fresh identifier for a sheet: the token `getId()` answers and `__ID__` carries. */
export function nextSheetToken(): { id: number; token: string } {
  let token = '';
  for (let index = 0; index < 8; index++)
    token += TOKEN_ALPHABET[Math.floor(Math.random() * TOKEN_ALPHABET.length)]!;
  return { id: ++sheetIdCounter, token };
}
