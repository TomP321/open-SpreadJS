# Eccezioni designer3

- STD-04 — `dock-stack.tsx`: la rail è un gruppo di pulsanti Ant Design con stato `aria-pressed` (non Tabs con contenuto proprietario): attiva slot del dock preesistente; il PivotPanel imperativo resta montato anche quando nascosto e l'ordine dei pannelli non dipende dal ciclo di vita delle schede. Contenitore e posizionamento restano del dock.
- STD-04 — `panel-frame.tsx`, `selection-pane.tsx`, `threaded-comments.tsx`: mantenuti solo layout/scroll e shell condivise dei pannelli; i controlli e le card migrano, i token di layout/tema della shell residua sono assegnati a STD-05. Icone vettoriali originali OpenSheets conservate.
