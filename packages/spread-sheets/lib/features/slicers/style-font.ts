import type { JsonRecord } from '../../serialization.ts';

export function setSlicerStyleFont(props: JsonRecord, font: string | null): void {
    props.font = font;
    if (font === null) return;
    const parts = String(font).split(/\s+/);
    if (parts.length >= 3) {
      const isWeight = (token: string): boolean => /^(bold|bolder|lighter|[1-9]00)$/.test(token);
      // Accept both CSS order ("italic bold ...") and the trial's own ("bold italic ...").
      const weightFirst = isWeight(parts[0]);
      const style = weightFirst ? parts[1] : parts[0];
      const weight = weightFirst ? parts[0] : parts[1];
      props.fontStyle = style === 'normal' ? null : style;
      props.fontWeight = weight === 'normal' ? null : weight;
      props.fontSize = parts[2];
      props.fontFamily = parts.slice(3).join(' ') || null;
    }
  }
