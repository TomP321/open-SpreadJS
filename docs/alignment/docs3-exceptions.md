# Eccezioni — docs3

- STD-11 / B11.5: `packages/spread-sheets-designer/lib/designer-registry.ts` 81 → 134 righe; 53 aggiunte sono esclusivamente JSDoc (incluse le due firme pubbliche di ciascun overload). Non dividere di nuovo il registro.
- `packages/spread-sheets-designer/lib/names-generated.ts` 1464 → 1465 righe: catalogo di nomi, eccezione dati preesistente. Aggiunta solo la descrizione originale della dichiarazione TemplateNames; nessun nome o valore cambia.
- STD-11 / B11.5: `packages/spread-sheets-designer/lib/designer.ts` 1473 → 1574 righe; le 101 righe aggiunte sono solo JSDoc di classe e membri lifecycle/eventi/file, sulla classe pubblica già motivata in STD-07. Nessuna logica spostata né nuova dichiarazione.
- STD-11: `packages/spread-sheets-designer/lib/main.ts`: i quattro re-export del core (GC, Spread, Data, Pivot) hanno JSDoc originale ed esempio sul barrel; l'aggregatore d.ts conserva i re-export esterni senza trasferire i commenti (verificato nell'entry generata). La dichiarazione canonica è del core, fuori perimetro; preservare identità e forma dei tipi senza introdurre alias runtime.
- STD-11 / B11.5, tranche 03: Designer `lib/types/command.ts` 99 → 124 righe; le 25 aggiunte sono solo JSDoc con esempi sulle cinque dichiarazioni pubbliche. Nessuna nuova suddivisione.
- STD-11 / B11.5, tranche 03: Designer `lib/designer.ts` 1574 → 1610 righe (classe API già motivata); `lib/names-generated.ts` 1465 → 1471 (catalogo dati già motivato). Solo JSDoc aggiunti o tradotti; nessuna modifica runtime.
