import { ScaleRule } from './cf-scale-rule.ts';
import { Style, Range } from '../primitives.ts';
import { IconCriterion, iconCount } from './cf-icon-criterion.ts';
import { RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeIconSetJSON, readIconSetJSON } from './cf-icon-set-json.ts';

/**
 * Mostra un’icona selezionata tramite soglie numeriche anziché una scala di colori.
 * @remarks Parziale: i descrittori delle icone personalizzate vengono memorizzati, ma il calcolo della visualizzazione
 * usa l’identificativo numerico del set e l’indice della soglia anziché i singoli descrittori.
 * I nomi dei set espressi come stringhe vengono memorizzati ma non risolti in identificativi numerici per il rendering.
 */
export class IconSetRule extends ScaleRule {
  iconSet: number | string = 0;
  /** La selezione delle icone avviene nel calcolo della visualizzazione della raccolta, non nella condizione di stile. */
  override evaluate(): Style | null {
    return null;
  }
  criteria: IconCriterion[] = [];
  iconInfos: { iconSetType: number | string; iconIndex: number }[] = [];
  reverse = false;
  iconOnly = false;
  constructor(iconSetType: number | string, ranges: Range[]) {
    super(
      RuleType.iconSetRule,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      ranges,
    );
    this.iconSet = iconSetType;
    this.resetCriteria();
    // TASK 115: the trial's IconSetRule never exposes the scale slots (its icons use `iconCriteria`) —
    // the min*/mid*/max* getters report null, except midValue 50 and maxType autoMax(7)
    // (probe: fresh addIconSetRule('3TrafficLights1') and Excel-made iconSet import agree).
    // Preserve runtime null in unused slots without widening the published field types.
    this.minTypeValue = null as unknown as number;
    this.minValueValue = null as unknown as number | string;
    this.minColorValue = null as unknown as string;
    this.midTypeValue = null as unknown as number;
    this.midValueValue = 50;
    this.midColorValue = null as unknown as string;
    this.maxTypeValue = 7;
    this.maxValueValue = null as unknown as number | string;
    this.maxColorValue = null as unknown as string;
  }
  private resetCriteria(): void {
    const count = iconCount(this.iconSet);
    this.criteria = Array.from(
      { length: Math.max(0, count - 1) },
      (_, index) => {
        // TASK 134 (batt5b `icon_*.json`, TASK 149b re-probe): the API's default percentile
        // boundaries are plain NUMBERS (33/67); the official DIALOG passes its widget text as
        // formula strings ("=33"/"=67") — the Designer dialog sets those via `iconCriteria()`.
        const boundary = Math.round(((index + 1) * 100) / count);
        return new IconCriterion(true, 4, boundary);
      },
    );
    this.iconInfos = Array.from({ length: count }, (_, index) => ({
      iconSetType: this.iconSet,
      iconIndex: index,
    }));
  }
  /** Crea un descrittore di icona usando un indice a partire da 0 nel set; non restituisce un’immagine. */
  static getIcon(iconSetType: number, iconIndex: number): unknown {
    return { iconSetType, iconIndex };
  }
  /** Impostare un nuovo set sostituisce i criteri personalizzati e i descrittori delle icone con quelli predefiniti a intervalli regolari. */
  iconSetType(value?: number | string): number | string | this {
    if (value === undefined) return this.iconSet;
    this.iconSet = value;
    this.resetCriteria();
    return this;
  }
  /** Legge o sostituisce l’array effettivo delle soglie; fornisci le soglie in ordine crescente. */
  iconCriteria(value?: IconCriterion[]): IconCriterion[] | this {
    if (value === undefined) return this.criteria;
    this.criteria = value;
    return this;
  }
  /** @remarks Parziale: memorizza i descrittori per la serializzazione e il conteggio in ordine inverso, non per disegnare le singole icone. */
  icons(
    iconInfos?: { iconSetType: number | string; iconIndex: number }[],
  ): { iconSetType: number | string; iconIndex: number }[] | this {
    if (iconInfos === undefined) return this.iconInfos;
    this.iconInfos = iconInfos;
    return this;
  }
  reverseIconOrder(value?: boolean): boolean | this {
    if (value === undefined) return this.reverse;
    this.reverse = value;
    return this;
  }
  showIconOnly(value?: boolean): boolean | this {
    if (value === undefined) return this.iconOnly;
    this.iconOnly = value;
    return this;
  }
  /** Azzera lo stato base della regola e ricostruisce gli array predefiniti di soglie e descrittori. */
  override reset(): void {
    super.reset();
    this.resetCriteria();
  }
  override toJSON(): JsonRecord {
    const base = super.toJSON();
    return writeIconSetJSON.call(this, base);
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    readIconSetJSON.call(this, json);
  }
}
