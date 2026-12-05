/** Extra Paste Special options: arithmetic operation and the skip-blanks switch. */
export interface PasteOptions {
  operation?: 'none' | 'add' | 'subtract' | 'multiply' | 'divide';
  skipBlanks?: boolean;
  transpose?: boolean;
}
