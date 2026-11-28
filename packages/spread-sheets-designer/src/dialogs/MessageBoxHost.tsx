import React, { useEffect, useRef } from 'react';
import type { DesignerApi as Designer } from '../designer-api.js';
import { resolveText } from '../resolve.js';

const icons: Record<number, string> = { 1: 'i', 3: '×' };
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
      <div ref={rootRef} className="gc-designer-messagebox gc-dialog" role="dialog" aria-label={box.title}>
        <div className="gc-messagebox-header">
          <div className="gc-messagebox-title">{resolveText(box.title, designer.resources)}</div>
          <button className="gc-dialog-close" aria-label={resolveText('${res.close}', designer.resources) || 'Close'} onClick={() => designer.closeMessageBox(0)}>×</button>
        </div>
        {/* TASK 108 (official probe): the icon sits beside the message text, not the title. */}
        <div className="gc-messagebox-body">
          <div className={`gc-messagebox-icon${box.icon === 2 ? ' gc-messagebox-icon-triangle' : ` gc-messagebox-icon-${box.icon}`}`}>{box.icon === 2 ? warningIcon : (icons[box.icon] ?? 'i')}</div>
          <div className="gc-messagebox-text">{resolveText(box.text, designer.resources)}</div>
        </div>
        <div className="gc-dialog-footer">
          {list.map((button) => (
            <button key={button.text} aria-label={resolveText(button.text, designer.resources)} className={`gc-dialog-button${button.primary ? ' gc-dialog-button-primary' : ''}`} onClick={() => designer.closeMessageBox(button.result)}>{resolveText(button.text, designer.resources)}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
