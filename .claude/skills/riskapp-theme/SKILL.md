---
name: riskapp-theme
description: Use when styling anything in this library's components — the library never has its own theme: it inherits from the consumer's antd ConfigProvider; customization only through style slots or xxxRender props.
---

# Tema (libreria)

Una libreria `@riskapp-it/*` **non ha un proprio tema**: eredita colori, font, radius dal
`ConfigProvider` antd del progetto consumer, più in alto nell'albero.

## Regole (REGOLA)

- **Mai** un `ConfigProvider` con tema fisso dentro `lib/`: annullerebbe l'ereditarietà.
  Nel playground `src/` è ammesso uno temporaneo per provare un tema diverso.
- **Niente colori/font/misure hardcoded** in un componente pubblico. Stili inline solo dai
  token del tema (`theme.useToken()`, vedi `riskapp-components`).

## Personalizzazione oltre il tema

Usa il meno invasivo che basta:

1. **Style slot** — copre override di _stile_ dentro il markup esistente, senza esporre le
   classi CSS interne:
   ```ts
   styles?: { root?: React.CSSProperties; item?: React.CSSProperties };
   ```
2. **Prop di rendering `xxxRender`** — solo quando serve cambiare _cosa_ viene mostrato,
   non solo come. `xxx` è la parte personalizzabile:
   ```ts
   rowRender?: (props: { record: T; index: number }) => React.ReactNode;
   ```
   Non introdurla di default "per flessibilità".

Mai `className`/CSS che aggirano lo stile interno.
