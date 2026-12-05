// Trial-observed defaults (probes `touch:strip0`, `touch:workbook-strip`, `touch:item`).
const DEFAULT_ITEM_FONT = 'normal 12px Arial';

/** Voce di comando touch con etichetta, URL dell'immagine, font, colore e callback opzionali. Aggiungila a una TouchToolStrip per renderla visibile. */
export class TouchToolStripItem {
  private _name: string | null;
  private _text: string | null;
  private _image: string | null;
  private _font = DEFAULT_ITEM_FONT;
  private _foreColor: string | null = null;
  /** @internal command / visibility gate (constructor args 4 / 5). */
  _command?: (...args: unknown[]) => unknown;
  _canExecute?: () => boolean;

  /** Il comando viene eseguito al clic senza argomenti. La callback opzionale canExecute è valutata a ogni disegno e nasconde il pulsante se restituisce false; non impedisce direttamente l'esecuzione del comando. */
  constructor(
    name?: string,
    text?: string,
    image?: string,
    command?: unknown,
    canExecute?: unknown,
  ) {
    this._name = name === undefined ? null : String(name);
    this._text = text === undefined ? null : String(text);
    this._image = image === undefined ? null : String(image);
    // The constructor accepts unknown callbacks; the runtime function check cannot infer their call signatures.
    if (typeof command === 'function')
      this._command = command as (...args: unknown[]) => unknown;
    // Visibility gates are invoked without arguments and compared against false.
    if (typeof canExecute === 'function')
      this._canExecute = canExecute as () => boolean;
  }

  name(value?: string): string | TouchToolStripItem | null {
    if (value === undefined) return this._name;
    this._name = String(value);
    return this;
  }

  text(value?: string): string | TouchToolStripItem | null {
    if (value === undefined) return this._text;
    this._text = String(value);
    return this;
  }

  /** Legge o imposta l'URL dell'immagine usata come sfondo CSS del pulsante. */
  image(value?: string): string | TouchToolStripItem | null {
    if (value === undefined) return this._image;
    this._image = String(value);
    return this;
  }

  /** Legge o imposta la proprietà CSS abbreviata font. */
  font(value?: string): string | TouchToolStripItem {
    if (value === undefined) return this._font;
    this._font = String(value);
    return this;
  }

  /** Legge o imposta il colore del testo; null indica quello predefinito del renderer. */
  foreColor(value?: string): string | TouchToolStripItem | null {
    if (value === undefined) return this._foreColor;
    this._foreColor = String(value);
    return this;
  }

  /** @internal `canExecute` gates DISPLAY only, evaluated once per render (probes `touch4:canexec`, `touch5:gate-count`). */
  _visible(): boolean {
    return this._canExecute ? this._canExecute() !== false : true;
  }

  /** @internal Tapping runs the command even when the item is gated off (probe `touch4:canexec`: a hidden button's click listener still executes). */
  _exec(): unknown {
    return this._command ? this._command() : undefined;
  }
}
