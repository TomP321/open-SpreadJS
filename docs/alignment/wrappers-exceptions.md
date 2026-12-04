# Eccezioni — wrappers

- `packages/spread-sheets-react/lib/components/SpreadSheets.tsx`, `packages/spread-sheets-designer-react/lib/Designer.tsx` — UI solo antd / stili token: il div è l'host DOM imperativo del canvas/Designer, non un controllo UI; deve conservare le classi, le dimensioni e le prop di stile del contratto.
- `packages/spread-sheets-react/lib/props.ts` — soglia ~100 righe, `any` pubblico e JSDoc: file di tipi generato dal contratto; 166 righe, da non modificare a mano (risposta del supervisore, 2026-12-04).
- `packages/spread-sheets-react/lib/components/SpreadSheets.tsx`, `packages/spread-sheets-designer-react/lib/Designer.tsx` — deroga **temporanea, non conclusiva** per STD-08: il passaggio classe → FC usa il lifecycle commit-phase con layout effect per conservare cleanup e replay di StrictMode, senza mutare il motore durante il render. Rimozione/valutazione definitiva nel successivo STD-06.
