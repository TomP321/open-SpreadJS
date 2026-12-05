export const escapeLabel = (label: string): string =>
  label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
