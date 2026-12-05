// Generated from public API enum facts; no vendor implementation or comments.
export namespace GC {
export namespace Data {
/** Flag bit per i metadati di stato di righe e colonne. hasRowState di TableSheet riconosce attualmente solo active, selected, dirty, inserted e updated. */
export enum RowColumnStates {
"hover" = 1,
"readonly" = 4,
"active" = 16,
"selected" = 32,
"dirty" = 64,
"inserted" = 128,
"updated" = 256,
"pin" = 1024,
"primaryKey" = 2048,
"required" = 4096,
}
}
export namespace Data {
/** Direzione di una regola di stato della vista. @remarks Parziale: le regole personalizzate memorizzano la direzione ma il renderer non la applica. */
export enum StateRuleDirection {
"none" = 0,
"row" = 1,
"column" = 2,
"both" = 3,
}
}
export namespace Data {
/** Codici area per le regole di stile della vista: intestazione di colonna o viewport dati. @remarks Parziale: le regole personalizzate memorizzano l'area ma il renderer non la applica. */
export enum ViewArea {
"colHeader" = 1,
"viewport" = 3,
}
}
export namespace Pivot {
/** Asse su cui collocare il raggruppamento dei campi valore; usa dataPosition con un indice di inserimento a partire da zero. */
export enum DataPosition {
"row" = 0,
"col" = 1,
"none" = 2,
}
}
export namespace Pivot {
/** Unità di calendario per raggruppare un campo sorgente. @remarks Parziale: sono implementati giorni, mesi, trimestri e anni; le unità orarie vengono ricondotte ai giorni. */
export enum DateGroupType {
"seconds" = 0,
"minutes" = 1,
"hours" = 2,
"days" = 3,
"months" = 4,
"quarters" = 5,
"years" = 6,
}
}
export namespace Pivot {
/** Componente del calendario per i descrittori dei filtri avanzati sulle date. @remarks Non implementato: il valutatore dei filtri pivot non interpreta questi componenti. */
export enum PivotAdvancedDateFilterBy {
"month" = 1,
"quarter" = 2,
"year" = 3,
}
}
export namespace Pivot {
/** Confronto delle etichette degli elementi pivot. Le etichette numeriche sono confrontate come numeri; i controlli di prefisso e suffisso distinguono maiuscole e minuscole. @remarks Parziale: nel valutatore attuale i confronti maggiore o uguale e minore o uguale sono invertiti. */
export enum PivotCaptionFilterOperator {
"equalsTo" = 0,
"notEqualsTo" = 1,
"beginsWith" = 2,
"doesNotBeginWith" = 3,
"endsWith" = 4,
"doesNotEndWith" = 5,
"contains" = 6,
"doesNotContain" = 7,
"greaterThan" = 8,
"greaterThanOrEqualsTo" = 9,
"lessThan" = 10,
"lessThanOrEqualsTo" = 11,
"between" = 12,
"notBetween" = 13,
}
}
export namespace Pivot {
/** Identifica i dati di un filtro per etichetta, data, valore aggregato o posizione in classifica. @remarks Parziale: la valutazione specifica delle date non è implementata. */
export enum PivotConditionType {
"caption" = 0,
"date" = 1,
"value" = 2,
"top10" = 3,
}
}
export namespace Pivot {
/** Tipo dedotto dai valori sorgente non vuoti per memorizzazione in cache, ordinamento e posizionamento dei campi; i valori di tipo misto sono classificati come stringhe. */
export enum PivotDataType {
"number" = 0,
"string" = 1,
"date" = 2,
}
}
export namespace Pivot {
/** Codici di confronto delle date e degli intervalli di calendario per i filtri pivot. @remarks Non implementato: le condizioni sulle date non hanno un valutatore dedicato. */
export enum PivotDateFilterOperator {
"equalsTo" = 0,
"notEqualsTo" = 1,
"before" = 2,
"beforeEqualsTo" = 3,
"after" = 4,
"afterEqualsTo" = 5,
"Between" = 6,
"notBetween" = 7,
"today" = 8,
"yesterday" = 9,
"tomorrow" = 10,
"thisMonth" = 12,
"lastMonth" = 13,
"nextMonth" = 14,
"thisWeek" = 15,
"lastWeek" = 16,
"nextWeek" = 17,
"nextQuarter" = 18,
"thisQuarter" = 19,
"lastQuarter" = 20,
"nextYear" = 21,
"thisYear" = 22,
"lastYear" = 23,
"Q1" = 24,
"Q2" = 25,
"Q3" = 26,
"Q4" = 27,
"M1" = 28,
"M2" = 29,
"M3" = 30,
"M4" = 31,
"M5" = 32,
"M6" = 33,
"M7" = 34,
"M8" = 35,
"M9" = 36,
"M10" = 37,
"M11" = 38,
"M12" = 39,
"yearToDate" = 40,
"dateToDate" = 41,
}
}
export namespace Pivot {
/** Trasformazione dei valori aggregati visualizzati. @remarks Parziale: sono implementati normal e le percentuali del totale, della riga o della colonna; le altre modalità mantengono l'aggregato originale. I rapporti non impostano un formato percentuale. */
export enum PivotShowDataAs {
"normal" = 0,
"percentOfTotal" = 1,
"percentOfRow" = 2,
"percentOfCol" = 3,
"percent" = 4,
"percentOfParentRow" = 5,
"percentOfParentCol" = 6,
"percentOfParent" = 7,
"difference" = 8,
"percentDiff" = 9,
"runTotal" = 10,
"percentOfRunningTotal" = 11,
"rankAscending" = 12,
"rankDescending" = 13,
"index" = 14,
}
}
export namespace Pivot {
/** Selezione dell'elemento di base per una trasformazione relativa del valore. @remarks Non implementato: l'impostazione viene memorizzata ma le trasformazioni relative non vengono calcolate. */
export enum PivotShowDataAsBaseItemType {
"item" = 0,
"next" = 1,
"previous" = 2,
}
}
export namespace Pivot {
/** Identifica i campi sorgente calcolati e raggruppati in getSourceFields; le normali colonne sorgente non hanno fieldType. */
export enum PivotSourceFieldType {
"isCalcField" = 0,
"isGroupField" = 1,
}
}
export namespace Pivot {
/** Seleziona gli elementi con valore aggregato più alto o più basso. @remarks Parziale: la classifica dal basso può selezionare un elemento escluso quando il layout ricalcola i punteggi sulle righe già filtrate. */
export enum PivotTop10FilterOperator {
"top" = 1,
"bottom" = -1,
}
}
export namespace Pivot {
/** Determina quanti elementi mantenere: numero arrotondato, percentuale del numero di elementi (arrotondata per eccesso) o percentuale della somma aggregata. @remarks Parziale: la soglia della somma è calcolata sui punteggi in ordine decrescente anche per i filtri dal basso. */
export enum PivotTop10FilterType {
"count" = 0,
"percent" = 1,
"sum" = 2,
}
}
export namespace Pivot {
/** Confronto numerico degli aggregati per i filtri sui valori; between include entrambi gli estremi e gli aggregati null vengono esclusi. */
export enum PivotValueFilterOperator {
"equalsTo" = 0,
"notEqualsTo" = 1,
"greaterThan" = 2,
"greaterThanOrEqualsTo" = 3,
"lessThan" = 4,
"lessThanOrEqualsTo" = 5,
"between" = 6,
"notBetween" = 7,
}
}
export namespace Pivot {
/** Ordinamento degli elementi pivot. Per un ordine personalizzato usa customSortList o customSortCallback; il solo codice custom ricade nell'ordine crescente. */
export enum SortType {
"asc" = 0,
"desc" = 1,
"custom" = 2,
}
}
export namespace Pivot {
/** Aggregazione applicata a un campo valore o al subtotale di una dimensione, inclusi conteggi, riepiloghi numerici e statistiche di campione o popolazione. */
export enum SubtotalType {
"average" = 0,
"count" = 1,
"countNums" = 2,
"max" = 3,
"min" = 4,
"product" = 5,
"stdDev" = 6,
"stdDevp" = 7,
"sum" = 8,
"varr" = 9,
"varp" = 10,
}
}
export namespace Spread {
export namespace CalcEngine {
export enum ExpressionType {
"unknow" = 0,
"reference" = 1,
"number" = 2,
"string" = 3,
"boolean" = 4,
"error" = 5,
"array" = 6,
"function" = 7,
"name" = 8,
"operator" = 9,
"parentheses" = 10,
"missingArgument" = 11,
"expand" = 12,
"structReference" = 13,
"LocalName" = 100,
}
}
}
export namespace Spread {
export namespace CalcEngine {
export namespace Functions {
export enum AsyncFunctionEvaluateMode {
"onRecalculation" = 0,
"calculateOnce" = 1,
"onInterval" = 2,
}
}
}
}
export namespace Spread {
export namespace Commands {
/** Codici numerici dei tasti per registrare le scorciatoie dei comandi, non stringhe DOM KeyboardEvent.key. */
export enum Key {
"left" = 37,
"right" = 39,
"up" = 38,
"down" = 40,
"tab" = 9,
"enter" = 13,
"shift" = 16,
"ctrl" = 17,
"space" = 32,
"altkey" = 18,
"home" = 36,
"end" = 35,
"pup" = 33,
"pdn" = 34,
"backspace" = 8,
"del" = 46,
"esc" = 27,
"a" = 65,
"c" = 67,
"v" = 86,
"x" = 88,
"z" = 90,
"y" = 89,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Controlla se gli elementi calcolati contribuiscono agli aggregati; exclude lascia anche senza valore le celle degli elementi calcolati. */
export enum CalcItemAggregation {
"include" = 0,
"exclude" = 1,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Ordine di disposizione dei filtri del report. @remarks Parziale: l'opzione è conservata in JSON come pageOverThenDown, ma non cambia il layout. */
export enum DisplayFields {
"downThenOver" = 0,
"overThenDown" = 1,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Seleziona quali totali complessivi di riga e colonna generare, oppure li disabilita entrambi. */
export enum GrandTotalPosition {
"none" = 0,
"row" = 1,
"col" = 2,
"both" = 3,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Codice dell'asse di riga o colonna per i descrittori delle aree pivot. @remarks Non implementato: il core non usa questo enum per individuare le aree. */
export enum PivotAreaAxisType {
"row" = 0,
"col" = 1,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Codici di rappresentazione dei riferimenti per le aree pivot. @remarks Non implementato: nessuna operazione del core distingue queste modalità. */
export enum PivotAreaReference {
"cellReference" = 0,
"getPivotData" = 1,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Selettore della regione per gli stili delle celle pivot e l'individuazione delle aree. @remarks Parziale: button non ha uno slot del tema né una regola dedicata; all, corner e topRight usano i tipi di cella disponibili nel report. */
export enum PivotAreaType {
"all" = 0,
"button" = 1,
"corner" = 5,
"topRight" = 7,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Disposizione impilata o a flusso del pannello dei campi; impostandola si cambia la classe CSS del layout senza ricostruire il pannello. */
export enum PivotPanelLayoutType {
"stack" = 0,
"flow" = 1,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Maschera di bit per l'elenco dei campi, le aree di disposizione dei campi e l'elenco delle viste salvate; combina i flag con OR bit a bit per sectionVisibility. */
export enum PivotPanelSection {
"fields" = 1,
"area" = 2,
"viewList" = 4,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Ruolo di un campo sorgente in un report: filtro di pagina, raggruppamento per riga, raggruppamento per colonna o valore aggregato. */
export enum PivotTableFieldType {
"filterField" = 0,
"rowField" = 1,
"columnField" = 2,
"valueField" = 3,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Struttura delle etichette di riga nel report: colonna compatta condivisa, colonne gerarchiche o colonne tabulari. */
export enum PivotTableLayoutType {
"compact" = 0,
"outline" = 1,
"tabular" = 2,
}
}
}
export namespace Spread {
export namespace Pivot {
/** Posizionamento delle righe di subtotale di una dimensione prima o dopo le righe di dettaglio, oppure nessun subtotale. */
export enum SubtotalsPosition {
"none" = 0,
"top" = 1,
"bottom" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Workbook option selecting which header axes allow a drag-to-move gesture. @remarks Not implemented by the grid interaction layer; the numeric option is retained. */
export enum AllowDragHeaderToMove {
"none" = 0,
"column" = 1,
"row" = 2,
"both" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Controls the sheet-list button in the tab strip: never, always, or only when tabs overflow. The horizontal strip also requires tabNavigationVisible. */
export enum AllSheetsListVisibility {
"hide" = 0,
"show" = 1,
"auto" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Chooses whether automatic fitting should include header cells. @remarks Not implemented: the current fitting routines measure worksheet cells regardless of this workbook option. */
export enum AutoFitType {
"cell" = 0,
"cellWithHeader" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace AutoMerge {
/** Direzione registrata per una richiesta di auto-merge; none rimuove le registrazioni che si intersecano. Le altre direzioni non creano span e non cambiano il rendering nel core attuale. */
export enum AutoMergeDirection {
"none" = 0,
"column" = 1,
"row" = 2,
"columnRow" = 3,
"rowColumn" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace AutoMerge {
/** Memorizza se una richiesta di auto-merge è libera o vincolata. @remarks Parziale: il core conserva l'impostazione, ma non applica nessuno dei due algoritmi di unione. */
export enum AutoMergeMode {
"free" = 0,
"restricted" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace AutoMerge {
/** Criterio di selezione memorizzato con una richiesta di auto-merge. @remarks Non implementato: la funzionalità non gestisce la selezione di una regione unita. */
export enum SelectionMode {
"source" = 0,
"merged" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Seleziona il simbolo del pulsante di cella o l'immagine personalizzata; l'icona da sola non esegue un comando. */
export enum ButtonImageType {
"none" = 0,
"custom" = 1,
"clear" = 2,
"cancel" = 3,
"ok" = 4,
"dropdown" = 5,
"ellipsis" = 6,
"left" = 7,
"right" = 8,
"plus" = 9,
"minus" = 10,
"undo" = 11,
"redo" = 12,
"search" = 13,
"separator" = 14,
"spinLeft" = 15,
"spinRight" = 16,
"collapse" = 17,
"expand" = 18,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Posiziona un pulsante nella fascia sinistra o destra del contenuto della cella, tenendo conto del padding. */
export enum ButtonPosition {
"left" = 0,
"right" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Controlla quando disegnare un pulsante di cella: sempre, sulla cella attiva o in modifica, oppure solo durante la modifica. */
export enum ButtonVisibility {
"always" = 0,
"onSelected" = 1,
"onEditing" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CalcEngine {
export enum RangeReferenceRelative {
"allAbsolute" = 0,
"startRowRelative" = 1,
"startColRelative" = 2,
"endRowRelative" = 4,
"endColRelative" = 8,
"rowRelative" = 5,
"colRelative" = 10,
"allRelative" = 15,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/**
 * Modalità di ricalcolo del workbook: manual rinvia gli aggiornamenti dipendenti fino a calculate.
 * Le nuove formule vengono comunque valutate; uscire da manual non svuota la coda.
 * @remarks partial attualmente si comporta come auto.
 */
export enum CalculationMode {
"auto" = 0,
"manual" = 1,
"partial" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/**
 * Ambito di Workbook.calculate: all ricalcola le formule memorizzate, rebuild inoltre
 * le analizza di nuovo e aggiorna i binding delle funzioni personalizzate; minimal elabora il lavoro in attesa.
 * @remarks regular non svuota la coda delle operazioni in attesa accumulata in modalità manual.
 */
export enum CalculationType {
"all" = 0,
"rebuild" = 1,
"minimal" = 2,
"regular" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Seleziona la granularità richiesta del selettore di calendario. @remarks Solo configurazione: il core non apre questi selettori. */
export enum CalendarPage {
"year" = 1,
"month" = 2,
"day" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Primo giorno della settimana richiesto per un selettore di calendario, da lunedì (1) a domenica (7). @remarks Solo configurazione: manca l'interfaccia del selettore. */
export enum CalendarStartDay {
"monday" = 1,
"tuesday" = 2,
"wednesday" = 3,
"thursday" = 4,
"friday" = 5,
"saturday" = 6,
"sunday" = 7,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Posiziona l'etichetta del pulsante prima (sinistra) o dopo (destra) la sua immagine. */
export enum CaptionAlignment {
"left" = 0,
"right" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Flag combinabili per gli stili sovrapposti in base allo stato della cella. Dirty e invalidFormula non vengono valutati dal renderer. */
export enum CellStatesType {
"hover" = 1,
"invalid" = 2,
"readonly" = 4,
"edit" = 8,
"active" = 16,
"selected" = 32,
"dirty" = 64,
"invalidFormula" = 128,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici di posizionamento dell'etichetta delle checkbox; il disegno modern omette l'etichetta. */
export enum CheckBoxTextAlign {
"top" = 0,
"bottom" = 1,
"left" = 2,
"right" = 3,
"inside" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici di direzione del layout delle liste; i renderer dei tipi di cella li memorizzano ma non li applicano. */
export enum Direction {
"horizontal" = 0,
"vertical" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici di orientamento del separatore diagonale; il tipo Diagonal non disegna ancora il separatore. */
export enum DivergeDirection {
"topLeftToBottomRight" = 0,
"bottomLeftToTopRight" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Tipo di editor di testo richiesto; attualmente l'editor base crea un div modificabile (contenteditable) in entrambi i casi. */
export enum EditorType {
"textarea" = 0,
"editableDiv" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Modalità di ricerca dell'etichetta della ComboBox: testo letterale, indice a partire da 0 o corrispondenza per valore dell'elemento. */
export enum EditorValueType {
"text" = 0,
"index" = 1,
"value" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici del contesto di navigazione dei link; la navigazione usa il link registrato nel foglio. */
export enum HyperLinkTargetType {
"blank" = 0,
"self" = 1,
"parent" = 2,
"top" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici della modalità di selezione della lista di pulsanti; attualmente il gestore dei clic del core scrive un solo valore. */
export enum SelectionMode {
"single" = 0,
"multiple" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace CellTypes {
/** Codici di allineamento delle etichette dei tipi di cella a lista; i renderer attuali usano un allineamento fisso. */
export enum TextAlign {
"left" = 2,
"right" = 3,
"inside" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Axis crossing preference for axes(); the value-axis getter reports minimum as automatic, and the painter uses fixed edge positions. */
export enum AxisCrossPoint {
"automatic" = "auto",
"maximum" = "max",
"minimum" = "min",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Select the primary or secondary scale when adding a series; secondary groups create their own axes. */
export enum AxisGroup {
"primary" = 0,
"secondary" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Direction of an axis scale in its configuration. Reversing the direction is stored but not reflected in canvas coordinates. */
export enum AxisOrientation {
"minMax" = 0,
"maxMin" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Chart family and stacking/marker variant. combo is a reported state, not an accepted constructor or setter value. Box-whisker, pareto and map use simplified column fallbacks. */
export enum ChartType {
"combo" = 0,
"xyScatter" = 1,
"radar" = 2,
"doughnut" = 3,
"area" = 8,
"line" = 9,
"pie" = 10,
"bubble" = 11,
"columnClustered" = 12,
"columnStacked" = 13,
"columnStacked100" = 14,
"barClustered" = 18,
"barStacked" = 19,
"barStacked100" = 20,
"lineStacked" = 24,
"lineStacked100" = 25,
"lineMarkers" = 26,
"lineMarkersStacked" = 27,
"lineMarkersStacked100" = 28,
"xyScatterSmooth" = 33,
"xyScatterSmoothNoMarkers" = 34,
"xyScatterLines" = 35,
"xyScatterLinesNoMarkers" = 36,
"areaStacked" = 37,
"areaStacked100" = 38,
"radarMarkers" = 42,
"radarFilled" = 43,
"stockHLC" = 49,
"stockOHLC" = 50,
"stockVHLC" = 51,
"stockVOHLC" = 52,
"boxWhisker" = 53,
"funnel" = 54,
"paretoLine" = 55,
"regionMap" = 56,
"sunburst" = 57,
"treemap" = 58,
"waterfall" = 59,
"clusteredColumn" = 60,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** How getColor selects from a palette: cycling or a tint ramp within/across base colors, optionally reversed. */
export enum ColorRule {
"cycle" = 0,
"withinLinear" = 1,
"acrossLinear" = 2,
"withinLinearReversed" = 3,
"acrossLinearReversed" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Requested location relative to a plotted value. Positions are normalized by chart family; area charts omit the position. */
export enum DataLabelPosition {
"bestFit" = 0,
"below" = 1,
"center" = 2,
"insideBase" = 3,
"insideEnd" = 4,
"left" = 5,
"outsideEnd" = 6,
"right" = 7,
"above" = 8,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Controls missing numeric data. zero substitutes 0; gaps and connected both produce null samples, which line painting skips. */
export enum DisplayBlanksAs {
"connected" = 0,
"gaps" = 1,
"zero" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Scale label display-unit identifiers. @remarks Not implemented by the current axis setter or painter. */
export enum DisplayUnit {
"hundreds" = "hundreds",
"thousands" = "thousands",
"tenThousands" = "tenThousands",
"hundredThousands" = "hundredThousands",
"millions" = "millions",
"tenMillions" = "tenMillions",
"hundredMillions" = "hundredMillions",
"billions" = "billions",
"trillions" = "trillions",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Which side of each data point receives an error bar (positive, negative or both). */
export enum ErrorBarType {
"both" = 0,
"minus" = 1,
"plus" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Method of computing error magnitudes: custom references, fixed amount, percentage (0–100), sample deviation or standard error. */
export enum ErrorBarValueType {
"custom" = 0,
"fixedValue" = 1,
"percentage" = 2,
"standardDeviation" = 3,
"standardError" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Legend placement in the chart layout; the available band depends on the chart family. */
export enum LegendPosition {
"top" = 1,
"right" = 2,
"left" = 3,
"bottom" = 4,
"topRight" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Stroke dash codes, translated into canvas dash arrays for supported decorations such as trendlines. */
export enum LineType {
"solid" = 0,
"dot" = 1,
"dash" = 2,
"lgDash" = 3,
"dashDot" = 4,
"lgDashDot" = 5,
"lgDashDotDot" = 6,
"sysDash" = 7,
"sysDot" = 8,
"sysDashDot" = 9,
"sysDashDotDot" = 10,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Pattern fill identifiers. @remarks Patterned chart fills are not implemented by the current style setters and painter. */
export enum PatternType {
"none" = 0,
"dottedPercent5" = 1,
"dottedPercent10" = 2,
"dottedPercent20" = 3,
"dottedPercent25" = 4,
"dottedPercent30" = 5,
"dottedPercent40" = 6,
"dottedPercent50" = 7,
"dottedPercent60" = 8,
"dottedPercent70" = 9,
"dottedPercent75" = 10,
"dottedPercent80" = 11,
"dottedPercent90" = 12,
"darkHorizontal" = 13,
"darkVertical" = 14,
"darkDownwardDiagonal" = 15,
"darkUpwardDiagonal" = 16,
"smallCheckerBoard" = 17,
"trellis" = 18,
"lightHorizontal" = 19,
"lightVertical" = 20,
"lightDownwardDiagonal" = 21,
"lightUpwardDiagonal" = 22,
"smallGrid" = 23,
"dottedDiamond" = 24,
"wideDownwardDiagonal" = 25,
"wideUpwardDiagonal" = 26,
"dashedUpwardDiagonal" = 27,
"dashedDownwardDiagonal" = 28,
"narrowVertical" = 29,
"narrowHorizontal" = 30,
"dashedVertical" = 31,
"dashedHorizontal" = 32,
"largeConfetti" = 33,
"largeGrid" = 34,
"horizontalBrick" = 35,
"largeCheckerBoard" = 36,
"smallConfetti" = 37,
"zigZag" = 38,
"solidDiamond" = 39,
"diagonalBrick" = 40,
"outlinedDiamond" = 41,
"plaid" = 42,
"sphere" = 43,
"weave" = 44,
"dottedGrid" = 45,
"divot" = 46,
"shingle" = 47,
"wave" = 48,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Choose whether source rows or source columns form chart series; omit the orientation to infer it from the range. */
export enum RowCol {
"rows" = 0,
"columns" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Series marker shape. none disables the marker; picture is not implemented as an image and falls back to a circle. */
export enum SymbolShape {
"circle" = 0,
"dash" = 1,
"diamond" = 2,
"dot" = 3,
"none" = 4,
"picture" = 5,
"plus" = 6,
"square" = 7,
"star" = 8,
"triangle" = 9,
"x" = 10,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Text layout direction identifiers. @remarks The current chart text setters and painters do not implement these direction options. */
export enum TextDirection {
"horz" = 0,
"vert" = 1,
"vert270" = 2,
"eaVert" = 4,
"wordArtVertRtl" = 6,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Underline codes for chart text. @remarks Not implemented by the current text setters or painter. */
export enum TextUnderlineType {
"none" = 0,
"single" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Axis label placement preference; none hides value labels, while the other placements use the normal canvas layout. */
export enum TickLabelPosition {
"high" = 0,
"low" = 1,
"nextToAxis" = 2,
"none" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Axis tick placement configuration. @remarks Stored in axis metadata; the painter does not draw these tick mark variants. */
export enum TickMark {
"cross" = 0,
"inside" = 1,
"none" = 2,
"outside" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Date axis interval unit identifiers. @remarks Calendar-based tick stepping is not implemented. */
export enum TimeUnit {
"days" = 0,
"months" = 1,
"years" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Charts {
/** Regression or smoothing method for an individual series: exponential, linear, log, moving average, polynomial or power. */
export enum TrendlineType {
"exponential" = 0,
"linear" = 1,
"logarithmic" = 2,
"movingAverage" = 3,
"polynomial" = 4,
"power" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit mask for Worksheet.clearPendingChanges: discard dirty-cell, inserted-row or deleted-row tracking independently (or combine with bitwise OR). This acknowledges changes; it does not revert cell values. A call without arguments clears all three lists. */
export enum ClearPendingChangeType {
"dirty" = 1,
"insert" = 2,
"delete" = 4,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Action codes in ClipboardChanging and ClipboardPasting events: copy or cut, with reset announcing a discarded internal clipboard. ClipboardChanged itself reports the copied data rather than an action. */
export enum ClipboardActionType {
"copy" = 1,
"cut" = 2,
"reset" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects which parts of clipboard data to paste. @remarks Partial: the core clipboard handler announces all, transfers the entire internal cell payload and does not dispatch specialized paste modes from pasteOption (some context-menu commands have a separate subset-transfer path). */
export enum ClipboardPasteOptions {
"all" = 0,
"values" = 1,
"formatting" = 2,
"formulas" = 3,
"valuesAndFormatting" = 4,
"formulasAndFormatting" = 5,
"comments" = 6,
"validation" = 7,
"usingSourceTheme" = 8,
"noBorder" = 9,
"columnWidths" = 10,
"formulasAndNumberFormatting" = 11,
"valuesAndNumberFormatting" = 12,
"valuesAndSourceFormatting" = 13,
"allAndColumnWidth" = 14,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Collaboration {
/** Stores the workbook browsing preference for collaboration. The local model does not enforce view-only access. */
export enum BrowsingMode {
"edit" = 0,
"view" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Collaboration {
/** Identifies collaboration changes. Only setValueForRemoteOp is recorded and replayed by the core; all other codes have no replay implementation. */
export enum OpType {
"addSheet" = 1,
"removeSheet" = 2,
"clearSheets" = 3,
"reorderSheet" = 4,
"setStartSheetIndex" = 5,
"setActiveSheetId" = 6,
"setWorkbookOptions" = 7,
"addNamedStyle" = 8,
"removeNamedStyle" = 9,
"addSheetNamedStyle" = 10,
"removeSheetNamedStyle" = 11,
"addCustomTheme" = 12,
"removeCustomTheme" = 13,
"updateCustomTheme" = 14,
"addSheetTabStyle" = 15,
"removeSheetTabStyle" = 16,
"clearSheetTabStyle" = 17,
"updateDocProp" = 18,
"updateDocPropForApp" = 19,
"updateDocPropForCore" = 20,
"addCustomDocProp" = 21,
"removeCustomDocProp" = 22,
"clearCustomDocProp" = 23,
"updateCustomDocProp" = 24,
"setCustomDocProps" = 25,
"setTabSelected" = 26,
"setSheetName" = 27,
"setRange" = 28,
"setCustomName" = 29,
"setSheetScopeCustomName" = 30,
"clearCustomName" = 31,
"clearSheetScopeCustomName" = 32,
"addRows" = 33,
"deleteRows" = 34,
"addSpan" = 35,
"removeSpan" = 36,
"updateSpan" = 37,
"addColumns" = 39,
"deleteColumns" = 40,
"setRowCount" = 41,
"setColumnCount" = 42,
"setFrozen" = 43,
"setAxisSize" = 45,
"updateZoom" = 46,
"setAxisOptions" = 47,
"setWorksheetOptions" = 49,
"setCurrentTheme" = 50,
"clearRange" = 51,
"setSheetVisible" = 52,
"setFileInfo" = 53,
"updateTopLeftPosition" = 54,
"setWorkbookProperty" = 55,
"setSheetBackgroundImage" = 56,
"setCustomFunction" = 57,
"setSheetScopeCustomFunction" = 58,
"clearCustomFunction" = 59,
"clearSheetScopeCustomFunction" = 60,
"updateSheetDefaultsOptions" = 61,
"setFormatStringName" = 62,
"clearFormatStringName" = 63,
"setSelectionPolicyAndUnit" = 64,
"addSheetTab" = 65,
"removeSheetTab" = 66,
"clearSheetTabs" = 67,
"setSheetTabSelected" = 68,
"setSheetTabName" = 69,
"setSheetTabVisible" = 70,
"addNamedCellTemplate" = 71,
"removeNamedCellTemplate" = 72,
"clearNamedCellTemplates" = 73,
"setSheetDataSource" = 74,
"setValueForRemoteOp" = 75,
"addExternalReference" = 101,
"updateExternalReference" = 102,
"sortSwap" = 111,
"updateSortState" = 112,
"setFilter" = 121,
"updateFilterSortInfo" = 124,
"updateFilterButtonVisibleInfo" = 125,
"updateFilterRange" = 126,
"updateFilterData" = 128,
"setDirection" = 145,
"showOutline" = 146,
"insertGroupItem" = 147,
"setGroupItems" = 148,
"deleteGroupItem" = 149,
"addComment" = 161,
"removeComment" = 162,
"updateComment" = 163,
"addTable" = 171,
"removeTable" = 172,
"showHeader" = 173,
"showFooter" = 174,
"setTableProperty" = 175,
"setTableLayoutStyle" = 176,
"addTableRow" = 177,
"removeTableRow" = 178,
"updateTablePosition" = 179,
"addTableColumn" = 180,
"removeTableColumn" = 181,
"setTableColumnProperty" = 182,
"setTableDataManagerBindingConfig" = 183,
"setTableColumns" = 184,
"addShape" = 201,
"removeShape" = 202,
"reorderShape" = 203,
"updateShapeProp" = 204,
"updateShapeFormula" = 205,
"updateShapeTransform" = 206,
"reorderChildShape" = 209,
"updateShapeCollectionOption" = 210,
"updateChartSeries" = 221,
"updateChart" = 222,
"preserveUnsupportedChart" = 223,
"addPivotCache" = 251,
"removePivotCache" = 252,
"updatePivotCache" = 253,
"switchPivotCache" = 254,
"updatePivotCacheField" = 255,
"updatePivotCacheOptions" = 256,
"addPivotTable" = 271,
"removePivotTable" = 272,
"updatePivotTableLayout" = 273,
"updateFieldsModel" = 274,
"addPivotField" = 275,
"removePivotField" = 276,
"updatePivotTableOptions" = 277,
"addRule" = 301,
"updateRule" = 302,
"removeRule" = 303,
"clearRule" = 304,
"addAutoMerge" = 311,
"removeAutoMerge" = 312,
"setSheetAreaAutoMerge" = 313,
"addSparklineEx" = 321,
"removeSparklineEx" = 322,
"updateSparklineGroup" = 323,
"addSparklineGroup" = 324,
"removeSparklineGroup" = 325,
"groupSparkline" = 326,
"setGroupSparklines" = 327,
"addSparklineForGroup" = 328,
"removeSparklineForGroup" = 329,
"clearSparklineForGroup" = 330,
"updateSparkline" = 331,
"addCellState" = 351,
"removeCellState" = 352,
"updateCellState" = 353,
"setCellState" = 354,
"addDataValidator" = 361,
"updateDataValidator" = 362,
"removeDataValidator" = 363,
"setDataValidatorRange" = 364,
"setOutlineColumnOptions" = 371,
"setOutlineColumnProperty" = 372,
"setPrintInfo" = 381,
"setPrintInfoOption" = 382,
"addTableItemSlicerCache" = 391,
"updateTableItemSlicerCacheProperty" = 392,
"removeTableItemSlicerCache" = 393,
"addPivotSlicerCache" = 394,
"updatePivotSlicerCacheProperty" = 395,
"removePivotSlicerCache" = 396,
"updateSlicerProperty" = 397,
"addThreadedComment" = 410,
"updateThreadedComment" = 411,
"removeThreadedComment" = 412,
"addThreadedCommentReply" = 413,
"updateThreadedCommentReply" = 414,
"removeThreadedCommentReply" = 415,
"setRelationships" = 421,
"addDataManagerTable" = 423,
"removeDataManagerTable" = 424,
"setDataManagerTableName" = 425,
"setDataManagerTableOptions" = 426,
"setPrimaryKey" = 427,
"addView" = 429,
"removeView" = 430,
"setViewsOptions" = 432,
"setViewColumns" = 434,
"setDataManagerSortInfo" = 437,
"setDataManagerFilterInfo" = 438,
"setDataManagerGroupInfo" = 439,
"setPinnedColumns" = 440,
"setPinnedRows" = 448,
"setIndexMapForDisableAutoMode" = 449,
"updateLocalRecord" = 441,
"insertLocalRecord" = 442,
"removeLocalRecord" = 443,
"addLocalColumn" = 444,
"removeLocalColumn" = 445,
"updateLocalColumn" = 446,
"setDataManagerTableSchema" = 447,
"updateTableSheetDataView" = 451,
"updateTableSheetOptions" = 452,
"updateTableSheetRowActionOptions" = 453,
"updateTableSheetCurrentTheme" = 454,
"updateTableSheetDefaults" = 455,
"updateTableSheetPrintInfo" = 456,
"updateTableSheetFreeHeaderArea" = 457,
"setTableSheetFilterInfo" = 458,
"setTableSheetSortInfo" = 459,
"setTableSheetJSON" = 460,
"addRichDataImage" = 501,
"removeRichDataImage" = 502,
"setScenario" = 510,
"setScenarioProp" = 512,
"setScenarioOverrides" = 513,
"setAppliedScenario" = 515,
"setActiveScenario" = 517,
"setBaseValues" = 518,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Collaboration {
/** Combinable flags describing allowed operations in view mode; stored as metadata, not enforced by the core. */
export enum PermissionTypes {
"allowNonDataModifyingOperations" = 1,
"allowHideRowsOrColumns" = 2,
"allowResizeRowsOrColumns" = 4,
"allowFilter" = 8,
"allowSort" = 16,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Comments {
/** Stati di interazione di una nota classica: active apre un editor vuoto, edit il testo esistente, normal è lo stato inattivo. */
export enum CommentState {
"active" = 1,
"edit" = 2,
"normal" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Comments {
/** Determina se una nota classica inattiva resta visibile o appare al passaggio del puntatore sulla cella. */
export enum DisplayMode {
"alwaysShown" = 1,
"hoverShown" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Confronta una cella numerica con la media dell’intervallo o con un multiplo della deviazione standard della popolazione. */
export enum AverageConditionType {
"above" = 0,
"below" = 1,
"equalOrAbove" = 2,
"equalOrBelow" = 3,
"above1StdDev" = 4,
"below1StdDev" = 5,
"above2StdDev" = 6,
"below2StdDev" = 7,
"above3StdDev" = 8,
"below3StdDev" = 9,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Direzione di crescita orizzontale della barra dati nella cella. */
export enum BarDirection {
"leftToRight" = 0,
"rightToLeft" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Seleziona il colore di sfondo o di primo piano dello stile nella valutazione di una condizione sul colore. */
export enum ColorCompareType {
"backgroundColor" = 0,
"foregroundColor" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Operatori per i vincoli su valori e lunghezze; i confronti per intervallo sono rappresentati da due predicati figli. */
export enum ComparisonOperators {
"equalsTo" = 0,
"notEqualsTo" = 1,
"greaterThan" = 2,
"greaterThanOrEqualsTo" = 3,
"lessThan" = 4,
"lessThanOrEqualsTo" = 5,
"between" = 6,
"notBetween" = 7,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Determina come una Condition valuta il valore da verificare.
 * @remarks Non implementato: uniqueCondition nel valutatore del predicato isolato.
 */
export enum ConditionType {
"relationCondition" = 0,
"numberCondition" = 1,
"textCondition" = 2,
"colorCondition" = 3,
"formulaCondition" = 4,
"dateCondition" = 5,
"dateExCondition" = 6,
"textLengthCondition" = 7,
"top10Condition" = 8,
"uniqueCondition" = 9,
"averageCondition" = 10,
"cellValueCondition" = 11,
"areaCondition" = 12,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Metadati che descrivono gli operandi delle condizioni personalizzate.
 * @remarks Parziale: questo percorso valuta solo i predicati basati su formule; le altre categorie non hanno implementazioni distinte dei predicati.
 */
export enum CustomValueType {
"empty" = 0,
"nonEmpty" = 1,
"error" = 2,
"nonError" = 3,
"formula" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Codice di posizionamento dell’asse delle barre dati.
 * @remarks Parziale: none viene memorizzato, ma le barre degli intervalli con valori negativi mostrano comunque un asse.
 */
export enum DataBarAxisPosition {
"automatic" = 0,
"cellMidPoint" = 1,
"none" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Codici di confronto per condizioni su date e orari; i predicati sulle date confrontano i giorni UTC salvo abilitazione della precisione. */
export enum DateCompareType {
"equalsTo" = 0,
"notEqualsTo" = 1,
"before" = 2,
"beforeEqualsTo" = 3,
"after" = 4,
"afterEqualsTo" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Periodi di calendario relativi per le condizioni sulle date.
 * @remarks Le condizioni dinamiche sulle date implementano i periodi settimanali e trimestrali,
 * ma la valutazione delle date nella raccolta di formattazione condizionale non li supporta.
 */
export enum DateOccurringType {
"today" = 0,
"yesterday" = 1,
"tomorrow" = 2,
"last7Days" = 3,
"thisMonth" = 4,
"lastMonth" = 5,
"nextMonth" = 6,
"thisWeek" = 7,
"lastWeek" = 8,
"nextWeek" = 9,
"nextQuarter" = 10,
"thisQuarter" = 11,
"lastQuarter" = 12,
"nextYear" = 13,
"thisYear" = 14,
"lastYear" = 15,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Codici di uguaglianza e ordinamento a operando singolo usati dai predicati sui valori. */
export enum GeneralComparisonOperators {
"equalsTo" = 0,
"notEqualsTo" = 1,
"greaterThan" = 2,
"greaterThanOrEqualsTo" = 3,
"lessThan" = 4,
"lessThanOrEqualsTo" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Identifica la famiglia di icone e il numero di fasce; noIcons non ha descrittori. */
export enum IconSetType {
"threeArrowsColored" = 0,
"threeArrowsGray" = 1,
"threeTriangles" = 2,
"threeStars" = 3,
"threeFlags" = 4,
"threeTrafficLightsUnrimmed" = 5,
"threeTrafficLightsRimmed" = 6,
"threeSigns" = 7,
"threeSymbolsCircled" = 8,
"threeSymbolsUncircled" = 9,
"fourArrowsColored" = 10,
"fourArrowsGray" = 11,
"fourRedToBlack" = 12,
"fourRatings" = 13,
"fourTrafficLights" = 14,
"fiveArrowsColored" = 15,
"fiveArrowsGray" = 16,
"fiveRatings" = 17,
"fiveQuarters" = 18,
"fiveBoxes" = 19,
"noIcons" = 20,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Seleziona l’interpretazione di una soglia numerica delle icone.
 * @remarks Parziale: per le soglie espresse come formula il calcolo della visualizzazione esegue solo la conversione numerica.
 */
export enum IconValueType {
"number" = 1,
"percent" = 4,
"formula" = 7,
"percentile" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Combina le condizioni figlie.
 * @remarks Parziale: la valutazione delle relazioni usa attualmente sempre AND.
 */
export enum LogicalOperators {
"or" = 0,
"and" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Trimestri di calendario con indice da zero: quarter1 copre il periodo da gennaio a marzo. */
export enum QuarterType {
"quarter1" = 0,
"quarter2" = 1,
"quarter3" = 2,
"quarter4" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Distingue i tipi di regola di formattazione condizionale per stile, visualizzazione e JSON.
 * @remarks I tipi di stato e sparkline contengono metadati ma non hanno un calcolo dedicato della visualizzazione.
 */
export enum RuleType {
"conditionRuleBase" = 0,
"cellValueRule" = 1,
"specificTextRule" = 2,
"formulaRule" = 3,
"dateOccurringRule" = 4,
"top10Rule" = 5,
"uniqueRule" = 6,
"duplicateRule" = 7,
"averageRule" = 8,
"twoScaleRule" = 10,
"threeScaleRule" = 11,
"dataBarRule" = 12,
"iconSetRule" = 13,
"rowStateRule" = 14,
"columnStateRule" = 15,
"sparklineRule" = 16,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/**
 * Seleziona limiti fissi, calcolati o basati sulla distribuzione dei valori per scale di colori e barre.
 * La percentuale usa valori da 0 a 100 sull’ampiezza dell’intervallo; il percentile interpola i dati ordinati.
 * I limiti automatici includono lo zero quando è al di fuori dell’intervallo numerico osservato.
 */
export enum ScaleValueType {
"number" = 0,
"lowestValue" = 1,
"highestValue" = 2,
"percent" = 3,
"percentile" = 4,
"automin" = 5,
"formula" = 6,
"automax" = 7,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Operatori dei predicati testuali: uguaglianza, prefisso, suffisso e ricerca di sottostringhe. */
export enum TextCompareType {
"equalsTo" = 0,
"notEqualsTo" = 1,
"beginsWith" = 2,
"doesNotBeginWith" = 3,
"endsWith" = 4,
"doesNotEndWith" = 5,
"contains" = 6,
"doesNotContain" = 7,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Associa l’operatore della regola testuale a una condizione su sottostringa, prefisso o suffisso. */
export enum TextComparisonOperators {
"contains" = 0,
"doesNotContain" = 1,
"beginsWith" = 2,
"endsWith" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ConditionalFormatting {
/** Seleziona i valori più alti o più bassi per una regola di classifica per numero o percentuale. */
export enum Top10ConditionType {
"top" = 0,
"bottom" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit mask for row and column headers in clipboard output and CellRange.toHtml. Interactive copy honors the flags for whole-row or whole-column selections; toHtml supports headers on whole-axis ranges and defaults to noHeaders. */
export enum CopyPasteHeaderOptions {
"noHeaders" = 0,
"rowHeaders" = 1,
"columnHeaders" = 2,
"allHeaders" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit mask for Worksheet.copyTo and moveTo; combine the desired cell payloads with bitwise OR. The value flag copies calculated values, formula transfers references, style includes validation, and conditionalFormat is independent. @remarks Partial: outline, sparkline and scenario bits are not transferred by these methods. */
export enum CopyToOptions {
"value" = 1,
"formula" = 2,
"comment" = 4,
"outline" = 8,
"sparkline" = 16,
"span" = 32,
"style" = 64,
"tag" = 128,
"bindingPath" = 256,
"conditionalFormat" = 512,
"hyperlink" = 1024,
"defaultValue" = 2048,
"altText" = 4096,
"scenario" = 32768,
"all" = 65535,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Flag combinabili per la decorazione ad angolo ripiegato; combinali per disegnare più angoli della cella. */
export enum CornerPosition {
"leftTop" = 1,
"rightTop" = 2,
"leftBottom" = 4,
"rightBottom" = 8,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Riduce ogni gruppo di categorie a un valore numerico; count conta le righe, countDistinct conta i valori del campo convertiti in stringa e l'aggregazione omessa usa sum. */
export enum Aggregate {
"firstValue" = 0,
"sum" = 1,
"count" = 2,
"average" = 3,
"max" = 4,
"min" = 5,
"countDistinct" = 12,
"lastValue" = 13,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Identificatore della curva temporale dell'animazione.
 * @remarks Non implementato nel disegno; il valore viene conservato nella configurazione del grafico. */
export enum AnimationEasing {
"linear" = 0,
"swing" = 1,
"easeInQuad" = 2,
"easeOutQuad" = 3,
"easeInOutQuad" = 4,
"easeInCubic" = 5,
"easeOutCubic" = 6,
"easeInOutCubic" = 7,
"easeInQuart" = 8,
"easeOutQuart" = 9,
"easeInOutQuart" = 10,
"easeInQuint" = 11,
"easeOutQuint" = 12,
"easeInOutQuint" = 13,
"easeInSine" = 14,
"easeOutSine" = 15,
"easeInOutSine" = 16,
"easeInExpo" = 17,
"easeOutExpo" = 18,
"easeInOutExpo" = 19,
"easeInCirc" = 20,
"easeOutCirc" = 21,
"easeInOutCirc" = 22,
"easeInBack" = 23,
"easeOutBack" = 24,
"easeInOutBack" = 25,
"easeInBounce" = 26,
"easeOutBounce" = 27,
"easeInOutBounce" = 28,
"easeInElastic" = 29,
"easeOutElastic" = 30,
"easeInOutElastic" = 31,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Lato richiesto per l'asse o indicazione per nasconderlo.
 * @remarks Non implementato nel layout; il renderer posiziona gli assi in base alla famiglia del grafico. */
export enum AxisPosition {
"none" = 0,
"near" = 1,
"far" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Identifica l'asse x o y; il renderer cartesiano lo usa per scegliere il formato dell'asse dei valori. */
export enum AxisType {
"x" = 0,
"y" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Confronto per filtrare i record prima dell'aggregazione. Appartenenza e uguaglianza accettano più valori; i confronti ordinati usano il primo valore. */
export enum ComparisonOperator {
"in" = "In",
"equalsTo" = "EqualsTo",
"greaterThan" = "GreaterThan",
"greaterThanOrEqualsTo" = "GreaterThanOrEqualsTo",
"lessThan" = "LessThan",
"lessThanOrEqualsTo" = "LessThanOrEqualsTo",
"notEqualsTo" = "NotEqualsTo",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Seleziona la famiglia del plot, la strategia di binding e il renderer canvas. Il tipo determina anche l'orientamento delle barre; i valori sconosciuti diventano column. */
export enum DataChartType {
"column" = "Column",
"rangeColumn" = "RangeColumn",
"stackedColumn" = "StackedColumn",
"percentStackedColumn" = "PercentStackedColumn",
"bar" = "Bar",
"rangeBar" = "RangeBar",
"stackedBar" = "StackedBar",
"percentStackedBar" = "PercentStackedBar",
"area" = "Area",
"rangeArea" = "RangeArea",
"stackedArea" = "StackedArea",
"percentStackedArea" = "PercentStackedArea",
"line" = "Line",
"pie" = "Pie",
"donut" = "Donut",
"rose" = "Rose",
"radialStackedBar" = "RadialStackedBar",
"sunburst" = "Sunburst",
"polarCoordinatesBar" = "PolarCoordinatesBar",
"polarCoordinatesStackedBar" = "PolarCoordinatesStackedBar",
"radar" = "Radar",
"filledRadar" = "FilledRadar",
"scatter" = "Scatter",
"bubble" = "Bubble",
"treemap" = "Treemap",
"funnel" = "Funnel",
"waterfall" = "Waterfall",
"candlestick" = "Candlestick",
"ohlc" = "OHLC",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Raggruppa le categorie di tipo Date per unità di calendario (la settimana inizia lunedì); gli altri campi vengono formattati senza raggruppamento. I millisecondi usano timestamp ISO. */
export enum DateMode {
"milliSecond" = 0,
"second" = 1,
"minute" = 2,
"hour" = 3,
"day" = 4,
"week" = 5,
"month" = 6,
"year" = 7,
"quarter" = 8,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Identificatore speciale di campo che ricava le serie di colore dai nomi dei campi valore; nell'ordinamento per questo identificatore il primo campo valore fornisce il criterio numerico. */
export enum EncodingField {
"valueNames" = "VALUE_NAMES",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Inclinazione del font del testo; italic aggiunge il prefisso CSS italic nella costruzione del font del canvas. */
export enum FontStyle {
"normal" = "Normal",
"italic" = "Italic",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Divisore per le etichette dati in scala; il valore del formato viene aggiunto come suffisso. Le etichette delle tacche cartesiane usano invece la stringa di formato personalizzata dell'asse. */
export enum FormatType {
"hundreds" = "Hundreds",
"thousands" = "Thousands",
"tenThousand" = "10000",
"hundredThousand" = "100000",
"millions" = "Millions",
"tenMillion" = "10000000",
"hundredMillion" = "100000000",
"billions" = "Billions",
"trillions" = "Trillions",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Sagoma richiesta per il grafico a imbuto.
 * @remarks Non implementato; il renderer usa una sola sagoma continua discendente. */
export enum FunnelType {
"default" = "Default",
"bar" = "Bar",
"pyramid" = "Pyramid",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Allineamento orizzontale richiesto per testo o legenda.
 * @remarks Non implementato come layout configurabile; l'intestazione del grafico è centrata. */
export enum HAlign {
"center" = "Center",
"left" = "Left",
"right" = "Right",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Posizione richiesta per la legenda.
 * @remarks Non implementato; le legende derivano dal binding e vengono disegnate per famiglia di plot, in genere a destra. */
export enum LegendPosition {
"none" = "None",
"bottom" = "Bottom",
"left" = "Left",
"right" = "Right",
"top" = "Top",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Codifica richiesta per la legenda.
 * @remarks Non implementato come tipo di legenda selezionabile; il renderer usa campioni di colore. */
export enum LegendType {
"color" = "Color",
"size" = "Size",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Interpolazione richiesta per le linee.
 * @remarks Non implementato; nei grafici a linee e ad area i punti sono uniti da segmenti rettilinei. */
export enum LineAspect {
"default" = "Default",
"spline" = "Spline",
"stepLeft" = "StepLeft",
"stepRight" = "StepRight",
"stepCenter" = "StepCenter",
"bezierCurve" = "BezierCurve",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Combina i filtri dei record annidati per intersezione (and) o unione (or), mantenendo l'ordine delle righe in ingresso. */
export enum LogicalOperation {
"and" = "AND",
"or" = "OR",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Ordinamento delle categorie in base a un campo aggregato; none mantiene l'ordine di prima comparsa. */
export enum OrderType {
"ascending" = "Ascending",
"descending" = "Descending",
"none" = "None",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Orientamento richiesto per il grafico a imbuto o a cascata.
 * @remarks Non implementato; i renderer usano una geometria verticale fissa. */
export enum Orientation {
"horizontal" = "Horizontal",
"vertical" = "Vertical",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Criterio richiesto per gestire la sovrapposizione delle etichette.
 * @remarks Non implementato; il renderer non risolve le sovrapposizioni delle etichette. */
export enum OverlappingLabels {
"show" = "Show",
"hide" = "Hide",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Operazioni testuali dei filtri sui record; prefisso, suffisso e sottostringa usano il testo formattato della cella e possono ignorare maiuscole e minuscole. */
export enum StringOperator {
"in" = "In",
"equalsTo" = "EqualsTo",
"contains" = "Contains",
"startsWith" = "StartsWith",
"endsWith" = "EndsWith",
"notEqualsTo" = "NotEqualsTo",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Forma richiesta per i simboli dei dati.
 * @remarks Non implementato; i renderer dei grafici a dispersione e a bolle usano cerchi e i simboli delle linee sono rotondi. */
export enum SymbolShape {
"dot" = "Dot",
"box" = "Box",
"diamond" = "Diamond",
"triangle" = "Triangle",
"x" = "X",
"plus" = "Plus",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Taglio del testo, puntini di sospensione o ritorno a capo richiesti.
 * @remarks Non implementato nel renderer come criterio per gestire il testo eccedente. */
export enum TextOverflow {
"clip" = "Clip",
"ellipsis" = "Ellipsis",
"wrap" = "Wrap",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Posizione richiesta per le etichette dei dati.
 * @remarks Non implementato; le etichette dei dati cartesiani sono posizionate rispetto a ogni elemento grafico. */
export enum TextPosition {
"center" = "Center",
"inside" = "Inside",
"outside" = "Outside",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Posizione richiesta per il tratto delle tacche.
 * @remarks Non implementato; la geometria della griglia e delle etichette delle tacche è automatica. */
export enum TickMark {
"cross" = "Cross",
"inside" = "Inside",
"none" = "None",
"outside" = "Outside",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Allineamento verticale richiesto per la legenda.
 * @remarks Non implementato; i blocchi della legenda sono centrati automaticamente. */
export enum VAlign {
"top" = "Top",
"bottom" = "Bottom",
"middle" = "Middle",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Distingue valori numerici e date per i limiti degli assi e le dimensioni del layout.
 * @remarks Non implementato come personalizzazione del layout. */
export enum ValueOptionType {
"number" = 0,
"date" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataCharts {
/** Tipo di scala richiesto per l'asse.
 * @remarks Non implementato come personalizzazione della scala; i renderer ricavano le scale dai dati collegati. */
export enum ValueScaleType {
"date" = "Date",
"linear" = "Linear",
"ordinal" = "Ordinal",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataValidation {
/** Categoria del vincolo memorizzato da un validatore dati, dall’input senza restrizioni alla formula personalizzata. */
export enum CriteriaType {
"anyValue" = 0,
"wholeNumber" = 1,
"decimalValues" = 2,
"list" = 3,
"date" = 4,
"time" = 5,
"textLength" = 6,
"custom" = 7,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataValidation {
/**
 * Codici per gestire un avviso di validazione.
 * @remarks Parziale: il comando di modifica del core non usa questi codici di esito per scegliere se riprovare o forzare l’applicazione.
 */
export enum DataValidationResult {
"forceApply" = 0,
"discard" = 1,
"retry" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataValidation {
/** Gravità delle modifiche con valori non validi: stop e warning rifiutano la modifica, information la consente generando un evento di validazione. */
export enum ErrorStyle {
"stop" = 0,
"warning" = 1,
"information" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataValidation {
/** Posizionamento delle icone dei valori non validi; outsideLeft e outsideRight collocano attualmente l’icona appena all’interno del bordo corrispondente della cella. */
export enum HighlightPosition {
"topLeft" = 0,
"topRight" = 1,
"bottomRight" = 2,
"bottomLeft" = 3,
"outsideLeft" = 4,
"outsideRight" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace DataValidation {
/** Forme usate dal canvas per segnalare le celle non valide quando highlightInvalidData è abilitato sul workbook. */
export enum HighlightType {
"circle" = 0,
"dogEar" = 1,
"icon" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Richiede valori stringa o array per una lista a discesa. @remarks Solo configurazione: il core non implementa questo editor di lista. */
export enum DropdownListValue {
"string" = 0,
"array" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Seleziona il tipo di editor descritto da una voce di Style.dropDowns. @remarks Solo configurazione: memorizzata e serializzata; il selettore non si apre automaticamente. */
export enum DropDownType {
"colorPicker" = 0,
"dateTimePicker" = 1,
"timePicker" = 2,
"monthPicker" = 3,
"list" = 4,
"slider" = 5,
"calculator" = 6,
"workflowList" = 7,
"multiColumn" = 8,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Indica lo stato di modifica del foglio: ready indica inattività, enter ed edit indicano entrambi una modifica in corso. */
export enum EditorStatus {
"ready" = 0,
"enter" = 1,
"edit" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Identifies Excel, workbook JSON and CSV formats for import/export provided by the optional I/O package, not the standalone core. */
export enum FileType {
"excel" = 0,
"ssjson" = 1,
"csv" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Fill {
/** Determina che cosa scrive il comando di riempimento annullabile: contenuti, una serie numerica rilevata, la formattazione risolta o valori vuoti. Il codice auto modifica selezione e cronologia senza riempire le celle. */
export enum AutoFillType {
"copyCells" = 0,
"fillSeries" = 1,
"fillFormattingOnly" = 2,
"fillWithoutFormatting" = 3,
"clearValues" = 4,
"auto" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Fill {
/** Identificatori delle unità di calendario per le serie di date. @remarks Non implementato come opzione del passo in Worksheet.fillAuto del core: la modalità date copia il valore iniziale, mentre auto può estendere valori Date in base alla loro differenza temporale. */
export enum FillDateUnit {
"day" = 0,
"weekday" = 1,
"month" = 2,
"year" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Fill {
/** Seleziona l'asse orizzontale o verticale del riempimento. Per le serie di Worksheet.fillAuto è la geometria della destinazione, non il segno di questa direzione, a determinare il lato del campione iniziale. */
export enum FillDirection {
"left" = 0,
"right" = 1,
"up" = 2,
"down" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Fill {
/** Seleziona serie indipendenti per colonne o righe in Worksheet.fillAuto; valori di serie mancanti o non validi selezionano le colonne. */
export enum FillSeries {
"column" = 0,
"row" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Fill {
/** Algoritmo per Worksheet.fillAuto: linear e growth estendono i valori numerici iniziali, auto rileva uno schema e direction/date copiano la prima cella del campione (anche sulle altre celle del campione). */
export enum FillType {
"direction" = 0,
"linear" = 1,
"growth" = 2,
"date" = 3,
"auto" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Filter {
/** Indica se un evento di filtro di intervallo o tabella applica o disattiva le condizioni. */
export enum FilterActionType {
"filter" = 0,
"unfilter" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace GanttSheet {
/** Indice del giorno della settimana locale a partire da 0 (domenica), per gli array della settimana lavorativa e le impostazioni del calendario. */
export enum DayOfWeek {
"Sunday" = 0,
"Monday" = 1,
"Tuesday" = 2,
"Wednesday" = 3,
"Thursday" = 4,
"Friday" = 5,
"Saturday" = 6,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace GanttSheet {
/** Codici dei motivi delle linee del grafico. @remarks Le linee di riga e della data corrente usano un tratteggio per dotted; gli altri motivi non vuoti producono linee continue. */
export enum GanttGridlineType {
"empty" = 0,
"thin" = 1,
"dashed" = 3,
"dotted" = 4,
"dashDot" = 9,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace GanttSheet {
/** Seleziona le fasce visibili della scala temporale. @remarks Il canvas disegna sempre due fasce; topMiddleBottom usa quella superiore e quella inferiore. */
export enum TimescaleTierMode {
"middle" = 1,
"middleBottom" = 2,
"topMiddleBottom" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace GanttSheet {
/** Spaziatura delle tacche di calendario per una fascia; ore e minuti usano attualmente gli stessi confini delle colonne dei giorni. */
export enum TimescaleUnit {
"years" = 1,
"halfYears" = 2,
"quarters" = 3,
"months" = 4,
"thirdsOfMonth" = 5,
"weeks" = 6,
"days" = 7,
"hours" = 8,
"minutes" = 9,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Codici che descrivono l'ambito di ordinamento dei gruppi. @remarks Non implementato: l'attuale TableSheet non interpreta alcuna modalità di ordinamento dei gruppi. */
export enum GroupSort {
"none" = 0,
"group" = 1,
"child" = 2,
"full" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects blank, numeric or alphabetic automatic header labels. @remarks Not implemented by the worksheet header painter, which falls back to column letters and one-based row numbers. */
export enum HeaderAutoText {
"blank" = 0,
"numbers" = 1,
"letters" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Header inclusion bit flags for CellRange.toHtml; only whole-axis selections include extra headers. A range inside a header area exports that area directly. */
export enum HeaderOptions {
"noHeaders" = 0,
"rowHeaders" = 1,
"columnHeaders" = 2,
"allHeaders" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Horizontal placement of cell text in Style.hAlign. General chooses alignment by value type; distributed spreads text across the cell. @remarks Partial: centerContinuous centers within the cell and justify currently uses left alignment. */
export enum HorizontalAlign {
"left" = 0,
"center" = 1,
"right" = 2,
"general" = 3,
"centerContinuous" = 4,
"distributed" = 5,
"justify" = 6,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Requested horizontal placement of a cell when scrolling via showCell or showColumn. Nearest scrolls only as needed; frozen columns and scroll bounds constrain the result. */
export enum HorizontalPosition {
"left" = 0,
"center" = 1,
"right" = 2,
"nearest" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Hyperlink {
/** Browser browsing context for a cell hyperlink. Blank opens a new context; self, parent and top select the corresponding window target. */
export enum HyperlinkTargetType {
"blank" = 0,
"self" = 1,
"parent" = 2,
"top" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Browser window target for Worksheet.setHyperlink. Blank (the default) maps to _blank; the other codes map to _self, _parent and _top. */
export enum HyperlinkTargetType {
"blank" = 0,
"self" = 1,
"parent" = 2,
"top" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Posiziona un'immagine decorativa sul bordo della cella. @remarks Parziale: le posizioni relative al testo usano il bordo della cella; outsideRight usa attualmente il bordo destro interno. */
export enum IconPosition {
"left" = 0,
"right" = 1,
"leftOfText" = 2,
"rightOfText" = 3,
"outsideLeft" = 4,
"outsideRight" = 5,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Layout delle immagini memorizzato negli stili delle celle e usato come codice di adattamento delle immagini. @remarks Parziale: le immagini flottanti usano contain per center, none per none e fill per stretch e zoom; il layout dello sfondo della cella viene memorizzato ma non disegnato. */
export enum ImageLayout {
"stretch" = 0,
"center" = 1,
"zoom" = 2,
"none" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Memorizza la modalità IME richiesta nello stile della cella. @remarks Parziale: l'hook IME del tipo di cella non modifica lo stato IME del browser. */
export enum ImeMode {
"auto" = 1,
"active" = 2,
"inactive" = 4,
"disabled" = 0,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Direction code for shifting cells during an insertion (right or down). @remarks Not implemented: the core clipboard paste handler does not execute a shiftCells insertion. */
export enum InsertShiftCell {
"right" = 0,
"down" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Classifies the intended reason for an InvalidOperation notification. @remarks Partial: the core emits an error message when an axis shift would split an array formula; it does not dispatch the full set of reason codes. */
export enum InvalidOperationType {
"setFormula" = 0,
"copyPaste" = 1,
"dragFill" = 2,
"dragDrop" = 3,
"changePartOfArrayFormula" = 4,
"changeSheetName" = 5,
"table" = 6,
"filter" = 7,
"sort" = 9,
"pivotTable" = 10,
"ptOverlapValue" = 11,
"groupProtected" = 12,
"editProtected" = 13,
"cutProtected" = 14,
"customName" = 15,
"dataObjectCellTypeInsertData" = 16,
"sizeLimitExceeded" = 18,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace IO {
/** File-operation error categories. The core partial-values reader reports fileFormatError for missing parsers or parser failures; other codes are for the optional I/O layer. */
export enum ErrorCode {
"fileIOError" = 0,
"fileFormatError" = 1,
"noPassword" = 2,
"invalidPassword" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Posiziona il testo in filigrana in una delle sei posizioni interne alla cella, tenendo conto dei margini dell'etichetta. */
export enum LabelAlignment {
"topLeft" = 0,
"topCenter" = 1,
"topRight" = 2,
"bottomLeft" = 3,
"bottomCenter" = 4,
"bottomRight" = 5,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Controlla il rendering della filigrana: sempre visibile, sempre nascosta o visibile solo quando la cella non ha un valore. */
export enum LabelVisibility {
"visible" = 0,
"hidden" = 1,
"auto" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Specifica il layout orizzontale o verticale per le opzioni di lista e slider a discesa. @remarks Solo configurazione: questi widget non sono implementati nel core. */
export enum LayoutDirection {
"horizontal" = 0,
"vertical" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Descrive la presentazione inline, popup o ad albero di una lista a discesa. @remarks Solo configurazione: il core non disegna queste liste. */
export enum LayoutDisplayAs {
"inline" = 0,
"popup" = 1,
"tree" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Stroke pattern and weight for LineBorder; empty suppresses that edge. The grid painter resolves competing borders by weight and draws solid, dashed and double lines on the device pixel grid. */
export enum LineStyle {
"empty" = 0,
"thin" = 1,
"medium" = 2,
"dashed" = 3,
"dotted" = 4,
"thick" = 5,
"double" = 6,
"hair" = 7,
"mediumDashed" = 8,
"dashDot" = 9,
"mediumDashDot" = 10,
"dashDotDot" = 11,
"mediumDashDotDot" = 12,
"slantedDashDot" = 13,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Numbering and bullet codes for list formatting. @remarks Not implemented: the core has no list-formatting renderer for these codes. */
export enum ListType {
"disc" = 0,
"circle" = 1,
"square" = 2,
"decimal" = 3,
"lowerAlpha" = 4,
"upperAlpha" = 5,
"lowerRoman" = 6,
"upperRoman" = 7,
"lowerGreek" = 8,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Identifica il contesto di una menzione in una conversazione. @remarks Parziale: gli eventi di menzione attualmente non includono questo valore di contesto. */
export enum MentionContextType {
"threadedComment" = "threadedComment",
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects masking or overflow as a number-fitting preference. @remarks Not implemented: the cell painter does not consult this enum; General fitting and clipping use the existing width and style rules. */
export enum NumbersFitMode {
"mask" = 0,
"overflow" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Open strategy codes for file loading. The standalone core has no file-open method; lazy and incremental loading are not implemented here. */
export enum OpenMode {
"normal" = 0,
"lazy" = 1,
"incremental" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Outlines {
/** Seleziona il lato del riepilogo di un gruppo: backward sopra/a sinistra, forward sotto/a destra (predefinito). */
export enum OutlineDirection {
"backward" = 0,
"forward" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Outlines {
/** Stato di compressione del gruppo, distinto dalla visibilità effettiva di ciascun elemento. */
export enum OutlineState {
"expanded" = 0,
"collapsed" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Codes for arithmetic and transform operations applied while pasting. @remarks Not implemented: the core clipboard handler transfers or parses cells without applying these operations. */
export enum PasteOperationOptions {
"none" = 0,
"add" = 1,
"subtract" = 2,
"multiply" = 3,
"divide" = 4,
"transform" = 5,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects the pattern for an object-valued cell background (type, patternColor and backgroundColor). The canvas painter fills solid color or repeats the selected pattern from the cell origin. */
export enum PatternType {
"solid" = 1,
"darkGray" = 2,
"mediumGray" = 3,
"lightGray" = 4,
"gray125" = 5,
"gray0625" = 6,
"darkHorizontal" = 7,
"darkVertical" = 8,
"darkDown" = 9,
"darkUp" = 10,
"darkGrid" = 11,
"darkTrellis" = 12,
"lightHorizontal" = 13,
"lightVertical" = 14,
"lightDown" = 15,
"lightUp" = 16,
"lightGrid" = 17,
"lightTrellis" = 18,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Print {
/** Codici della tabella dei formati carta per PaperSize; le dimensioni personalizzate vanno fornite separatamente. */
export enum PaperKind {
"a2" = 66,
"a3" = 8,
"a3Extra" = 63,
"a3ExtraTransverse" = 68,
"a3Rotated" = 76,
"a3Transverse" = 67,
"a4" = 9,
"a4Extra" = 53,
"a4Plus" = 60,
"a4Rotated" = 77,
"a4Small" = 10,
"a4Transverse" = 55,
"a5" = 11,
"a5Extra" = 64,
"a5Rotated" = 78,
"a5Transverse" = 61,
"a6" = 70,
"a6Rotated" = 83,
"aPlus" = 57,
"b4" = 12,
"b4Envelope" = 33,
"b4JisRotated" = 79,
"b5" = 13,
"b5Envelope" = 34,
"b5Extra" = 65,
"b5JisRotated" = 80,
"b5Transverse" = 62,
"b6Envelope" = 35,
"b6Jis" = 88,
"b6JisRotated" = 89,
"bPlus" = 58,
"c3Envelope" = 29,
"c4Envelope" = 30,
"c5Envelope" = 28,
"c65Envelope" = 32,
"c6Envelope" = 31,
"cSheet" = 24,
"custom" = 0,
"dlEnvelope" = 27,
"dSheet" = 25,
"eSheet" = 26,
"executive" = 7,
"folio" = 14,
"germanLegalFanfold" = 41,
"germanStandardFanfold" = 40,
"inviteEnvelope" = 47,
"isoB4" = 42,
"italyEnvelope" = 36,
"japaneseDoublePostcard" = 69,
"japaneseDoublePostcardRotated" = 82,
"japaneseEnvelopeChouNumber3" = 73,
"japaneseEnvelopeChouNumber3Rotated" = 86,
"japaneseEnvelopeChouNumber4" = 74,
"japaneseEnvelopeChouNumber4Rotated" = 87,
"japaneseEnvelopeKakuNumber2" = 71,
"japaneseEnvelopeKakuNumber2Rotated" = 84,
"japaneseEnvelopeKakuNumber3" = 72,
"japaneseEnvelopeKakuNumber3Rotated" = 85,
"japaneseEnvelopeYouNumber4" = 91,
"japaneseEnvelopeYouNumber4Rotated" = 92,
"japanesePostcard" = 43,
"japanesePostcardRotated" = 81,
"ledger" = 4,
"legal" = 5,
"legalExtra" = 51,
"letter" = 1,
"letterExtra" = 50,
"letterExtraTransverse" = 56,
"letterPlus" = 59,
"letterRotated" = 75,
"letterSmall" = 2,
"letterTransverse" = 54,
"monarchEnvelope" = 37,
"note" = 18,
"number10Envelope" = 20,
"number11Envelope" = 21,
"number12Envelope" = 22,
"number14Envelope" = 23,
"number9Envelope" = 19,
"personalEnvelope" = 38,
"prc16K" = 93,
"prc16KRotated" = 106,
"prc32K" = 94,
"prc32KBig" = 95,
"prc32KBigRotated" = 108,
"prc32KRotated" = 107,
"prcEnvelopeNumber1" = 96,
"prcEnvelopeNumber10" = 105,
"prcEnvelopeNumber10Rotated" = 118,
"prcEnvelopeNumber1Rotated" = 109,
"prcEnvelopeNumber2" = 97,
"prcEnvelopeNumber2Rotated" = 110,
"prcEnvelopeNumber3" = 98,
"prcEnvelopeNumber3Rotated" = 111,
"prcEnvelopeNumber4" = 99,
"prcEnvelopeNumber4Rotated" = 112,
"prcEnvelopeNumber5" = 100,
"prcEnvelopeNumber5Rotated" = 113,
"prcEnvelopeNumber6" = 101,
"prcEnvelopeNumber6Rotated" = 114,
"prcEnvelopeNumber7" = 102,
"prcEnvelopeNumber7Rotated" = 115,
"prcEnvelopeNumber8" = 103,
"prcEnvelopeNumber8Rotated" = 116,
"prcEnvelopeNumber9" = 104,
"prcEnvelopeNumber9Rotated" = 117,
"quarto" = 15,
"standard10x11" = 45,
"standard10x14" = 16,
"standard11x17" = 17,
"standard12x11" = 90,
"standard15x11" = 46,
"standard9x11" = 44,
"statement" = 6,
"tabloid" = 3,
"tabloidExtra" = 52,
"usStandardFanfold" = 39,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Print {
/** Allineamento del contenuto della pagina nel rettangolo stampabile delimitato dai margini. */
export enum PrintCentering {
"none" = 0,
"horizontal" = 1,
"vertical" = 2,
"both" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Print {
/** Ordine di percorrenza delle fasce di righe e colonne delle pagine; auto equivale a downThenOver in questa implementazione. */
export enum PrintPageOrder {
"auto" = 0,
"downThenOver" = 1,
"overThenDown" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Print {
/** Indica se scambiare larghezza e altezza della carta memorizzate durante la paginazione. */
export enum PrintPageOrientation {
"portrait" = 1,
"landscape" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Print {
/** Visibilità delle intestazioni in stampa; showOnce le disegna solo sulla prima pagina del foglio ma riserva spazio anche nelle successive. */
export enum PrintVisibilityType {
"inherit" = 0,
"hide" = 1,
"show" = 2,
"showOnce" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Reason code in RangeChanged notifications, including clearing, sorting, clipboard paste and formula evaluation. @remarks Partial: not all mutation paths emit a RangeChanged notification for their corresponding named action. */
export enum RangeChangedAction {
"dragDrop" = 0,
"dragFill" = 1,
"clear" = 2,
"paste" = 3,
"sort" = 4,
"setArrayFormula" = 5,
"evaluateFormula" = 6,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Controls parsing and display of cell references via Workbook.options.referenceStyle: A1 uses letters and row numbers; R1C1 uses row and column numbers. The option invalidates the calculation engine reference-style cache. */
export enum ReferenceStyle {
"a1" = 0,
"r1c1" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects normal or split resizing for an axis. @remarks Not implemented: interactive resize does not distinguish these workbook option values. */
export enum ResizeMode {
"normal" = 0,
"split" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Controls the intended marker for a zero-sized row or column. @remarks Not implemented as a distinct marker style by the core renderer. */
export enum ResizeZeroIndicator {
"default" = 0,
"enhanced" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Flag bit degli stati di riga del foglio. @remarks Parziale: TableSheet.hasRowState riconosce active, selected, dirty e inserted di questo enum; hover, invalid, edit e invalidFormula non vengono verificati. */
export enum RowColumnStates {
"hover" = 1,
"invalid" = 2,
"edit" = 8,
"active" = 16,
"selected" = 32,
"dirty" = 64,
"inserted" = 128,
"invalidFormula" = 512,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Scrollbar appearance preference. @remarks Not implemented as separate skins by the core scrollbar renderer. */
export enum ScrollbarAppearance {
"skin" = 0,
"mobile" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Search {
/** Flag bit a bit per la ricerca senza distinzione tra maiuscole e minuscole, esatta o con caratteri jolly sull'intera stringa; none cerca sottostringhe distinguendo maiuscole e minuscole. @remarks Non implementato: blockRange non è implementato come restrizione dell'intervallo di ricerca. */
export enum SearchFlags {
"none" = 0,
"ignoreCase" = 1,
"exactMatch" = 2,
"useWildCards" = 4,
"blockRange" = 8,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Search {
/** Maschera di bit dei tipi di contenuto corrispondenti in una cella. Accettata anche da SearchCondition.searchTarget; la ricerca di formule include il segno di uguale iniziale e, nelle celle senza formula, usa il testo visualizzato. */
export enum SearchFoundFlags {
"none" = 0,
"cellText" = 1,
"cellTag" = 4,
"cellFormula" = 8,
"cellComment" = 16,
"cellThreadedComment" = 32,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Search {
/** Ordine di visita nel foglio: zOrder visita le coordinate di riga e colonna in ordine crescente, nOrder inverte tale ordine. La ricerca nel workbook visita comunque i fogli in ordine crescente di indice. */
export enum SearchOrder {
"zOrder" = 0,
"nOrder" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selection interaction policy: single cell, one range or multiple ranges. Drag extension is blocked for single; modifier-assisted independent ranges require multiRange. Programmatic selection is not restricted by this option. */
export enum SelectionPolicy {
"single" = 0,
"range" = 1,
"multiRange" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Unit of interactive selection: a cell range, whole rows or whole columns. The latter two expand ranges to the sheet axes; programmatic setSelection does not apply this expansion. */
export enum SelectionUnit {
"cell" = 0,
"row" = 1,
"column" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Selettore della lunghezza della punta della freccia. @remarks Non implementato nel rendering delle forme: la dimensione della freccia è calcolata dal riquadro del connettore. */
export enum ArrowheadLength {
"short" = 0,
"medium" = 1,
"long" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Selettore dell'aspetto della punta della freccia. @remarks Parziale: il core disegna un triangolo pieno quando è abilitata una punta, senza distinguere i singoli stili. */
export enum ArrowheadStyle {
"none" = 0,
"triangle" = 1,
"stealth" = 2,
"diamond" = 3,
"oval" = 4,
"open" = 5,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Selettore della larghezza della punta della freccia. @remarks Non implementato nel rendering delle forme: il triangolo ha una proporzione fissa. */
export enum ArrowheadWidth {
"narrow" = 0,
"medium" = 1,
"wide" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Preset numerico da passare a sheet.shapes.add o shape.type. Il core disegna i propri tracciati e usa un rettangolo per le geometrie sconosciute. */
export enum AutoShapeType {
"rectangle" = 1,
"parallelogram" = 2,
"trapezoid" = 3,
"diamond" = 4,
"roundedRectangle" = 5,
"octagon" = 6,
"isoscelesTriangle" = 7,
"rightTriangle" = 8,
"oval" = 9,
"hexagon" = 10,
"cross" = 11,
"regularPentagon" = 12,
"can" = 13,
"cube" = 14,
"bevel" = 15,
"foldedCorner" = 16,
"smileyFace" = 17,
"donut" = 18,
"noSymbol" = 19,
"blockArc" = 20,
"heart" = 21,
"lightningBolt" = 22,
"sun" = 23,
"moon" = 24,
"arc" = 25,
"doubleBracket" = 26,
"doubleBrace" = 27,
"plaque" = 28,
"leftBracket" = 29,
"rightBracket" = 30,
"leftBrace" = 31,
"rightBrace" = 32,
"rightArrow" = 33,
"leftArrow" = 34,
"upArrow" = 35,
"downArrow" = 36,
"leftRightArrow" = 37,
"upDownArrow" = 38,
"quadArrow" = 39,
"leftRightUpArrow" = 40,
"bentArrow" = 41,
"uTurnArrow" = 42,
"leftUpArrow" = 43,
"bentUpArrow" = 44,
"curvedRightArrow" = 45,
"curvedLeftArrow" = 46,
"curvedUpArrow" = 47,
"curvedDownArrow" = 48,
"stripedRightArrow" = 49,
"notchedRightArrow" = 50,
"pentagon" = 51,
"chevron" = 52,
"rightArrowCallout" = 53,
"leftArrowCallout" = 54,
"upArrowCallout" = 55,
"downArrowCallout" = 56,
"leftRightArrowCallout" = 57,
"upDownArrowCallout" = 58,
"quadArrowCallout" = 59,
"circularArrow" = 60,
"flowchartProcess" = 61,
"flowchartAlternateProcess" = 62,
"flowchartDecision" = 63,
"flowchartData" = 64,
"flowchartPredefinedProcess" = 65,
"flowchartInternalStorage" = 66,
"flowchartDocument" = 67,
"flowchartMultidocument" = 68,
"flowchartTerminator" = 69,
"flowchartPreparation" = 70,
"flowchartManualInput" = 71,
"flowchartManualOperation" = 72,
"flowchartConnector" = 73,
"flowchartOffpageConnector" = 74,
"flowchartCard" = 75,
"flowchartPunchedTape" = 76,
"flowchartSummingJunction" = 77,
"flowchartOr" = 78,
"flowchartCollate" = 79,
"flowchartSort" = 80,
"flowchartExtract" = 81,
"flowchartMerge" = 82,
"flowchartStoredData" = 83,
"flowchartDelay" = 84,
"flowchartSequentialAccessStorage" = 85,
"flowchartMagneticDisk" = 86,
"flowchartDirectAccessStorage" = 87,
"flowchartDisplay" = 88,
"explosion1" = 89,
"explosion2" = 90,
"shape4pointStar" = 91,
"shape5pointStar" = 92,
"shape8pointStar" = 93,
"shape16pointStar" = 94,
"shape24pointStar" = 95,
"shape32pointStar" = 96,
"upRibbon" = 97,
"downRibbon" = 98,
"curvedUpRibbon" = 99,
"curvedDownRibbon" = 100,
"verticalScroll" = 101,
"horizontalScroll" = 102,
"wave" = 103,
"doubleWave" = 104,
"rectangularCallout" = 105,
"roundedRectangularCallout" = 106,
"ovalCallout" = 107,
"cloudCallout" = 108,
"lineCallout1" = 109,
"lineCallout2" = 110,
"lineCallout3" = 111,
"lineCallout4" = 112,
"lineCallout1AccentBar" = 113,
"lineCallout2AccentBar" = 114,
"lineCallout3AccentBar" = 115,
"lineCallout4AccentBar" = 116,
"lineCallout1NoBorder" = 117,
"lineCallout2NoBorder" = 118,
"lineCallout3NoBorder" = 119,
"lineCallout4NoBorder" = 120,
"lineCallout1BorderandAccentBar" = 121,
"lineCallout2BorderandAccentBar" = 122,
"lineCallout3BorderandAccentBar" = 123,
"lineCallout4BorderandAccentBar" = 124,
"actionButtonCustom" = 125,
"actionButtonHome" = 126,
"actionButtonHelp" = 127,
"actionButtonInformation" = 128,
"actionButtonBackorPrevious" = 129,
"actionButtonForwardorNext" = 130,
"actionButtonBeginning" = 131,
"actionButtonEnd" = 132,
"actionButtonReturn" = 133,
"actionButtonDocument" = 134,
"actionButtonSound" = 135,
"actionButtonMovie" = 136,
"balloon" = 137,
"flowchartOfflineStorage" = 138,
"leftRightRibbon" = 139,
"diagonalStripe" = 140,
"pie" = 141,
"nonIsoscelesTrapezoid" = 142,
"decagon" = 143,
"heptagon" = 144,
"dodecagon" = 145,
"star6Point" = 146,
"star7Point" = 147,
"star10Point" = 148,
"star12Point" = 149,
"round1Rectangle" = 150,
"round2SameRectangle" = 151,
"round2DiagRectangle" = 152,
"snipRoundRectangle" = 153,
"snip1Rectangle" = 154,
"snip2SameRectangle" = 155,
"snip2DiagRectangle" = 156,
"frame" = 157,
"halfFrame" = 158,
"tear" = 159,
"chord" = 160,
"corner" = 161,
"mathPlus" = 162,
"mathMinus" = 163,
"mathMultiply" = 164,
"mathDivide" = 165,
"mathEqual" = 166,
"mathNotEqual" = 167,
"cornerTabs" = 168,
"squareTabs" = 169,
"plaqueTabs" = 170,
"gear6" = 171,
"gear9" = 172,
"funnel" = 173,
"pieWedge" = 174,
"leftCircularArrow" = 175,
"leftRightCircularArrow" = 176,
"swooshArrow" = 177,
"cloud" = 178,
"chartX" = 179,
"chartStar" = 180,
"chartPlus" = 181,
"lineInverse" = 182,
"line" = 183,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Configurazione del tratto singolo o multiplo. @remarks Non implementato nel rendering delle forme del core, che disegna un solo tratto. */
export enum CompoundType {
"simple" = 0,
"double" = 1,
"thickThin" = 2,
"thinThick" = 3,
"triple" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Geometria da passare a sheet.shapes.addConnector: retta, a gomito o curva. Impostarla cambia il preset, non il percorso degli estremi agganciati. */
export enum ConnectorType {
"straight" = 0,
"elbow" = 1,
"curve" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Selettore di tipo stringa per sheet.shapes.addFormControl, associato al tipo interno di controllo disegnato. @remarks Parziale: sono disegni, non input nativi interattivi. */
export enum FormControlType {
"button" = "button",
"spinButton" = "spinButton",
"scrollBar" = "scrollBar",
"listBox" = "listBox",
"checkBox" = "checkBox",
"optionButton" = "optionButton",
"label" = "label",
"groupBox" = "groupBox",
"comboBox" = "comboBox",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Configurazione del gradiente lineare o radiale. @remarks Non implementato nel rendering delle forme, che usa un unico colore di riempimento. */
export enum GradientFillType {
"linear" = 0,
"radial" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Identificatori per l'hit test dei due estremi del connettore. @remarks Non implementato come risultato dell'hit test nel core: l'hit test della collezione restituisce la forma in base al suo riquadro. */
export enum HitTestLineEnd {
"head" = "head",
"tail" = "tail",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Identificatori delle possibili regioni di hit test della forma. @remarks Non implementato come risultati distinti dall'hit test del core, basato sul riquadro. */
export enum HitTestType {
"body" = "body",
"border" = "border",
"lineEnd" = "lineEnd",
"rotate" = "rotate",
"resize" = "resize",
"connectionPoint" = "connectionPoint",
"adjustment" = "adjustment",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici di allineamento orizzontale del testo per la configurazione delle forme. @remarks Parziale: il rendering del core usa l'allineamento espresso come stringa nel proprio modello, non questi codici del riquadro di testo. */
export enum HorizontalAlign {
"left" = 0,
"center" = 1,
"right" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Direzione del gradiente lineare in gradi. @remarks Non implementato nel rendering delle forme del core. */
export enum LinearGradientFillDirection {
"linearRight" = 0,
"topLeftToBottomRight" = 45,
"linearDown" = 90,
"topRightToBottomLeft" = 135,
"linearLeft" = 180,
"bottomRightToTopLeft" = 225,
"linearUp" = 270,
"bottomLeftToTopRight" = 315,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici dello stile delle estremità del tratto. @remarks Non implementato come estremità configurabili nel rendering delle forme del core. */
export enum LineCapStyle {
"flat" = 2,
"square" = 1,
"round" = 0,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici dello stile delle giunzioni del tratto. @remarks Non implementato come giunzioni configurabili nel rendering delle forme del core. */
export enum LineJoinStyle {
"round" = 0,
"miter" = 1,
"bevel" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Identificatori della modalità di selezione della list box. @remarks Non implementato nel disegno della list box del core, che evidenzia il primo elemento visualizzato. */
export enum ListBoxSelectionType {
"single" = "single",
"multi" = "multi",
"extend" = "extended",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici dei preset di tratteggio. @remarks Parziale: il rendering delle forme usa un unico tratteggio per qualsiasi codice diverso da zero; nei grafici ciascun codice è associato al proprio tratteggio. */
export enum PresetLineDashStyle {
"solid" = 0,
"squareDot" = 1,
"dash" = 2,
"longDash" = 3,
"dashDot" = 4,
"longDashDot" = 5,
"longDashDotDot" = 6,
"sysDash" = 7,
"sysDot" = 8,
"sysDashDot" = 9,
"dashDotDot" = 10,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Selettore dell'origine del gradiente radiale. @remarks Non implementato nel rendering delle forme del core. */
export enum RadialGradientFillDirection {
"fromCenter" = 0,
"fromTopLeft" = 1,
"fromTopRight" = 2,
"fromBottomLeft" = 3,
"fromBottomRight" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Nomi delle otto possibili posizioni delle maniglie di ridimensionamento. @remarks Non implementato come risultati pubblici distinti dell'hit test del core. */
export enum ResizeHandleType {
"topLeft" = "topLeft",
"topCenter" = "topCenter",
"topRight" = "topRight",
"middleLeft" = "middleLeft",
"middleRight" = "middleRight",
"bottomLeft" = "bottomLeft",
"bottomCenter" = "bottomCenter",
"bottomRight" = "bottomRight",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Vincolo richiesto per il ridimensionamento: proporzionale, orizzontale o verticale. @remarks Non implementato come vincolo selezionabile durante il trascinamento delle forme nel core. */
export enum ResizeMode {
"aspect" = 0,
"horizontal" = 1,
"vertical" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codice di configurazione per riempimento assente o uniforme. @remarks Parziale: il rendering delle forme legge il flag di visibilità e il colore del riempimento, non questo codice. */
export enum ShapeFillType {
"none" = 0,
"solid" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Impostazione della collezione da leggere o modificare con sheet.shapes.snapMode. @remarks Parziale: viene registrata come numero, ma non applicata durante il trascinamento nel core. */
export enum SnapMode {
"none" = 0,
"grid" = 1,
"shape" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici di orientamento del testo delle forme. @remarks Non implementato nel rendering del testo del core, che disegna righe orizzontali. */
export enum TextDirection {
"horz" = 0,
"vert" = 1,
"vert270" = 2,
"wordArtVert" = 3,
"eaVert" = 4,
"eaVertLtr" = 5,
"wordArtVertRtl" = 6,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Posizionamento della texture all'interno di una forma. @remarks Non implementato nel rendering delle forme del core. */
export enum TextureFillAlignment {
"topLeft" = 0,
"top" = 1,
"topRight" = 2,
"left" = 3,
"center" = 4,
"right" = 5,
"bottomLeft" = 6,
"bottom" = 7,
"bottomRight" = 8,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Riflessione della texture su uno o entrambi gli assi. @remarks Non implementato nel rendering delle forme del core. */
export enum TextureFillMirrorType {
"none" = 0,
"horizontal" = 1,
"vertical" = 2,
"both" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Shapes {
/** Codici di allineamento verticale del riquadro di testo della forma. @remarks Non implementato nel rendering del testo del core, che centra verticalmente il blocco di testo. */
export enum VerticalAlign {
"top" = 0,
"middle" = 1,
"bottom" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Identifies the grid body and its row, column and corner header areas. Cell coordinates within an area are zero-based; the corner has no addressable cells. */
export enum SheetArea {
"corner" = 0,
"colHeader" = 1,
"rowHeader" = 2,
"viewport" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Numeric keys for per-sheet tab style records, distinguishing hover, selected, active, protected and normal. @remarks The current tab painter does not apply these stored custom styles. */
export enum SheetTabState {
"hover" = 1,
"selected" = 2,
"active" = 4,
"protected" = 8,
"normal" = 16,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Visibility values accepted by Worksheet.visible. @remarks Only hidden (zero) is excluded by tab drawing and activation; veryHidden is stored but is treated as visible. */
export enum SheetTabVisible {
"hidden" = 0,
"visible" = 1,
"veryHidden" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects the specialized sheet created by Workbook.addSheetTab: data-backed TableSheet, GanttSheet or ReportSheet. Ordinary worksheets are managed by the separate sheet APIs. */
export enum SheetType {
"tableSheet" = 0,
"ganttSheet" = 1,
"reportSheet" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Chooses which resize gestures should display a size tip. @remarks Currently any nonzero value enables both axes; axis-specific filtering is not implemented. */
export enum ShowResizeTip {
"none" = 0,
"column" = 1,
"row" = 2,
"both" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Chooses which scrollbar drags should display a position tip. @remarks Currently any nonzero value enables both axes; axis-specific filtering is not implemented. */
export enum ShowScrollTip {
"none" = 0,
"horizontal" = 1,
"vertical" = 2,
"both" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Slicers {
/** Seleziona il tipo di destinazione quando aggiungi uno slicer: tabella del foglio, campo pivot o timeline pivot. */
export enum SlicerType {
"table" = "table",
"pivotTable" = "pivot",
"pivotTimeline" = "timeline",
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Slicers {
/** Controlla la granularità temporale visualizzata dalla timeline pivot, dagli anni ai giorni. */
export enum TimelineLevel {
"years" = 1,
"quarters" = 2,
"months" = 3,
"days" = 4,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Ordine registrato da un filtro di riga o scelto per gli elementi dello slicer; none indica nessun ordinamento esplicito. */
export enum SortState {
"none" = 0,
"ascending" = 1,
"descending" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Sparklines {
/** Seleziona una serie verticale dalla prima colonna o orizzontale dalla prima riga dell’intervallo. */
export enum DataOrientation {
"vertical" = 0,
"horizontal" = 1,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Sparklines {
/** Tratta i punti vuoti o non numerici come interruzioni, zeri o segmenti collegati; connect agisce solo sui grafici a linee. */
export enum EmptyValueStyle {
"gaps" = 0,
"zero" = 1,
"connect" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Sparklines {
/** Seleziona limiti numerici indipendenti, condivisi da un gruppo classico oppure espliciti tramite manualMin/manualMax. I grafici da formula non hanno limiti di gruppo condivisi. */
export enum SparklineAxisMinMax {
"individual" = 0,
"group" = 1,
"custom" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Sparklines {
/** Forma del minigrafico classico: linea, colonne proporzionali o barre positive/negative di uguale altezza (i valori zero sono omessi). */
export enum SparklineType {
"line" = 0,
"column" = 1,
"winloss" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit mask selecting data to remove through Worksheet.clear or CellRange.clear. The data bit removes values and formulas, style includes validation, comment includes threads, and axis resets whole-axis layout metadata. @remarks Partial: sparkline and threadedComment bits alone do not clear those objects. */
export enum StorageType {
"data" = 1,
"style" = 2,
"comment" = 4,
"tag" = 8,
"sparkline" = 16,
"axis" = 32,
"bindingPath" = 64,
"hyperlink" = 256,
"altText" = 512,
"threadedComment" = 1024,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace Tables {
/** Flag bitwise per TableManager.remove: keepData conserva i valori delle celle, keepStyle gli stili diretti, none cancella entrambi. Combina i flag con OR bitwise. */
export enum TableRemoveOptions {
"none" = 0,
"keepData" = 1,
"keepStyle" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace TableSheet {
/** Codici che identificano operazioni sulle righe. @remarks Non implementato: il core non esegue le azioni di riga tramite questo enum; rowActionOptions usa i nomi dei comandi. */
export enum ActionType {
"remove" = 0,
"save" = 1,
"reset" = 2,
"addNewEmptyRow" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace TableSheet {
/** Codici per i layout dei gruppi tabular, outline e condensed. @remarks Parziale: è implementato solo il layout tabular predefinito; le opzioni serializzate contengono mode 0. */
export enum GroupLayoutMode {
"tabular" = 0,
"outline" = 1,
"condensed" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace TableSheet {
/** Controlla se i pulsanti di espansione dei gruppi di TableSheet compaiono nelle celle dei gruppi, nelle intestazioni di riga, in entrambe o in nessuna; le modalità con intestazione ne regolano la larghezza. */
export enum GroupOutlinePosition {
"none" = 0,
"groupCell" = 1,
"rowHeader" = 2,
"groupCellAll" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace TableSheet {
/** Controlla le etichette della sorgente nel pannello dei campi. @remarks Field e all aggiungono il nome della sorgente; le colonne calcolate mostrano la formula in ogni modalità. */
export enum ShowSourceOptions {
"none" = 0,
"field" = 1,
"formula" = 2,
"all" = 3,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Docking edge for sheet tabs. Top, left and right reserve their own band; the adjustable tabStripRatio splitter is available only at the bottom. */
export enum TabStripPosition {
"bottom" = 0,
"top" = 1,
"left" = 2,
"right" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit flags for Style.textDecoration; combine decorations with bitwise OR. @remarks Partial: the grid painter draws underline, double underline, strike-through and overline; accounting underline flags do not draw a line. */
export enum TextDecorationType {
"underline" = 1,
"lineThrough" = 2,
"overline" = 4,
"doubleUnderline" = 8,
"accountingUnderline" = 16,
"doubleAccountingUnderline" = 32,
"none" = 0,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Direction preference stored in Style.textDirection. @remarks Partial: preserved by style copy and JSON, but does not change the grid text painter direction. */
export enum TextDirectionType {
"context" = 0,
"leftToRight" = 1,
"rightToLeft" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
export namespace ThreadedComments {
export enum ContentType {
"text" = 0,
"mention" = 1,
"link" = 2,
}
}
}
}
export namespace Spread {
export namespace Sheets {
/** Codes describing how an intended paste transform is grouped (cell, row, column or range). @remarks Not implemented: the core clipboard path does not execute transform operations. */
export enum TransformScope {
"byCell" = 0,
"byRow" = 1,
"byColumn" = 2,
"byRange" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Bit mask for Worksheet.getUsedRange, which returns a bounding range or null; formulas count as data and whole-axis metadata can yield a -1 extent. @remarks Partial: the core scans stored cell data, formula, style, tag, validation, spans, row/column styles, outlines and classic comments, not the other object categories. */
export enum UsedRangeType {
"all" = 4294967295,
"axis" = 1,
"style" = 2,
"rowStyle" = 4,
"colStyle" = 8,
"data" = 16,
"formula" = 32,
"span" = 64,
"shape" = 128,
"table" = 256,
"sparkLine" = 512,
"comment" = 1024,
"slicer" = 2048,
"pivottable" = 4096,
"filter" = 8192,
"dataValidation" = 16384,
"conditionFormat" = 32768,
"chart" = 65536,
"picture" = 131072,
"tag" = 262144,
"dataRange" = 524288,
"threadedComment" = 1048576,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Selects the representation returned by Worksheet.getValue. normal returns a stored or computed value; richText returns null because a separate rich-text value representation is not implemented. */
export enum ValueType {
"normal" = 0,
"richText" = 1,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Baseline adjustment codes for normal, superscript and subscript text. @remarks Not implemented: the core text painter does not apply these baseline adjustments. */
export enum VertAlign {
"normal" = 0,
"superscript" = 1,
"subscript" = 2,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Vertical placement of the text block in Style.vAlign. @remarks Partial: top, center and bottom are painted; justify uses the top position. */
export enum VerticalAlign {
"top" = 0,
"center" = 1,
"bottom" = 2,
"justify" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Requested vertical placement when scrolling via showCell or showRow. Nearest scrolls only as needed; frozen rows and scroll bounds constrain the result. */
export enum VerticalPosition {
"top" = 0,
"center" = 1,
"bottom" = 2,
"nearest" = 3,
}
}
}
export namespace Spread {
export namespace Sheets {
/** Interaction-state identifiers for visual styling. @remarks Not implemented: these codes do not select a visual style in the core grid painter. */
export enum VisualState {
"normal" = 0,
"highlight" = 1,
"selected" = 2,
"active" = 3,
"hover" = 4,
}
}
}
export namespace Spread {
export namespace Slicers {
/** Seleziona se attribuire i valori distinti esclusi a questa colonna, alle altre colonne o a entrambe. */
export enum FilteredOutDataType {
"all" = 0,
"byCurrentColumn" = 1,
"byOtherColumns" = 2,
}
}
}
export namespace Spread {
export namespace Slicers {
/** Seleziona l'aggregazione numerica dei valori della colonna sorgente, inclusi conteggio, somma e statistiche campionarie e della popolazione. */
export enum SlicerAggregateType {
"average" = 1,
"count" = 2,
"counta" = 3,
"max" = 4,
"min" = 5,
"product" = 6,
"stdev" = 7,
"stdevp" = 8,
"sum" = 9,
"vars" = 10,
"varp" = 11,
}
}
}
}
