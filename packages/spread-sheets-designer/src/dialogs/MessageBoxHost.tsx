import React, { useEffect, useRef } from 'react';
import type { DesignerApi as Designer } from '../designer-api.js';
import { resolveText } from '../resolve.js';

/* TASK 146 (data-tools/textToColumn line extras "×"/"i"): every message-box icon is drawn as
 * our own SVG (the trial has no text glyphs in its icons). */
const infoIcon = (
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="11.5" fill="#2f6fb5" />
    <rect x="13" y="11.5" width="2" height="8.5" rx="1" fill="#fff" />
    <circle cx="14" cy="8.5" r="1.4" fill="#fff" />
  </svg>
);
const errorIcon = (
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="11.5" fill="#c1372c" />
    <path d="m9.8 9.8 8.4 8.4m0-8.4-8.4 8.4" stroke="#fff" stroke-width="2.2" fill="none" />
  </svg>
);
const icons: Record<number, React.ReactElement> = { 1: infoIcon, 3: errorIcon };
/* TASK 108 (official probe): the warning icon in the trial is a yellow rounded triangle
 * with a white "!", not a filled circle. Drawn as our own SVG path (clean-room). */
const warningIcon = (
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <path d="M12.2 3.9a2.3 2.3 0 0 1 3.6 0l9.1 15.6a2.1 2.1 0 0 1-1.8 3.2H4.9a2.1 2.1 0 0 1-1.8-3.2z" fill="#e8a517" />
    <rect x="13" y="10" width="2" height="8" rx="1" fill="#fff" />
    <circle cx="14" cy="20.6" r="1.4" fill="#fff" />
  </svg>
);

export function MessageBoxHost({ designer }: { designer: Designer }): React.ReactElement {
  const box = designer.messageBox!;
  const buttons = box.buttons;
  // TASK 87: OK/Cancel follow the resource tree (Yes/No are not part of it and stay as-is).
  const list = buttons === 3 ? [
    { text: 'Yes', result: 2, primary: true }, { text: 'No', result: 3 },
  ] : buttons === 1 ? [
    { text: '${res.ok}', result: 1, primary: true }, { text: '${res.cancel}', result: 4 },
  ] : buttons === 2 ? [
    { text: 'Yes', result: 2, primary: true }, { text: 'No', result: 3 }, { text: '${res.cancel}', result: 4 },
  ] : [{ text: '${res.ok}', result: 1, primary: true }];
  // TASK 121: like the trial, a message box takes the keyboard immediately: the primary button
  // (OK / Yes) is focused on open, Enter works through it, Escape closes (result 0, as the
  // header close button does) and the focus returns to what had it before.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    rootRef.current?.querySelector<HTMLElement>('.gc-dialog-button-primary')?.focus();
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); designer.closeMessageBox(0); } };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      if (previous && previous.isConnected && document.contains(previous)) previous.focus();
    };
  }, [designer]);
  return (
    <div className="gc-designer-messagebox-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) designer.closeMessageBox(0); }}>
      {/* TASK 130: match the trial dialog AX contract (role=dialog + aria-label, no aria-modal). */}
      {/* TASK 135: the official message boxes match `.gc-designer-message-box` and carry
       * a `.gc-dialog-title` — mirror those names (our historic class stays). */}
      <div ref={rootRef} className="gc-designer-messagebox gc-designer-message-box gc-dialog" role="dialog" aria-label={box.title}>
        <div className="gc-messagebox-header">
          <div className="gc-messagebox-title gc-dialog-title">{resolveText(box.title, designer.resources)}</div>
          <button className="gc-dialog-close gc-designer-dialog-close-button" aria-label={resolveText('${res.close}', designer.resources) || 'Close'} onClick={() => designer.closeMessageBox(0)}>
            {/* TASK 146 (data-tools/textToColumn lines): the trial draws the close glyph as an
             * icon — no text node — so the message box exposes only its button captions. */}
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          </button>
        </div>
        {/* TASK 108 (official probe): the icon sits beside the message text, not the title. */}
        <div className="gc-messagebox-body">
          <div className={`gc-messagebox-icon${box.icon === 2 ? ' gc-messagebox-icon-triangle' : ` gc-messagebox-icon-${box.icon}`}`}>{box.icon === 2 ? warningIcon : (icons[box.icon] ?? infoIcon)}</div>
          <div className="gc-messagebox-text">{resolveText(box.text, designer.resources)}</div>
        </div>
        <div className="gc-dialog-footer">
          {list.map((button) => (
            <button key={button.text} aria-label={resolveText(button.text, designer.resources)} className={`gc-dialog-button${button.primary ? ' gc-dialog-button-primary' : ''}`} onClick={() => designer.closeMessageBox(button.result)}>{/* TASK 148: the caption span with `padding: 0 1em` is how the trial sizes its dialog buttons (text + 2em + 1px/6px + 1px border, min 80px). */}<span className="gc-dialog-button-text">{resolveText(button.text, designer.resources)}</span></button>
          ))}
        </div>
      </div>
    </div>
  );
}
