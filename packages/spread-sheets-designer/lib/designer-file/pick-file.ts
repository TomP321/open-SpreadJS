/** Opens a native file picker and resolves with the chosen file (null on cancel). */
export function pickFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    // Keep the element reachable in the DOM until it is done (assistive tech and
    // automated tests can only drive inputs that exist on the page).
    input.className = 'gc-designer-file-input';
    input.style.display = 'none';
    document.body.appendChild(input);
    const finish = (file: File | null): void => {
      input.remove();
      resolve(file);
    };
    input.onchange = () => finish(input.files?.[0] ?? null);
    // A cancelled picker fires no event at all in most browsers; focus-return
    // cleanup keeps the backstage usable (resolve(null)) after the dialog closes.
    window.addEventListener(
      'focus',
      () =>
        setTimeout(() => {
          if (!input.files?.length) finish(null);
        }, 1500),
      { once: true },
    );
    input.click();
  });
}
