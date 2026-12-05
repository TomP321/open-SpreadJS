import { ScaleRule } from './cf-scale-rule.ts';
import { Style, Range } from '../primitives.ts';
import { RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeDataBarJSON, readDataBarJSON } from './cf-data-bar-json.ts';

/**
 * Visualizza un intervallo numerico con una barra nella cella. I limiti inferiore e superiore
 * della scala determinano la lunghezza della barra; gli intervalli con valori negativi possono mostrare un asse dello zero.
 */
export class DataBarRule extends ScaleRule {
  colorValue = '#638ec6';
  /** La geometria della barra viene calcolata dalla raccolta di regole, non dalla condizione di stile ordinaria. */
  override evaluate(): Style | null {
    return null;
  }
  constructor(
    minType: number,
    minValue: number | string,
    maxType: number,
    maxValue: number | string,
    color: string,
    ranges: Range[],
  ) {
    super(
      RuleType.dataBarRule,
      minType,
      minValue,
      undefined,
      undefined,
      undefined,
      undefined,
      maxType,
      maxValue,
      undefined,
      ranges,
    );
    this.colorValue = color;
    // TASK 115: the trial's DataBarRule reports `null` (not a default) for the scale slots it
    // never uses — mid* and the min/max colours stay null unless explicitly set (probe off-cf1:
    // reading a 2-cfvo dataBar gives minColor/midColor/midType/midValue/maxColor === null).
    // Preserve runtime null in unused slots without widening the published field types.
    this.midTypeValue = null as unknown as number;
    this.midValueValue = null as unknown as number | string;
    this.midColorValue = null as unknown as string;
    this.minColorValue = null as unknown as string;
    this.maxColorValue = null as unknown as string;
  }
  color(value?: string): unknown {
    if (value === undefined) return this.colorValue;
    this.colorValue = value;
    return this;
  }
  /** Seleziona il riempimento sfumato anziché uniforme; di default vale true. */
  gradient(value?: boolean): unknown {
    if (value === undefined) return this.gradientValue ?? true;
    this.gradientValue = value;
    return this;
  }
  gradientValue?: boolean;
  /** Se true, nasconde il valore formattato della cella accanto alla barra. */
  showBarOnly(value?: boolean): unknown {
    if (value === undefined) return this.showBarOnlyValue ?? false;
    this.showBarOnlyValue = value;
    return this;
  }
  showBarOnlyValue?: boolean;
  showBorder(value?: boolean): unknown {
    if (value === undefined) return this.showBorderValue ?? false;
    this.showBorderValue = value;
    return this;
  }
  showBorderValue?: boolean;
  borderColor(value?: string): unknown {
    if (value === undefined) return this.borderColorValue;
    this.borderColorValue = value;
    return this;
  }
  borderColorValue?: string;
  negativeFillColor(value?: string): unknown {
    if (value === undefined) return this.negativeFillColorValue;
    this.negativeFillColorValue = value;
    return this;
  }
  negativeFillColorValue?: string;
  /** Abilita il riempimento personalizzato per i valori negativi; altrimenti il renderer usa il rosso. */
  useNegativeFillColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeFillColorValue ?? false;
    this.useNegativeFillColorValue = value;
    return this;
  }
  useNegativeFillColorValue?: boolean;
  negativeBorderColor(value?: string): unknown {
    if (value === undefined) return this.negativeBorderColorValue;
    this.negativeBorderColorValue = value;
    return this;
  }
  negativeBorderColorValue?: string;
  /** Abilita un colore di bordo separato per i valori negativi anziché quello normale. */
  useNegativeBorderColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeBorderColorValue ?? false;
    this.useNegativeBorderColorValue = value;
    return this;
  }
  useNegativeBorderColorValue?: boolean;
  axisColor(value?: string): unknown {
    if (value === undefined) return this.axisColorValue ?? 'black';
    this.axisColorValue = value;
    return this;
  }
  axisColorValue?: string;
  /** @remarks Parziale: di default vale automatic; none non nasconde l’asse negli intervalli con valori negativi. */
  axisPosition(value?: number): unknown {
    if (value === undefined) return this.axisPositionValue ?? 0;
    this.axisPositionValue = value;
    return this;
  }
  axisPositionValue?: number;
  /** Seleziona la direzione di crescita della barra con BarDirection: da sinistra a destra (default) o da destra a sinistra. */
  dataBarDirection(value?: number): unknown {
    if (value === undefined) return this.directionValue ?? 0;
    this.directionValue = value;
    return this;
  }
  directionValue?: number;
  override toJSON(): JsonRecord {
    const base = super.toJSON();
    return writeDataBarJSON.call(this, base);
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    readDataBarJSON.call(this, json);
  }
}
