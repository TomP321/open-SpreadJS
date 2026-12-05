export const r = (key: string): string => `\${res.ribbon.home.${key}}`;
export const rcT = (key: string): string =>
  `\${res.ribbon.commandTexts.` + key + `}`;
export const rc = (key: string): string => `\${res.ribbon.commands.${key}}`;
