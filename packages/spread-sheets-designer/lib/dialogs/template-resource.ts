/** TASK 87: dialog captions are placeholders under res.dialogs, resolved by the dialog host. */
export const sr = (key: string): string => `\${res.dialogs.${key}}`;
