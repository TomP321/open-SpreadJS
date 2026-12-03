# Eccezioni motivate — traccia designer

- STD-04 — `packages/spread-sheets-designer/vite.config.ts`, `vite.library.mts`: il Designer script-tag (IIFE) resta autosufficiente e incorpora i peer UI che usa; non esiste un meccanismo standard per fornire i peer come globali senza bundler (React 19 non pubblica build UMD). I wrapper script-tag conservano gli shim preesistenti per la React del consumer, evitando una seconda istanza nel wrapper. Nessuna modifica agli script del gate. L'eccezione vale solo per il formato script-tag, non ESM/CJS (risposta supervisore 2026-12-04 00:20).
