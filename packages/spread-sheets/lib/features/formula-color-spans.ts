import { colorFormula } from './formula-color.ts';

/** Build the coloured span tree that mirrors the formula text. */
export function colorSpans(text: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const segment of colorFormula(text).segments) {
    const span = document.createElement('span');
    span.textContent = segment.text;
    if (segment.color) span.style.color = segment.color;
    fragment.append(span);
  }
  return fragment;
}
