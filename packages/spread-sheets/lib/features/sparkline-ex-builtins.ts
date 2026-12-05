import { sparklineClass } from './sparkline-ex-base.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
/** Grafico da formula per una serie ad area piena con colori positivi/negativi, limiti e linee di riferimento opzionali. */
export const AreaSparkline = sparklineClass('AREASPARKLINE');
/** Grafico di distribuzione da formula; il record del valore include quartili, mediana e deviazione standard della popolazione. */
export const BoxPlotSparkline = sparklineClass('BOXPLOTSPARKLINE');
/** Grafico da formula che confronta una misura e un obiettivo su una scala con valore massimo e fasce di prestazione opzionali. */
export const BulletSparkline = sparklineClass('BULLETSPARKLINE');
/** Grafico da formula per le variazioni di un totale cumulato, con indice del punto, etichette e tipi degli elementi opzionali. */
export const CascadeSparkline = sparklineClass('CASCADESPARKLINE');
/** Grafico a colonne da formula basato su una riga o colonna di valori e impostazioni JSON opzionali; i metadati delle date non modificano la spaziatura. */
export const ColumnSparkline = sparklineClass('COLUMNSPARKLINE');
/** Indicatore da formula che confronta il valore corrente e quello obiettivo tra un minimo e un massimo, con etichette e opzioni per gli intervalli. */
export const GaugeKPISparkline = sparklineClass('GAUGEKPISPARKLINE');
/** Barra orizzontale da formula; il renderer limita la frazione a [-1, 1] e usa il valore assoluto come lunghezza della barra. */
export const HBarSparkline = sparklineClass('HBARSPARKLINE');
/** Istogramma da formula che raggruppa i dati numerici in intervalli e include impostazioni per l’aspetto di barre ed etichette. */
export const HistogramSparkline = sparklineClass('HISTOGRAMSPARKLINE');
/** Identità del grafico da formula IMAGE. Il suo createFunction restituisce null; questo costruttore non implementa il calcolo né il disegno delle immagini. */
export const ImageSparkline = sparklineClass('IMAGE');
/** Grafico a linee da formula basato su una riga o colonna di valori e impostazioni JSON opzionali; i metadati delle date non modificano la spaziatura. */
export const LineSparkline = sparklineClass('LINESPARKLINE');
/** Grafico da formula che confronta serie indicizzate di valori pianificati ed effettivi, con impostazioni di scostamento e di riferimento. */
export const LollipopVariSparkline = sparklineClass('LOLLIPOPVARISPARKLINE');
/** Grafico a calendario da formula che dispone i valori associati a date nell’anno e nel mese selezionati, con impostazioni dei colori. */
export const MonthSparkline = sparklineClass('MONTHSPARKLINE');
/** Grafico da formula per il contributo di un elemento indicizzato di una serie, con obiettivi cumulativi e opzioni di evidenziazione. */
export const ParetoSparkline = sparklineClass('PARETOSPARKLINE');
/** Grafico a torta da formula; gli argomenti numerici indicano l’ampiezza delle fette e le stringhe i colori. */
export const PieSparkline = sparklineClass('PIESPARKLINE');
/** Indicatore di avanzamento da formula; i valori finiti di avanzamento sono limitati a [0, 1]. */
export const ProgressSparkline = sparklineClass('PROGRESSSPARKLINE');
/** Grafico da formula dipendente dal contesto, che acquisisce un intervallo template e un valore di binding da valutare durante il disegno. */
export const RangeBlockSparkline = sparklineClass('RANGEBLOCKSPARKLINE');
/** Grafico da formula di un massimo di due matrici di punti, con limiti, linee di riferimento e opzioni dei simboli. */
export const ScatterSparkline = sparklineClass('SCATTERSPARKLINE');
/** Grafico di distribuzione da formula che calcola le frequenze a partire da una serie di valori. */
export const SpreadSparkline = sparklineClass('SPREADSPARKLINE');
/** Barra impilata da formula con una serie di punti, etichette/colori opzionali e posizioni degli obiettivi. */
export const StackedSparkline = sparklineClass('STACKEDSPARKLINE');
/** Indicatore di scostamento da formula con scostamento scalare, riferimento e limiti di scala opzionali. */
export const VariSparkline = sparklineClass('VARISPARKLINE');
/** Barra verticale da formula; il renderer limita la frazione a [-1, 1] e usa il valore assoluto come altezza della barra. */
export const VBarSparkline = sparklineClass('VBARSPARKLINE');
/** Grafico da formula che usa il segno di ogni valore diverso da zero; i metadati delle date non modificano la spaziatura. */
export const WinlossSparkline = sparklineClass('WINLOSSSPARKLINE');
/** Grafico a calendario da formula che dispone i valori associati a date nell’anno selezionato. */
export const YearSparkline = sparklineClass('YEARSPARKLINE', {
  /** Static day tables of the YEARSPARKLINE helper class (trial-observed). */
  daysOfMonth: [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31],
  dayInYear: [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365],
});

const classFor = new Map<string, new () => SparklineExObject>([
  ['AREASPARKLINE', AreaSparkline],
  ['BOXPLOTSPARKLINE', BoxPlotSparkline],
  ['BULLETSPARKLINE', BulletSparkline],
  ['CASCADESPARKLINE', CascadeSparkline],
  ['COLUMNSPARKLINE', ColumnSparkline],
  ['GAUGEKPISPARKLINE', GaugeKPISparkline],
  ['HBARSPARKLINE', HBarSparkline],
  ['HISTOGRAMSPARKLINE', HistogramSparkline],
  ['IMAGE', ImageSparkline],
  ['LINESPARKLINE', LineSparkline],
  ['LOLLIPOPVARISPARKLINE', LollipopVariSparkline],
  ['MONTHSPARKLINE', MonthSparkline],
  ['PARETOSPARKLINE', ParetoSparkline],
  ['PIESPARKLINE', PieSparkline],
  ['PROGRESSSPARKLINE', ProgressSparkline],
  ['RANGEBLOCKSPARKLINE', RangeBlockSparkline],
  ['SCATTERSPARKLINE', ScatterSparkline],
  ['SPREADSPARKLINE', SpreadSparkline],
  ['STACKEDSPARKLINE', StackedSparkline],
  ['VARISPARKLINE', VariSparkline],
  ['VBARSPARKLINE', VBarSparkline],
  ['WINLOSSSPARKLINE', WinlossSparkline],
  ['YEARSPARKLINE', YearSparkline],
]);
const shared = new Map<string, SparklineExObject>();
export function sparklineFor(name: string): SparklineExObject | undefined {
  const key = String(name).toUpperCase();
  let sparkline = shared.get(key);
  if (!sparkline) {
    const Ctor = classFor.get(key);
    if (!Ctor) return undefined;
    sparkline = new Ctor();
    shared.set(key, sparkline);
  }
  return sparkline;
}
